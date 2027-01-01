import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Heart,
  MessageSquare,
  Send,
  Share2,
  XCircle,
} from 'lucide-react';
import { COMMUNITY_CHANNELS, SOCIAL_TASKS } from '../lib/auraData';
import type { SocialPlatform, SocialTaskItem, SocialTaskType } from '../lib/auraData';
import type { SocialTaskSubmissionRecord } from '../lib/firestoreSync';
import { formatNgn, validateSocialTaskSubmission } from '../lib/rules';

export function TelegramMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

export function WhatsAppMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

interface SocialTasksSectionProps {
  isAuthenticated: boolean;
  watDate: string;
  referralLink: string;
  submissions: SocialTaskSubmissionRecord[];
  onSubmitSocialTask: (payload: {
    taskType: SocialTaskType;
    platform: SocialPlatform;
    handle: string;
    proofText: string;
  }) => Promise<void>;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const PLATFORM_LABELS: Readonly<Record<SocialPlatform, string>> = {
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  other: 'Other app',
};

function TaskIcon({ taskType }: { taskType: SocialTaskType }) {
  if (taskType === 'like_post') return <Heart className="h-5 w-5" aria-hidden="true" />;
  if (taskType === 'comment_post') return <MessageSquare className="h-5 w-5" aria-hidden="true" />;
  return <Share2 className="h-5 w-5" aria-hidden="true" />;
}

function StatusNote({ submission }: { submission: SocialTaskSubmissionRecord }) {
  if (submission.status === 'approved') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/90 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
        <span>
          Approved — {formatNgn(submission.rewardNgn)} added to your balance ({PLATFORM_LABELS[submission.platform]}).
        </span>
      </div>
    );
  }
  if (submission.status === 'rejected') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-800">
        <XCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
        <span>
          Submission could not be verified today. Please double-check your link or username tomorrow.
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 rounded-lg border border-[#9A742B]/30 bg-[#FDFBF7] px-3.5 py-2.5 text-xs font-medium text-[#7A5B1F]">
      <Clock className="h-4 w-4 shrink-0 text-[#9A742B]" aria-hidden="true" />
      <span>
        Submitted for review ({PLATFORM_LABELS[submission.platform]} · {submission.handle}). Reward credits once approved.
      </span>
    </div>
  );
}

