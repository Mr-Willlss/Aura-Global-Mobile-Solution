import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Lock,
  Share2,
  ShieldCheck,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { COMMUNITY_CHANNELS } from '../lib/auraData';
import type { SocialPlatform, SocialTaskType } from '../lib/auraData';
import type { SocialTaskSubmissionRecord } from '../lib/firestoreSync';
import { getDailyTierBatch, MAX_DAILY_VIDEOS } from '../lib/lessonCurriculum';
import type { LessonQuizItem, PlanId } from '../lib/lessonCurriculum';
import {
  buildShortReferralLink,
  formatNgn,
  getNigeriaTimeInfo,
  PLAN_DAILY_TASK_REWARD_NGN,
} from '../lib/rules';
import type { AppRoute } from '../lib/rules';
import { getAppOriginWithBase } from '../lib/runtimeUrls';
import {
  SocialTasksSection,
  TelegramMark,
  WhatsAppMark,
} from '../components/SocialTasksSection';

interface TasksPageProps {
  isAuthenticated: boolean;
  userId: string | null;
  selectedPlanId: PlanId | null;
  hasActivePlan: boolean;
  completedSlots: number[];
  socialSubmissions: SocialTaskSubmissionRecord[];
  onCompleteSlot: (slotId: number) => void;
  onSubmitSocialTask: (payload: {
    taskType: SocialTaskType;
    platform: SocialPlatform;
    handle: string;
    proofText: string;
  }) => Promise<void>;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onNavigate: (route: AppRoute) => void;
}

const DEVICE_SEED_KEY = 'aura_member_seed_v1';
const WATCH_STORAGE_KEY = 'aura_daily_watched_v4';
const COMPLETED_STORAGE_PREFIX = 'aura_daily_completed_v4:';
const REF_TASK_STORAGE_PREFIX = 'aura_ref_task_v1:';

