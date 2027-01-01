import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  ShieldCheck,
  UserCircle2,
  XCircle,
} from 'lucide-react';
import { AURA_PLANS } from '../lib/auraData';
import type { AuraPlan, RafflePrize } from '../lib/auraData';
import type { MemberSessionUser } from '../lib/authStore';
import type {
  SocialTaskSubmissionRecord,
  SocialTaskSubmissionStatus,
  SyncedMemberState,
  WithdrawalQueueRecord,
  WithdrawalQueueStatus,
  WithdrawalRequestRecord,
} from '../lib/firestoreSync';
import {
  buildShortReferralLink,
  extractSafeHttpsUrl,
  formatNgn,
  getNigeriaTimeInfo,
  sanitizeProfileInput,
  validateProfileFields,
  WITHDRAWAL_DAYS_LABEL,
} from '../lib/rules';
import type { AppRoute } from '../lib/rules';
import { getAppOriginWithBase } from '../lib/runtimeUrls';
import { MAX_DAILY_VIDEOS } from '../lib/lessonCurriculum';
import { PrizeWheel } from '../components/PrizeWheel';
import { WithdrawalModal } from '../components/WithdrawalModal';
import type { WithdrawalFormPayload } from '../components/WithdrawalModal';

interface AuthGateProps {
  title: string;
  description: string;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

function AuthGateCard({ title, description, onOpenAuth }: AuthGateProps) {
  return (
    <section className="aura-surface max-w-xl rounded-xl p-8 sm:p-10">
      <UserCircle2 className="h-8 w-8 text-[#0F2942]" aria-hidden="true" />
      <h1 className="mt-4 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#475569]">{description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onOpenAuth('signup')}
          className="aura-btn-primary min-h-[44px] rounded-md px-6 text-sm font-medium cursor-pointer"
        >
          Continue with Google
        </button>
        <button
          type="button"
          onClick={() => onOpenAuth('login')}
          className="aura-btn-secondary min-h-[44px] rounded-md px-6 text-sm font-medium cursor-pointer"
        >
          Log in
        </button>
      </div>
    </section>
  );
}

function formatWithdrawalStatus(status: WithdrawalQueueStatus): { label: string; className: string } {
  if (status === 'approved_paid') {
    return { label: 'Approved & paid', className: 'text-emerald-800' };
  }
  if (status === 'rejected') {
    return { label: 'Rejected (refunded)', className: 'text-rose-700' };
  }
  return { label: 'Pending review', className: 'text-[#9A742B]' };
}

interface DashboardPageProps {
  user: MemberSessionUser | null;
  memberState: SyncedMemberState;
  withdrawalRequests: WithdrawalRequestRecord[];
  completedTaskSlots: number[];
  onNavigate: (route: AppRoute) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenPlanShop: (plan: AuraPlan) => void;
  onOpenCompleteProfile: () => void;
  onPrizeWon: (prize: RafflePrize) => Promise<void> | void;
  onSubmitWithdrawal: (payload: WithdrawalFormPayload) => Promise<void>;
}

export function DashboardPage({
  user,
  memberState,
  withdrawalRequests,
  completedTaskSlots,
  onNavigate,
  onOpenAuth,
  onOpenPlanShop,
  onOpenCompleteProfile,
  onPrizeWon,
  onSubmitWithdrawal,
}: DashboardPageProps) {
  const [copied, setCopied] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);

  if (!user) {
    return (
      <AuthGateCard
        title="Member dashboard"
        description="Sign in with Google to view your account balance, active investment line, withdrawal applications, referral link, and referral prize wheel."
        onOpenAuth={onOpenAuth}
      />
    );
  }