export function SocialTasksSection({
  isAuthenticated,
  watDate,
  referralLink,
  submissions,
  onSubmitSocialTask,
  onOpenAuth,
}: SocialTasksSectionProps) {
  const [expandedTask, setExpandedTask] = useState<SocialTaskType | null>(null);
  const [platforms, setPlatforms] = useState<Record<SocialTaskType, SocialPlatform>>({
    like_post: 'telegram',
    comment_post: 'telegram',
    create_post: 'whatsapp',
  });
  const [handles, setHandles] = useState<Record<SocialTaskType, string>>({
    like_post: '',
    comment_post: '',
    create_post: '',
  });
  const [proofs, setProofs] = useState<Record<SocialTaskType, string>>({
    like_post: '',
    comment_post: '',
    create_post: '',
  });
  const [errors, setErrors] = useState<Partial<Record<SocialTaskType, string>>>({});
  const [busyTask, setBusyTask] = useState<SocialTaskType | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const todaySubmissionsByType = new Map<SocialTaskType, SocialTaskSubmissionRecord>();
  for (const sub of submissions) {
    if (sub.watDate === watDate) {
      todaySubmissionsByType.set(sub.taskType, sub);
    }
  }

  const totalSocialRewardToday = SOCIAL_TASKS.reduce((sum, t) => sum + t.rewardNgn, 0);
  const completedCount = todaySubmissionsByType.size;

  const sampleCaption = `I’m learning and tracking daily market briefings with Aura Mobile Solutions. Join using my link: ${referralLink}`;

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(sampleCaption);
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 2600);
    } catch {
      setCopiedCaption(false);
    }
  };

  const handleToggleForm = (taskId: SocialTaskType) => {
    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }
    setErrors((prev) => ({ ...prev, [taskId]: undefined }));
    setExpandedTask((prev) => (prev === taskId ? null : taskId));
  };

  const handleSubmit = async (task: SocialTaskItem) => {
    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }

    const existing = todaySubmissionsByType.get(task.id);
    const platform = platforms[task.id];
    const handle = handles[task.id];
    const proofText = proofs[task.id];

    const check = validateSocialTaskSubmission({
      taskType: task.id,
      platform,
      handle,
      proofText,
      alreadySubmittedToday: Boolean(existing),
    });

    if (!check.valid) {
      setErrors((prev) => ({ ...prev, [task.id]: check.error }));
      return;
    }

    setErrors((prev) => ({ ...prev, [task.id]: undefined }));
    setBusyTask(task.id);
    try {
      await onSubmitSocialTask({
        taskType: task.id,
        platform,
        handle: handle.trim(),
        proofText: proofText.trim(),
      });
      setHandles((prev) => ({ ...prev, [task.id]: '' }));
      setProofs((prev) => ({ ...prev, [task.id]: '' }));
      setExpandedTask(null);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [task.id]:
          err instanceof Error ? err.message : 'Could not submit proof right now. Please try again.',
      }));
    } finally {
      setBusyTask(null);
    }
  };

  const telegramUrl =
    COMMUNITY_CHANNELS.find((c) => c.id === 'telegram')?.url || 'https://t.me/+4ZCEb0iELbA1N2M0';
  const whatsappUrl =
    COMMUNITY_CHANNELS.find((c) => c.id === 'whatsapp')?.url ||
    'https://whatsapp.com/channel/0029VbEZBlr0wajpBUbg291n';

  return (
    <section
      aria-labelledby="social-tasks-heading"
      className="mx-auto max-w-4xl space-y-5"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Social media tasks
          </p>
          <h2
            id="social-tasks-heading"
            className="mt-1 font-serif text-2xl font-semibold text-[#0F172A]"
          >
            Like, comment &amp; post daily
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#475569]">
            Interact with Aura on our official Telegram and WhatsApp channels, then submit your handle and proof note. Rewards are credited after quick admin verification.
          </p>
        </div>

        <div className="shrink-0 text-left sm:text-right">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#9A742B]">
            Up to {formatNgn(totalSocialRewardToday)} / day
          </p>
          <p className="mt-0.5 text-xs text-[#475569]">
            {completedCount}/{SOCIAL_TASKS.length} submitted today
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {SOCIAL_TASKS.map((task) => {
          const submission = todaySubmissionsByType.get(task.id);
          const isOpen = expandedTask === task.id && !submission;
          const isBusy = busyTask === task.id;
          const selectedPlatform = platforms[task.id];

          return (
            <article key={task.id} className="aura-surface rounded-xl p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#0F2942]/15 bg-white/80 text-[#0F2942]">
                    <TaskIcon taskType={task.id} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                      <span className="text-[#9A742B]">+{formatNgn(task.rewardNgn)} reward</span>
                      <span className="text-[#64748B]">· Admin verified</span>
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-semibold text-[#0F172A]">
                      {task.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#475569]">{task.summary}</p>
                  </div>
                </div>

                {!submission && (
                  <button
                    type="button"
                    onClick={() => handleToggleForm(task.id)}
                    className={`${
                      isOpen ? 'aura-btn-secondary' : 'aura-btn-primary'
                    } inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-md px-4 text-xs font-medium cursor-pointer`}
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isOpen ? 'Hide form' : isAuthenticated ? 'Submit proof' : 'Sign in to submit'}</span>
                  </button>
                )}
              </div>

              {/* Direct platform action links */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#0F2942]/10 pt-4">
                {task.platforms.includes('telegram') && (
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-2 rounded-md border border-[#229ED9]/35 bg-white/85 px-3 text-xs font-semibold text-[#0F172A] transition hover:border-[#229ED9] hover:bg-white"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#229ED9] text-white">
                      <TelegramMark className="h-3 w-3" />
                    </span>
                    <span>Open Telegram</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                  </a>
                )}

                {task.platforms.includes('whatsapp') && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-2 rounded-md border border-[#25D366]/35 bg-white/85 px-3 text-xs font-semibold text-[#0F172A] transition hover:border-[#25D366] hover:bg-white"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#25D366] text-white">
                      <WhatsAppMark className="h-3 w-3" />
                    </span>
                    <span>Open WhatsApp</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                  </a>
                )}

                {task.supportsCaptionCopy && (
                  <button
                    type="button"
                    onClick={() => void handleCopyCaption()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#0F2942]/20 bg-white/85 px-3 text-xs font-semibold text-[#0F2942] transition hover:border-[#0F2942] hover:bg-white cursor-pointer"
                  >
                    {copiedCaption ? (
                      <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedCaption ? 'Caption copied' : 'Copy caption'}</span>
                  </button>
                )}
              </div>

              {submission && (
                <div className="mt-4">
                  <StatusNote submission={submission} />
                </div>
              )}

              {isOpen && (
                <div className="mt-4 space-y-3.5 rounded-lg border border-white/90 bg-white/70 p-4 backdrop-blur-md">
                  <p className="text-xs leading-relaxed text-[#475569]">{task.instruction}</p>

                  {task.supportsCaptionCopy && (
                    <div className="rounded-md border border-[#0F2942]/12 bg-[#F8F9FA] p-3 text-xs text-[#334155]">
                      <p className="font-semibold text-[#0F172A]">Suggested caption</p>
                      <p className="mt-1 break-words leading-relaxed">{sampleCaption}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`${task.id}-platform`}
                        className="mb-1 block text-xs font-semibold text-[#0F172A]"
                      >
                        Platform used
                      </label>
                      <select
                        id={`${task.id}-platform`}
                        value={selectedPlatform}
                        onChange={(e) =>
                          setPlatforms((prev) => ({
                            ...prev,
                            [task.id]: e.target.value as SocialPlatform,
                          }))
                        }
                        className="aura-input min-h-[40px] w-full rounded-md bg-white px-3 text-sm"
                      >
                        {task.platforms.map((p) => (
                          <option key={p} value={p}>
                            {PLATFORM_LABELS[p]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`${task.id}-handle`}
                        className="mb-1 block text-xs font-semibold text-[#0F172A]"
                      >
                        Your username / display name
                      </label>
                      <input
                        id={`${task.id}-handle`}
                        type="text"
                        maxLength={80}
                        placeholder={task.handlePlaceholder}
                        value={handles[task.id]}
                        onChange={(e) =>
                          setHandles((prev) => ({ ...prev, [task.id]: e.target.value }))
                        }
                        className="aura-input min-h-[40px] w-full rounded-md bg-white px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`${task.id}-proof`}
                      className="mb-1 block text-xs font-semibold text-[#0F172A]"
                    >
                      {task.proofLabel}
                    </label>
                    <textarea
                      id={`${task.id}-proof`}
                      rows={2}
                      maxLength={300}
                      placeholder={task.proofPlaceholder}
                      value={proofs[task.id]}
                      onChange={(e) =>
                        setProofs((prev) => ({ ...prev, [task.id]: e.target.value }))
                      }
                      className="aura-input w-full rounded-md bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  {errors[task.id] && (
                    <p
                      role="alert"
                      className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                    >
                      {errors[task.id]}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedTask(null)}
                      className="aura-btn-secondary min-h-[38px] rounded-md px-4 text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleSubmit(task)}
                      className="aura-btn-primary min-h-[38px] rounded-md px-5 text-xs font-medium disabled:opacity-60 cursor-pointer"
                    >
                      {isBusy ? 'Submitting…' : `Submit for ${formatNgn(task.rewardNgn)}`}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