function readJsonRecord(key: string): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function readIdList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function getOrCreateDeviceSeed(): string {
  try {
    const existing = window.localStorage.getItem(DEVICE_SEED_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `member-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    window.localStorage.setItem(DEVICE_SEED_KEY, generated);
    return generated;
  } catch {
    return 'member-default-session';
  }
}

export function TasksPage({
  isAuthenticated,
  userId,
  selectedPlanId,
  hasActivePlan,
  completedSlots,
  socialSubmissions,
  onCompleteSlot,
  onSubmitSocialTask,
  onOpenAuth,
  onNavigate,
}: TasksPageProps) {
  const wat = getNigeriaTimeInfo();
  const dailyRewardNgn = selectedPlanId ? PLAN_DAILY_TASK_REWARD_NGN[selectedPlanId] : 0;
  const userSeed = useMemo(() => userId || getOrCreateDeviceSeed(), [userId]);

  const storageScope = selectedPlanId ? `${userSeed}:${selectedPlanId}` : null;
  const completedKey = storageScope ? `${COMPLETED_STORAGE_PREFIX}${storageScope}` : null;
  const refTaskKey = `${REF_TASK_STORAGE_PREFIX}${userSeed}:${wat.dateKey}`;

  const [completedMap, setCompletedMap] = useState<Record<string, string>>(() =>
    completedKey ? readJsonRecord(completedKey) : {},
  );
  const [watchedLessonIds, setWatchedLessonIds] = useState<string[]>(() =>
    readIdList(WATCH_STORAGE_KEY),
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [watchPercent, setWatchPercent] = useState<Record<string, number>>({});
  const [skipNotices, setSkipNotices] = useState<Record<string, string>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedRef, setCopiedRef] = useState(false);
  const [referralSharedToday, setReferralSharedToday] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(refTaskKey) === 'done';
    } catch {
      return false;
    }
  });

  const maxContinuousSecRef = useRef<Record<string, number>>({});
  const lastTimeRef = useRef<Record<string, number>>({});

  useEffect(() => {
    setCompletedMap(completedKey ? readJsonRecord(completedKey) : {});
    setActiveIndex(0);
  }, [completedKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify(watchedLessonIds));
    } catch {
      // Ignore storage limits.
    }
  }, [watchedLessonIds]);

  const batch = useMemo(() => {
    if (!selectedPlanId) return null;
    return getDailyTierBatch({
      tierId: selectedPlanId,
      userSeed,
      dateKey: wat.dateKey,
      completedOnDateMap: completedMap,
      maxDaily: MAX_DAILY_VIDEOS,
    });
  }, [selectedPlanId, userSeed, wat.dateKey, completedMap]);

  const shortReferralLink = useMemo(() => {
    const origin = getAppOriginWithBase();
    return buildShortReferralLink(origin, userSeed);
  }, [userSeed]);

  const perVideoRewardNgn =
    batch && batch.lessons.length > 0
      ? Math.max(50, Math.round(dailyRewardNgn / batch.lessons.length))
      : dailyRewardNgn;

  const unlockLesson = (lessonId: string) => {
    setWatchedLessonIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
    setWatchPercent((prev) => ({ ...prev, [lessonId]: 100 }));
    setSkipNotices((prev) => {
      const next = { ...prev };
      delete next[lessonId];
      return next;
    });
  };

  const handleVideoTimeUpdate = (lessonId: string, currentTime: number, duration: number) => {
    if (!Number.isFinite(duration) || duration <= 0) return;

    const prevTime = lastTimeRef.current[lessonId] ?? 0;
    const prevMax = maxContinuousSecRef.current[lessonId] ?? 0;
    const delta = currentTime - prevTime;

    if (delta > 0 && delta <= 2.2 && currentTime > prevMax) {
      maxContinuousSecRef.current[lessonId] = Math.min(duration, Math.max(prevMax, currentTime));
    } else if (currentTime > prevMax + 2.6 && !watchedLessonIds.includes(lessonId)) {
      setSkipNotices((prev) => ({
        ...prev,
        [lessonId]: 'Watch and listen through the full video to unlock this question.',
      }));
    }
    lastTimeRef.current[lessonId] = currentTime;

    const effectiveMax = maxContinuousSecRef.current[lessonId] ?? 0;
    const pct = Math.min(100, Math.round((effectiveMax / duration) * 100));
    setWatchPercent((prev) => (prev[lessonId] === pct ? prev : { ...prev, [lessonId]: pct }));

    if (effectiveMax >= duration * 0.9) {
      unlockLesson(lessonId);
    }
  };

  const handleVideoEnded = (lessonId: string, duration: number) => {
    const watched = maxContinuousSecRef.current[lessonId] ?? 0;
    if (Number.isFinite(duration) && duration > 0 && watched < duration * 0.72) {
      setSkipNotices((prev) => ({
        ...prev,
        [lessonId]: 'You skipped ahead — please watch through the full video to unlock.',
      }));
      return;
    }
    unlockLesson(lessonId);
  };

  const handleSubmitAnswer = (lesson: LessonQuizItem, slotNumber: number) => {
    const isAlreadyDone = completedMap[lesson.id] === wat.dateKey;
    if (!watchedLessonIds.includes(lesson.id) && !isAlreadyDone) {
      setFeedback((prev) => ({
        ...prev,
        [lesson.id]: {
          ok: false,
          text: 'Watch the narrated video above first to unlock this question.',
        },
      }));
      return;
    }

    const choice = selectedAnswers[lesson.id];
    if (choice === undefined) {
      setFeedback((prev) => ({
        ...prev,
        [lesson.id]: { ok: false, text: 'Choose an answer option before submitting.' },
      }));
      return;
    }

    if (choice !== lesson.correctIndex) {
      setFeedback((prev) => ({
        ...prev,
        [lesson.id]: { ok: false, text: `Not quite. ${lesson.explanation}` },
      }));
      return;
    }

    const nextCompleted = { ...completedMap, [lesson.id]: wat.dateKey };
    setCompletedMap(nextCompleted);
    if (completedKey) {
      try {
        window.localStorage.setItem(completedKey, JSON.stringify(nextCompleted));
      } catch {
        // Ignore storage limits.
      }
    }

    const normalizedSlot = Math.min(5, Math.max(1, slotNumber));
    if (!completedSlots.includes(normalizedSlot)) {
      onCompleteSlot(normalizedSlot);
    }

    setFeedback((prev) => ({
      ...prev,
      [lesson.id]: {
        ok: true,
        text: hasActivePlan
          ? `Video ${normalizedSlot} completed! ${formatNgn(perVideoRewardNgn)} added toward today’s rewards. ${lesson.explanation}`
          : `Completed! Activate your plan to earn up to ${formatNgn(dailyRewardNgn)} daily. ${lesson.explanation}`,
      },
    }));
  };

  const handleCopyReferralTask = async () => {
    try {
      await navigator.clipboard.writeText(shortReferralLink);
      setCopiedRef(true);
      setReferralSharedToday(true);
      window.localStorage.setItem(refTaskKey, 'done');
      window.setTimeout(() => setCopiedRef(false), 2600);
    } catch {
      setCopiedRef(false);
    }
  };

  const activeLesson = batch?.lessons[activeIndex] ?? null;
  const completedTodayCount = batch?.completedTodayIds.length ?? 0;
  const totalTodayVideos = batch?.lessons.length ?? 0;
  const isActiveDone = Boolean(activeLesson && completedMap[activeLesson.id] === wat.dateKey);
  const isActiveUnlocked = Boolean(
    activeLesson && (isActiveDone || watchedLessonIds.includes(activeLesson.id)),
  );
  const activePct = activeLesson
    ? isActiveUnlocked
      ? 100
      : (watchPercent[activeLesson.id] ?? 0)
    : 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-6 border-b border-[#0F2942]/12 pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Daily tasks
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Today’s briefings &amp; referral task
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Up to 5 private narrated video briefings are shuffled for your account every day, plus your daily referral invite task. Complete them in order to earn today’s rewards.
          </p>
        </div>

        <div className="aura-surface w-full max-w-xs shrink-0 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums text-[#0F172A]">
              <Clock className="h-4 w-4 text-[#0F2942]" aria-hidden="true" />
              {wat.formattedTime}
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-[#9A742B]">
              {batch ? `${completedTodayCount}/${totalTodayVideos} videos` : 'Locked'}
            </span>
          </div>
          {batch && (
            <>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#0F2942]/14">
                <motion.div
                  animate={{
                    width: `${
                      totalTodayVideos > 0
                        ? Math.round((completedTodayCount / totalTodayVideos) * 100)
                        : 0
                    }%`,
                  }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[#0F2942]"
                />
              </div>
              <p className="mt-2.5 text-xs text-[#475569]">
                Referral task: {referralSharedToday ? 'Shared today' : 'Pending'} · Resets 12:00 AM WAT
              </p>
            </>
          )}
          {!batch && (
            <p className="mt-2.5 text-xs text-[#475569]">
              Activate a membership plan to unlock your 5 daily video briefings.
            </p>
          )}
        </div>
      </header>

      {!isAuthenticated && (
        <div className="aura-surface flex flex-col items-start justify-between gap-4 rounded-xl px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 text-sm text-[#334155]">
            <UserCheck className="h-5 w-5 shrink-0 text-[#0F2942]" aria-hidden="true" />
            <span>Sign in to keep your daily progress and referral rewards synced across devices.</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="aura-btn-primary min-h-[40px] shrink-0 rounded-md px-5 text-sm font-medium cursor-pointer"
          >
            Sign in
          </button>
        </div>
      )}

      {/* Daily Referral Task Card — always accessible alongside videos */}
      <section className="aura-surface mx-auto max-w-4xl rounded-xl p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#0F2942]/15 bg-white/75 text-[#0F2942]">
              <Share2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                <span className="text-[#9A742B]">Daily referral task</span>
                {referralSharedToday && (
                  <span className="inline-flex items-center gap-1 text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Shared today
                  </span>
                )}
              </div>
              <h2 className="mt-1 font-serif text-xl font-semibold text-[#0F172A]">
                Invite a friend with your short link
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                When a friend joins through your link and activates a plan, both of you receive 1 free spin on the prize wheel.
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 lg:w-[340px]">
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                aria-label="Your shortened referral link"
                value={shortReferralLink}
                className="aura-input min-h-[40px] min-w-0 flex-1 rounded-md bg-white/85 px-3 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => void handleCopyReferralTask()}
                className="aura-btn-primary inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-md px-4 text-xs font-medium cursor-pointer"
              >
                {copiedRef ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copiedRef ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Social media interaction tasks: like, comment, and post */}
      <SocialTasksSection
        isAuthenticated={isAuthenticated}
        watDate={wat.dateKey}
        referralLink={shortReferralLink}
        submissions={socialSubmissions}
        onSubmitSocialTask={onSubmitSocialTask}
        onOpenAuth={onOpenAuth}
      />

      {/* No plan registered yet -> strict lock */}
      {!selectedPlanId && (
        <section className="aura-surface mx-auto max-w-2xl rounded-xl p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#0F2942]/15 bg-white/55">
            <Lock className="h-5 w-5 text-[#0F2942]" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-semibold text-[#0F172A]">
            Activate a plan to unlock your 5 daily videos
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
            Daily narrated briefings are private to your investment line. Choose and activate a plan to start completing up to 5 shuffled videos every day.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/plans')}
              className="aura-btn-primary min-h-[44px] rounded-md px-6 text-sm font-medium cursor-pointer"
            >
              Choose a plan
            </button>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="aura-btn-secondary min-h-[44px] rounded-md px-6 text-sm font-medium cursor-pointer"
              >
                Create account
              </button>
            )}
          </div>
        </section>
      )}

      {/* 5 daily video slots selector */}
      {selectedPlanId && batch && batch.lessons.length > 0 && (
        <div className="mx-auto max-w-4xl space-y-5">
          <div
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-5"
            role="tablist"
            aria-label="Daily video briefing slots"
          >
            {batch.lessons.map((item, idx) => {
              const done = completedMap[item.id] === wat.dateKey;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className={`flex flex-col items-start rounded-lg border px-3.5 py-3 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0F2942] bg-[#0F2942] text-white shadow-md'
                      : done
                        ? 'border-emerald-300/80 bg-emerald-50/75 text-emerald-950'
                        : 'border-white/85 bg-white/55 text-[#334155] hover:bg-white/80'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1 text-[11px] font-semibold uppercase tracking-wider">
                    <span>Video {idx + 1}</span>
                    {done && (
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${isSelected ? 'text-[#E5C98B]' : 'text-emerald-700'}`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className={`mt-1 line-clamp-1 text-xs ${isSelected ? 'text-slate-200' : 'text-[#475569]'}`}>
                    {done ? 'Completed' : item.durationLabel}
                  </p>
                </button>
              );
            })}
          </div>

          {activeLesson && (
            <motion.article
              key={activeLesson.id}
              initial={{ opacity: 1, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className={`aura-surface rounded-xl p-6 sm:p-8 ${
                isActiveDone ? 'ring-1 ring-[#0F2942]/35' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                    <span className="text-[#9A742B]">
                      {isActiveDone ? 'Completed today' : `Video ${activeIndex + 1} of ${totalTodayVideos}`}
                    </span>
                    <span className="text-[#64748B]">· {wat.dateKey}</span>
                    {perVideoRewardNgn > 0 && (
                      <span className="text-[#0F2942]">
                        · {hasActivePlan ? `${formatNgn(perVideoRewardNgn)} task reward` : `${formatNgn(perVideoRewardNgn)} on active plan`}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#0F172A]">
                    {activeLesson.title}
                  </h2>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-xs text-[#475569]">
                    <Volume2 className="h-3.5 w-3.5 text-[#0F2942]" aria-hidden="true" />
                    Narrated video · {activeLesson.durationLabel}
                  </p>
                </div>
                {isActiveDone && (
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-[#0F2942]" aria-label="Completed" />
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                {activeLesson.description}
              </p>

              <div className="mt-5 overflow-hidden rounded-lg border border-white/85 bg-[#0B1E30] shadow-[0_14px_30px_-14px_rgba(15,23,42,0.36)]">
                <video
                  key={activeLesson.id}
                  controls
                  playsInline
                  preload="metadata"
                  poster={activeLesson.posterUrl}
                  aria-label={`${activeLesson.title} narrated explainer video`}
                  onTimeUpdate={(e) => {
                    const el = e.currentTarget;
                    handleVideoTimeUpdate(activeLesson.id, el.currentTime, el.duration);
                  }}
                  onEnded={(e) => {
                    const el = e.currentTarget;
                    handleVideoEnded(activeLesson.id, el.duration);
                  }}
                  className="aspect-video w-full bg-[#0B1E30] object-cover"
                >
                  <source src={activeLesson.videoUrl} type="video/mp4" />
                  Your browser does not support video playback.
                </video>
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#334155]">
                    {isActiveUnlocked ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0F2942]" aria-hidden="true" />
                        Video watched — question unlocked
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5 text-[#9A742B]" aria-hidden="true" />
                        Turn sound on &amp; watch through to unlock
                      </>
                    )}
                  </span>
                  <span className="font-mono tabular-nums text-[#64748B]">{activePct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0F2942]/12">
                  <div
                    style={{ width: `${activePct}%` }}
                    className="h-full rounded-full bg-[#9A742B] transition-all duration-300"
                  />
                </div>
                {skipNotices[activeLesson.id] && (
                  <p role="alert" className="text-xs text-amber-800">
                    {skipNotices[activeLesson.id]}
                  </p>
                )}
              </div>

              <div className="mt-6 space-y-3 border-t border-[#0F2942]/10 pt-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-medium text-[#0F172A]">{activeLesson.prompt}</p>
                  {!isActiveUnlocked && (
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#9A742B]" aria-label="Locked until video is watched" />
                  )}
                </div>

                <div className={`space-y-2.5 transition-opacity duration-300 ${!isActiveUnlocked ? 'opacity-60' : ''}`}>
                  {activeLesson.options.map((opt, optIdx) => (
                    <label
                      key={opt}
                      className={`flex items-start gap-2.5 rounded-md border px-4 py-3 text-sm transition-colors ${
                        !isActiveUnlocked || isActiveDone
                          ? 'cursor-not-allowed border-[#0F2942]/10 bg-white/35 text-[#64748B]'
                          : selectedAnswers[activeLesson.id] === optIdx
                            ? 'cursor-pointer border-[#0F2942] bg-white/85 text-[#0F172A] shadow-sm'
                            : 'cursor-pointer border-white/80 bg-white/45 text-[#334155] hover:border-[#0F2942]/40 hover:bg-white/75'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`quiz-${activeLesson.id}`}
                        disabled={!isActiveUnlocked || isActiveDone}
                        checked={selectedAnswers[activeLesson.id] === optIdx}
                        onChange={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [activeLesson.id]: optIdx }))
                        }
                        className="mt-0.5 accent-[#0F2942]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>

                {feedback[activeLesson.id] && (
                  <p
                    role={feedback[activeLesson.id].ok ? 'status' : 'alert'}
                    className={`rounded-md border px-4 py-3 text-sm leading-relaxed ${
                      feedback[activeLesson.id].ok
                        ? 'border-emerald-200 bg-emerald-50/90 text-emerald-900'
                        : 'border-rose-200 bg-rose-50/90 text-rose-900'
                    }`}
                  >
                    {feedback[activeLesson.id].text}
                  </p>
                )}

                <button
                  type="button"
                  disabled={!isActiveUnlocked || isActiveDone}
                  onClick={() => handleSubmitAnswer(activeLesson, activeIndex + 1)}
                  className={`min-h-[44px] w-full rounded-md px-5 py-2.5 text-sm font-medium ${
                    isActiveDone || !isActiveUnlocked
                      ? 'cursor-not-allowed border border-[#0F2942]/15 bg-white/40 text-[#64748B]'
                      : 'aura-btn-primary cursor-pointer'
                  }`}
                >
                  {isActiveDone
                    ? 'Completed for today'
                    : !isActiveUnlocked
                      ? 'Watch narrated video to unlock'
                      : 'Submit answer'}
                </button>

                <div className="flex items-center gap-2 pt-1 text-xs text-[#64748B]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F2942]" aria-hidden="true" />
                  <span>Your 5 daily briefings stay private to your investment line and reshuffle every day.</span>
                </div>
              </div>
            </motion.article>
          )}
        </div>
      )}

      <section className="aura-surface mx-auto max-w-4xl rounded-xl p-6 sm:p-8">
        <h2 className="font-serif text-lg font-semibold text-[#0F172A]">Official community</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {COMMUNITY_CHANNELS.map((channel) => {
            const isTelegram = channel.id === 'telegram';
            return (
              <a
                key={channel.id}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="aura-glass-subtle group flex items-start justify-between gap-3 rounded-lg p-5 transition-colors hover:border-[#0F2942]/30"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white ${
                      isTelegram ? 'bg-[#229ED9]' : 'bg-[#25D366]'
                    }`}
                  >
                    {isTelegram ? (
                      <TelegramMark className="h-5 w-5" />
                    ) : (
                      <WhatsAppMark className="h-5 w-5" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">{channel.name}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{channel.detail}</p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#64748B] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0F2942]"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