  const hasActivePlan = Boolean(memberState.activePlanId);
  const displayPlanId = memberState.activePlanId || user.selectedPlanId;
  const displayPlan = displayPlanId
    ? AURA_PLANS.find((p) => p.id === displayPlanId) || null
    : null;
  const wat = getNigeriaTimeInfo();
  const origin = getAppOriginWithBase();
  const referralLink = buildShortReferralLink(origin, user.id);
  const alreadyRequestedThisWindow = withdrawalRequests.some(
    (req) => req.windowKey === wat.windowKey,
  );
  const hasSavedBank = Boolean(
    user.payoutAccount.accountNumber && user.payoutAccount.bankName && user.payoutAccount.accountName,
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-[#E2E6EC] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Member dashboard
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
            Welcome, {user.profile.fullName || 'Member'}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {user.isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="aura-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-md border-[#9A742B]/50 px-4 text-sm font-medium text-[#9A742B] hover:border-[#0F2942] hover:text-[#0F2942] cursor-pointer"
            >
              Admin console
            </button>
          )}
          <button
            type="button"
            onClick={() => setWithdrawModalOpen(true)}
            className="aura-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-4 text-sm font-medium cursor-pointer"
          >
            <span>Apply for withdrawal</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/profile')}
            className="aura-btn-secondary min-h-[40px] rounded-md px-4 text-sm font-medium cursor-pointer"
          >
            Edit profile
          </button>
        </div>
      </header>

      {!hasSavedBank && (
        <section className="aura-surface flex flex-col justify-between gap-3 rounded-xl border border-[#9A742B]/35 bg-[#FDFBF7]/90 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">Complete your payout profile</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                Save your bank name, 10-digit account number, and holder name so withdrawals are quick on Tuesday, Thursday, and Friday.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCompleteProfile}
            className="aura-btn-primary min-h-[40px] shrink-0 rounded-md px-4 text-xs font-medium cursor-pointer"
          >
            Add payout bank
          </button>
        </section>
      )}

      <section aria-labelledby="portfolio-breakdown-heading">
        <h2
          id="portfolio-breakdown-heading"
          className="mb-3 font-serif text-lg font-semibold text-[#0F172A]"
        >
          Account summary
        </h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="aura-surface rounded-lg p-5">
            <dt className="text-xs font-medium text-[#64748B]">Task earnings</dt>
            <dd className="mt-2 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
              {formatNgn(memberState.taskEarningsNgn)}
            </dd>
          </div>
          <div className="aura-surface rounded-lg p-5">
            <dt className="text-xs font-medium text-[#64748B]">Wheel rewards</dt>
            <dd className="mt-2 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
              {formatNgn(memberState.wheelEarningsNgn)}
            </dd>
          </div>
          <div className="aura-surface rounded-lg p-5">
            <dt className="text-xs font-medium text-[#64748B]">Pending withdrawals</dt>
            <dd className="mt-2 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
              {formatNgn(memberState.pendingWithdrawalNgn)}
            </dd>
          </div>
          <div className="rounded-lg border border-[#0F2942] bg-[#0F2942] p-5 text-white">
            <dt className="text-xs font-medium text-slate-300">Available to withdraw</dt>
            <dd className="mt-2 font-serif text-2xl font-semibold tabular-nums">
              {formatNgn(memberState.availableBalanceNgn)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Referral Prize Wheel lives exclusively inside the Member Dashboard */}
      <section className="aura-surface rounded-xl p-6 sm:p-9" aria-label="Referral prize wheel">
        <PrizeWheel
          hasActivePlan={hasActivePlan}
          spinsRemaining={memberState.spinsRemaining}
          wheelEarningsNgn={memberState.wheelEarningsNgn}
          referralQualifiedCount={memberState.qualifiedReferrals}
          onExplorePlans={() => onNavigate('/plans')}
          onPrizeWon={onPrizeWon}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="aura-surface rounded-lg p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              {hasActivePlan ? 'Active investment line' : 'Selected plan'}
            </h2>
            {hasActivePlan && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Active
              </span>
            )}
          </div>
          {displayPlan ? (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-4 rounded-md border border-[#E2E6EC] bg-[#F8F9FA] p-4">
                <img
                  src={displayPlan.imageUrl}
                  alt={displayPlan.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 shrink-0 rounded-md object-cover"
                />
                <div className="min-w-0">
                  <p className="font-mono text-xs text-[#9A742B]">{displayPlan.ticker}</p>
                  <p className="font-serif text-lg font-semibold text-[#0F172A]">
                    {displayPlan.name} — {displayPlan.investmentLine}
                  </p>
                  <p className="text-sm font-medium tabular-nums text-[#475569]">
                    {formatNgn(displayPlan.referenceContributionNgn)} · Daily task {formatNgn(displayPlan.dailyTaskRewardNgn)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenPlanShop(displayPlan)}
                className="aura-btn-primary min-h-[42px] w-full rounded-md text-sm font-medium cursor-pointer"
              >
                {hasActivePlan
                  ? `View ${displayPlan.name} details`
                  : `Activate ${displayPlan.name} — ${formatNgn(displayPlan.referenceContributionNgn)}`}
              </button>
            </div>
          ) : (
            <div className="mt-3">
              <p className="text-sm text-[#475569]">
                Activate an investment plan to unlock daily task earnings and referral prize wheel spins.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/plans')}
                className="aura-btn-primary mt-4 min-h-[42px] rounded-md px-5 text-sm font-medium cursor-pointer"
              >
                Browse plans
              </button>
            </div>
          )}
        </section>

        <section className="aura-surface rounded-lg p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Tasks &amp; referral link</h2>
            <button
              type="button"
              onClick={() => onNavigate('/tasks')}
              className="text-sm font-medium text-[#0F2942] underline-offset-4 hover:text-[#9A742B] hover:underline cursor-pointer"
            >
              Open tasks
            </button>
          </div>
          <p className="mt-2 text-sm text-[#475569]">
            Today’s video tasks:{' '}
            <strong className="font-semibold text-[#0F172A]">
              {completedTaskSlots.length} of {MAX_DAILY_VIDEOS} completed
            </strong>
          </p>

          <div className="mt-5 space-y-3 border-t border-[#E2E6EC] pt-4">
            <p className="text-xs font-medium text-[#475569]">
              Share your short referral link — both you and your friend receive 1 free spin when they activate an investment line.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                aria-label="Your referral link"
                value={referralLink}
                className="aura-input min-h-[40px] flex-1 rounded-md bg-[#F8F9FA] px-3 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="aura-btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md px-4 text-xs font-medium cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>
          </div>
        </section>

        <section className="aura-surface rounded-lg p-6 lg:col-span-2">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">Withdrawal schedule</h2>
              <p className="mt-1.5 text-sm text-[#475569]">
                {wat.dayName} · {wat.formattedTime} —{' '}
                <strong className="font-semibold text-[#0F172A]">
                  {wat.isReferenceWithdrawalDay
                    ? 'Window open today'
                    : `Next window opens ${WITHDRAWAL_DAYS_LABEL}`}
                </strong>
                . Applications accepted every {WITHDRAWAL_DAYS_LABEL} (Nigeria time).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWithdrawModalOpen(true)}
              className="aura-btn-secondary min-h-[42px] shrink-0 rounded-md px-5 text-sm font-medium cursor-pointer"
            >
              Apply for withdrawal
            </button>
          </div>

          {withdrawalRequests.length > 0 && (
            <div className="mt-5 overflow-x-auto border-t border-[#E2E6EC] pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Recent applications
              </p>
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E6EC] text-xs font-medium text-[#64748B]">
                    <th className="py-2 pr-4">Date window</th>
                    <th className="py-2 pr-4">Bank</th>
                    <th className="py-2 pr-4">Account</th>
                    <th className="py-2 pr-4">Amount</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {withdrawalRequests.map((req) => {
                    const badge = formatWithdrawalStatus(req.status);
                    return (
                      <tr key={req.id} className="text-[#334155]">
                        <td className="py-3 pr-4 font-mono text-xs">{req.windowKey}</td>
                        <td className="py-3 pr-4">{req.bankName}</td>
                        <td className="py-3 pr-4 font-mono text-xs">
                          •••• {req.accountNumber.slice(-4)}
                        </td>
                        <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-[#0F2942]">
                          {formatNgn(req.amountNgn)}
                        </td>
                        <td className={`py-3 text-xs font-semibold ${badge.className}`}>
                          {badge.label}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <WithdrawalModal
        open={withdrawModalOpen}
        onClose={() => setWithdrawModalOpen(false)}
        availableBalanceNgn={memberState.availableBalanceNgn}
        isWithdrawalDay={wat.isReferenceWithdrawalDay}
        dayName={wat.dayName}
        formattedTime={wat.formattedTime}
        alreadyRequestedThisWindow={alreadyRequestedThisWindow}
        defaultBankName={user.payoutAccount.bankName}
        defaultAccountNumber={user.payoutAccount.accountNumber}
        defaultAccountName={user.payoutAccount.accountName}
        onSubmit={onSubmitWithdrawal}
      />
    </div>
  );
}

interface ProfilePageProps {
  user: MemberSessionUser | null;
  onUpdateProfile: (profile: { fullName: string; phone: string; country: string }) => Promise<void>;
  onOpenCompleteProfile: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export function ProfilePage({
  user,
  onUpdateProfile,
  onOpenCompleteProfile,
  onOpenAuth,
}: ProfilePageProps) {
  const [fullName, setFullName] = useState(user?.profile.fullName || '');
  const [phone, setPhone] = useState(user?.profile.phone || '');
  const [country, setCountry] = useState(user?.profile.country || 'Nigeria');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.profile.fullName);
    setPhone(user.profile.phone);
    setCountry(user.profile.country || 'Nigeria');
  }, [user?.id, user?.profile.fullName, user?.profile.phone, user?.profile.country]);

  if (!user) {
    return (
      <AuthGateCard
        title="Member profile"
        description="Sign in with Google to manage your contact details and payout bank account across all your devices."
        onOpenAuth={onOpenAuth}
      />
    );
  }

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const { profile } = sanitizeProfileInput({ fullName, phone, country });
    const check = validateProfileFields(profile);
    if (!check.valid) {
      setFeedback({ type: 'error', text: check.error || 'Please check your details.' });
      return;
    }

    setSaving(true);
    try {
      await onUpdateProfile(profile);
      setFeedback({
        type: 'success',
        text: 'Profile saved and updated across your devices.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'We could not save your changes right now. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  const hasSavedBank = Boolean(user.payoutAccount.accountNumber && user.payoutAccount.bankName);

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
          Profile
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
          Personal details
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          Keep your contact details and payout bank account up to date across every device you sign in on.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={(e) => void handleSave(e)}
          className="aura-surface space-y-4 rounded-lg p-6 sm:p-8 lg:col-span-7"
        >
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-[#0F172A]">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="aura-input mt-1.5 min-h-[44px] w-full rounded-md px-4 text-sm"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-[#0F172A]">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email}
              disabled
              className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E2E6EC] bg-[#F1F5F9] px-4 text-sm text-[#64748B]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-phone" className="block text-sm font-medium text-[#0F172A]">
                Phone number
              </label>
              <input
                id="profile-phone"
                type="tel"
                maxLength={32}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234..."
                className="aura-input mt-1.5 min-h-[44px] w-full rounded-md px-4 text-sm"
              />
            </div>

            <div>
              <label htmlFor="profile-country" className="block text-sm font-medium text-[#0F172A]">
                Country
              </label>
              <input
                id="profile-country"
                type="text"
                maxLength={64}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="aura-input mt-1.5 min-h-[44px] w-full rounded-md px-4 text-sm"
              />
            </div>
          </div>

          {feedback && (
            <p
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`rounded-md border px-4 py-3 text-sm ${
                feedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#0F2942]'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="aura-btn-primary min-h-[44px] rounded-md px-6 text-sm font-medium disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>

        <aside className="space-y-4 lg:col-span-5">
          <div className="aura-surface rounded-lg p-6">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#0F2942]" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold text-[#0F172A]">Payout bank account</h2>
              </div>
              {user.payoutAccount.payoutVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified
                </span>
              )}
            </div>

            {hasSavedBank ? (
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Bank</dt>
                  <dd className="text-right font-medium text-[#0F172A]">{user.payoutAccount.bankName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Account number</dt>
                  <dd className="font-mono font-semibold text-[#0F2942]">{user.payoutAccount.accountNumber}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Account name</dt>
                  <dd className="text-right font-medium text-[#0F172A]">{user.payoutAccount.accountName}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                No payout bank account saved yet. Add and verify your Nigerian bank account to speed up withdrawals.
              </p>
            )}

            <button
              type="button"
              onClick={onOpenCompleteProfile}
              className="aura-btn-secondary mt-5 min-h-[40px] w-full rounded-md px-4 text-xs font-semibold cursor-pointer"
            >
              {hasSavedBank ? 'Update payout bank' : 'Verify & save payout bank'}
            </button>
          </div>

          <div className="aura-surface rounded-lg p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2942]" aria-hidden="true" />
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#0F172A]">Account safety</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                  Only your bank name, 10-digit account number, and holder name are saved for manual payouts. Aura will never ask you for card PINs, BVNs, OTPs, or banking passwords.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

const SOCIAL_TASK_LABELS: Readonly<
  Record<'like_post' | 'comment_post' | 'create_post', string>
> = {
  like_post: 'Like post',
  comment_post: 'Comment',
  create_post: 'Create post',
};

const SOCIAL_PLATFORM_LABELS: Readonly<Record<'telegram' | 'whatsapp' | 'other', string>> = {
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  other: 'Other',
};

function formatSocialStatus(status: SocialTaskSubmissionStatus): { label: string; className: string } {
  if (status === 'approved') return { label: 'Approved & credited', className: 'text-emerald-800' };
  if (status === 'rejected') return { label: 'Rejected', className: 'text-rose-700' };
  return { label: 'Pending review', className: 'text-[#9A742B]' };
}

interface AdminPageProps {
  user: MemberSessionUser | null;
  queue: WithdrawalQueueRecord[];
  socialQueue: SocialTaskSubmissionRecord[];
  onApprove: (req: WithdrawalQueueRecord) => Promise<void>;
  onReject: (req: WithdrawalQueueRecord) => Promise<void>;
  onApproveSocialTask: (sub: SocialTaskSubmissionRecord) => Promise<void>;
  onRejectSocialTask: (sub: SocialTaskSubmissionRecord) => Promise<void>;
  onNavigate: (route: AppRoute) => void;
}

export function AdminPage({
  user,
  queue,
  socialQueue,
  onApprove,
  onReject,
  onApproveSocialTask,
  onRejectSocialTask,
  onNavigate,
}: AdminPageProps) {
  const [sectionTab, setSectionTab] = useState<'withdrawals' | 'social'>('withdrawals');
  const [filter, setFilter] = useState<'all' | WithdrawalQueueStatus>('pending_review');
  const [socialFilter, setSocialFilter] = useState<'all' | SocialTaskSubmissionStatus>('pending_review');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busySocialId, setBusySocialId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!user?.isAdmin) {
    return (
      <section className="aura-surface max-w-xl rounded-xl p-8 sm:p-10">
        <Lock className="h-7 w-7 text-[#0F2942]" aria-hidden="true" />
        <h1 className="mt-4 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
          Page unavailable
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
          You don’t have permission to view this page.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="aura-btn-primary mt-6 min-h-[42px] rounded-md px-5 text-sm font-medium cursor-pointer"
        >
          Return home
        </button>
      </section>
    );
  }

  const pendingItems = queue.filter((q) => q.status === 'pending_review');
  const approvedItems = queue.filter((q) => q.status === 'approved_paid');
  const rejectedItems = queue.filter((q) => q.status === 'rejected');
  const pendingTotalNgn = pendingItems.reduce((sum, item) => sum + item.amountNgn, 0);

  const visibleItems =
    filter === 'all' ? queue : queue.filter((item) => item.status === filter);

  const pendingSocial = socialQueue.filter((s) => s.status === 'pending_review');
  const approvedSocial = socialQueue.filter((s) => s.status === 'approved');
  const rejectedSocial = socialQueue.filter((s) => s.status === 'rejected');
  const pendingSocialTotalNgn = pendingSocial.reduce((sum, s) => sum + s.rewardNgn, 0);
  const visibleSocial =
    socialFilter === 'all' ? socialQueue : socialQueue.filter((s) => s.status === socialFilter);

  const handleCopyAccount = async (id: string, acct: string) => {
    try {
      await navigator.clipboard.writeText(acct);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleAction = async (
    req: WithdrawalQueueRecord,
    decision: 'approved_paid' | 'rejected',
  ) => {
    setBusyId(req.id);
    try {
      if (decision === 'approved_paid') {
        await onApprove(req);
      } else {
        await onReject(req);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSocialAction = async (
    sub: SocialTaskSubmissionRecord,
    decision: 'approved' | 'rejected',
  ) => {
    setBusySocialId(sub.id);
    try {
      if (decision === 'approved') {
        await onApproveSocialTask(sub);
      } else {
        await onRejectSocialTask(sub);
      }
    } finally {
      setBusySocialId(null);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-[#E2E6EC] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
            Admin console
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#0F172A]">
            {sectionTab === 'withdrawals' ? 'Withdrawal approvals' : 'Social task approvals'}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {sectionTab === 'withdrawals'
              ? 'Review each member’s bank details, send the transfer manually from your bank app, then approve or reject & refund here.'
              : 'Verify each member’s Telegram, WhatsApp, or post proof before crediting the fixed task reward.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/dashboard')}
          className="aura-btn-secondary min-h-[40px] shrink-0 rounded-md px-4 text-sm font-medium cursor-pointer"
        >
          Back to dashboard
        </button>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin queue sections">
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === 'withdrawals'}
          onClick={() => setSectionTab('withdrawals')}
          className={`min-h-[40px] rounded-md px-4 text-sm font-semibold transition cursor-pointer ${
            sectionTab === 'withdrawals'
              ? 'bg-[#0F2942] text-white'
              : 'border border-[#E2E6EC] bg-white/80 text-[#334155] hover:border-[#0F2942]'
          }`}
        >
          Withdrawals{pendingItems.length > 0 ? ` (${pendingItems.length})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === 'social'}
          onClick={() => setSectionTab('social')}
          className={`min-h-[40px] rounded-md px-4 text-sm font-semibold transition cursor-pointer ${
            sectionTab === 'social'
              ? 'bg-[#0F2942] text-white'
              : 'border border-[#E2E6EC] bg-white/80 text-[#334155] hover:border-[#0F2942]'
          }`}
        >
          Social tasks{pendingSocial.length > 0 ? ` (${pendingSocial.length})` : ''}
        </button>
      </div>

      {sectionTab === 'social' && (
        <>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="aura-surface rounded-lg p-5">
              <dt className="text-xs font-medium text-[#64748B]">Pending review</dt>
              <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
                {pendingSocial.length}
              </dd>
            </div>
            <div className="rounded-lg border border-[#0F2942] bg-[#0F2942] p-5 text-white">
              <dt className="text-xs font-medium text-slate-300">Pending reward total</dt>
              <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums">
                {formatNgn(pendingSocialTotalNgn)}
              </dd>
            </div>
            <div className="aura-surface rounded-lg p-5">
              <dt className="text-xs font-medium text-[#64748B]">Approved</dt>
              <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums text-emerald-800">
                {approvedSocial.length}
              </dd>
            </div>
            <div className="aura-surface rounded-lg p-5">
              <dt className="text-xs font-medium text-[#64748B]">Rejected</dt>
              <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums text-rose-700">
                {rejectedSocial.length}
              </dd>
            </div>
          </dl>

          <section className="aura-surface rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] pb-4">
              <h2 className="font-serif text-lg font-semibold text-[#0F172A]">
                Social media submissions
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'pending_review', label: 'Pending' },
                    { id: 'approved', label: 'Approved' },
                    { id: 'rejected', label: 'Rejected' },
                    { id: 'all', label: 'All' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSocialFilter(tab.id)}
                    className={`min-h-[34px] rounded-md px-3 text-xs font-semibold transition cursor-pointer ${
                      socialFilter === tab.id
                        ? 'bg-[#0F2942] text-white'
                        : 'bg-white/70 text-[#475569] hover:bg-white hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleSocial.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#64748B]">
                No social task submissions in this view yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E6EC] text-xs font-medium text-[#64748B]">
                      <th className="py-2.5 pr-4">Member</th>
                      <th className="py-2.5 pr-4">Task</th>
                      <th className="py-2.5 pr-4">Platform &amp; handle</th>
                      <th className="py-2.5 pr-4">Proof</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEEF2]">
                    {visibleSocial.map((sub) => {
                      const badge = formatSocialStatus(sub.status);
                      const isBusy = busySocialId === sub.id;
                      const safeUrl = extractSafeHttpsUrl(sub.proofText);
                      return (
                        <tr key={sub.id} className="align-top text-[#334155]">
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-[#0F172A]">{sub.fullName}</p>
                            <p className="text-xs text-[#64748B]">{sub.userEmail || '—'}</p>
                          </td>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-[#0F172A]">
                              {SOCIAL_TASK_LABELS[sub.taskType]}
                            </p>
                            <p className="font-mono text-xs font-semibold text-[#0F2942]">
                              +{formatNgn(sub.rewardNgn)}
                            </p>
                          </td>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-[#0F172A]">
                              {SOCIAL_PLATFORM_LABELS[sub.platform]}
                            </p>
                            <p className="text-xs text-[#475569]">{sub.handle}</p>
                          </td>
                          <td className="max-w-[240px] py-3.5 pr-4 text-xs leading-relaxed">
                            {safeUrl ? (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 break-all font-medium text-[#0F2942] underline underline-offset-2 hover:text-[#9A742B]"
                              >
                                <span>{safeUrl}</span>
                                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="break-words">{sub.proofText}</span>
                            )}
                          </td>
                          <td className="py-3.5 pr-4 font-mono text-xs">{sub.watDate}</td>
                          <td className={`py-3.5 pr-4 text-xs font-semibold ${badge.className}`}>
                            {badge.label}
                          </td>
                          <td className="py-3.5 text-right">
                            {sub.status === 'pending_review' ? (
                              <div className="inline-flex flex-wrap justify-end gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleSocialAction(sub, 'approved')}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#0F2942] px-3 text-xs font-semibold text-white transition hover:bg-[#173B5E] disabled:opacity-55 cursor-pointer"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  {isBusy ? 'Saving…' : 'Approve & credit'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleSocialAction(sub, 'rejected')}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:opacity-55 cursor-pointer"
                                >
                                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-[#64748B]">Reviewed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {sectionTab === 'withdrawals' && (
        <>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="aura-surface rounded-lg p-5">
          <dt className="text-xs font-medium text-[#64748B]">Pending requests</dt>
          <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums text-[#0F172A]">
            {pendingItems.length}
          </dd>
        </div>
        <div className="rounded-lg border border-[#0F2942] bg-[#0F2942] p-5 text-white">
          <dt className="text-xs font-medium text-slate-300">Pending payout total</dt>
          <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums">
            {formatNgn(pendingTotalNgn)}
          </dd>
        </div>
        <div className="aura-surface rounded-lg p-5">
          <dt className="text-xs font-medium text-[#64748B]">Approved &amp; paid</dt>
          <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums text-emerald-800">
            {approvedItems.length}
          </dd>
        </div>
        <div className="aura-surface rounded-lg p-5">
          <dt className="text-xs font-medium text-[#64748B]">Rejected (refunded)</dt>
          <dd className="mt-1.5 font-serif text-2xl font-semibold tabular-nums text-rose-700">
            {rejectedItems.length}
          </dd>
        </div>
      </dl>

      <section className="aura-surface rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] pb-4">
          <h2 className="font-serif text-lg font-semibold text-[#0F172A]">
            Member withdrawal queue
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'pending_review', label: 'Pending' },
                { id: 'approved_paid', label: 'Approved' },
                { id: 'rejected', label: 'Rejected' },
                { id: 'all', label: 'All' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[34px] rounded-md px-3 text-xs font-semibold transition cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#0F2942] text-white'
                    : 'bg-white/70 text-[#475569] hover:bg-white hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#64748B]">
            No withdrawal requests in this view yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E6EC] text-xs font-medium text-[#64748B]">
                  <th className="py-2.5 pr-4">Member</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Bank &amp; holder</th>
                  <th className="py-2.5 pr-4">Account number</th>
                  <th className="py-2.5 pr-4">Window</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF2]">
                {visibleItems.map((req) => {
                  const badge = formatWithdrawalStatus(req.status);
                  const isBusy = busyId === req.id;
                  return (
                    <tr key={req.id} className="align-top text-[#334155]">
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-[#0F172A]">{req.fullName}</p>
                        <p className="text-xs text-[#64748B]">{req.userEmail || '—'}</p>
                      </td>
                      <td className="py-3.5 pr-4 font-mono font-semibold tabular-nums text-[#0F2942]">
                        {formatNgn(req.amountNgn)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-[#0F172A]">{req.bankName}</p>
                        <p className="text-xs text-[#475569]">{req.accountName}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold tracking-wide text-[#0F2942]">
                            {req.accountNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyAccount(req.id, req.accountNumber)}
                            aria-label={`Copy account number ${req.accountNumber}`}
                            className="inline-flex h-7 items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 text-[11px] font-medium text-[#334155] hover:border-[#0F2942] hover:text-[#0F2942] cursor-pointer"
                          >
                            {copiedId === req.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs">{req.windowKey}</td>
                      <td className={`py-3.5 pr-4 text-xs font-semibold ${badge.className}`}>
                        {badge.label}
                      </td>
                      <td className="py-3.5 text-right">
                        {req.status === 'pending_review' ? (
                          <div className="inline-flex flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleAction(req, 'approved_paid')}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#0F2942] px-3 text-xs font-semibold text-white transition hover:bg-[#173B5E] disabled:opacity-55 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {isBusy ? 'Saving…' : 'Approve & mark paid'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleAction(req, 'rejected')}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:opacity-55 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Reject &amp; refund
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#64748B]">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
        </>
      )}
    </div>
  );
}
