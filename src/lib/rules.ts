export type AppRoute =
  | '/'
  | '/about'
  | '/how-it-works'
  | '/plans'
  | '/promises'
  | '/investment-risks'
  | '/tasks'
  | '/referral-rules'
  | '/withdrawal-policy'
  | '/help-centre'
  | '/privacy-policy'
  | '/payment-instructions'
  | '/raffle-rules'
  | '/dashboard'
  | '/profile'
  | '/admin';

export const KNOWN_ROUTES: ReadonlySet<AppRoute> = new Set<AppRoute>([
  '/',
  '/about',
  '/how-it-works',
  '/plans',
  '/promises',
  '/investment-risks',
  '/tasks',
  '/referral-rules',
  '/withdrawal-policy',
  '/help-centre',
  '/privacy-policy',
  '/payment-instructions',
  '/raffle-rules',
  '/dashboard',
  '/profile',
  '/admin',
]);

export function normalizeRoute(pathname: string): AppRoute {
  const cleaned = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  return KNOWN_ROUTES.has(cleaned as AppRoute) ? (cleaned as AppRoute) : '/';
}

export function formatNgn(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter your email address.' };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmed)) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  return { valid: true };
}

export function validatePassword(password: string): ValidationResult {
  if (!password) {
    return { valid: false, error: 'Enter your password.' };
  }
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters.' };
  }
  return { valid: true };
}

export interface AllowedProfileFields {
  fullName: string;
  phone: string;
  country: string;
}

const DISALLOWED_CREDENTIAL_KEYS = [
  'pin',
  'cardPin',
  'cardNumber',
  'cvv',
  'bankPassword',
  'bvn',
  'otp',
  'role',
  'isAdmin',
  'is_admin',
  'balance',
  'walletBalance',
  'availableBalance',
];

export function sanitizeProfileInput(raw: Record<string, unknown>): {
  profile: AllowedProfileFields;
  rejectedKeys: string[];
} {
  const rejectedKeys: string[] = [];
  for (const key of Object.keys(raw)) {
    if (key !== 'fullName' && key !== 'phone' && key !== 'country') {
      if (
        DISALLOWED_CREDENTIAL_KEYS.includes(key) ||
        key.toLowerCase().includes('password') ||
        key.toLowerCase().includes('role')
      ) {
        rejectedKeys.push(key);
      }
    }
  }

  const fullName = typeof raw.fullName === 'string' ? raw.fullName.trim().slice(0, 100) : '';
  const phone = typeof raw.phone === 'string' ? raw.phone.trim().slice(0, 32) : '';
  const country = typeof raw.country === 'string' ? raw.country.trim().slice(0, 64) : '';

  return {
    profile: { fullName, phone, country },
    rejectedKeys,
  };
}

export function validateProfileFields(profile: AllowedProfileFields): ValidationResult {
  if (!profile.fullName || profile.fullName.length < 2) {
    return { valid: false, error: 'Full name must be at least 2 characters.' };
  }
  if (profile.phone && !/^[+\d\s()-]{7,24}$/.test(profile.phone)) {
    return { valid: false, error: 'Enter a valid phone number or leave it blank.' };
  }
  return { valid: true };
}

export type FinancialAction =
  | 'contribute'
  | 'purchase_plan'
  | 'credit_daily_earnings'
  | 'claim_referral'
  | 'request_withdrawal'
  | 'enter_raffle'
  | 'complete_paid_task';

export function checkFinancialActionAllowed(_action: FinancialAction): {
  allowed: false;
  code: 'COMPLIANCE_GATE_LOCKED';
  reason: string;
} {
  return {
    allowed: false,
    code: 'COMPLIANCE_GATE_LOCKED',
    reason:
      'Financial actions remain disabled pending verifiable jurisdiction, approved product terms, and custodian/provider authorization.',
  };
}

/**
 * Guarantees no timer, quiz, login, or payment event can automatically credit daily earnings.
 */
export function calculateAutomaticDailyEarnings(_context: {
  contributionNgn: number;
  verifiedCustodianFeed: null;
}): {
  creditNgn: 0;
  status: 'unavailable_no_automatic_credit';
  reason: string;
} {
  return {
    creditNgn: 0,
    status: 'unavailable_no_automatic_credit',
    reason:
      'No fixed or automatic daily earnings exist. Performance requires verified custodian data and an approved calculation.',
  };
}

export function canAccessAdmin(session: {
  authenticated: boolean;
  serverVerifiedRole?: string | null;
}): { allowed: boolean; reason: string } {
  if (!session.authenticated) {
    return {
      allowed: false,
      reason: 'Sign in required. Admin access requires a server-verified admin role assignment.',
    };
  }
  if (session.serverVerifiedRole !== 'owner_verified') {
    return {
      allowed: false,
      reason:
        'Access denied. Admin privileges cannot be granted from the browser or user-editable profile fields.',
    };
  }
  return { allowed: true, reason: 'Verified server role.' };
}

export function getNigeriaTimeInfo(now: Date = new Date()): {
  dateKey: string;
  formattedTime: string;
  dayName: string;
  isReferenceWithdrawalDay: boolean;
  windowKey: string;
  nextRefreshLabel: string;
} {
  const formatter = new Intl.DateTimeFormat('en-NG', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const parts = formatter.formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value || '2026';
  const month = parts.find((p) => p.type === 'month')?.value || '01';
  const day = parts.find((p) => p.type === 'day')?.value || '01';
  const dayName = parts.find((p) => p.type === 'weekday')?.value || 'Unknown';
  const hour = parts.find((p) => p.type === 'hour')?.value || '00';
  const minute = parts.find((p) => p.type === 'minute')?.value || '00';
  const dayPeriod = parts.find((p) => p.type === 'dayPeriod')?.value || '';
  const isReferenceWithdrawalDay =
    dayName === 'Tuesday' || dayName === 'Thursday' || dayName === 'Friday';
  const dateKey = `${year}-${month}-${day}`;
  return {
    dateKey,
    formattedTime: `${hour}:${minute} ${dayPeriod} WAT`.trim(),
    dayName,
    isReferenceWithdrawalDay,
    windowKey: `${dateKey}-${dayName.toLowerCase()}`,
    nextRefreshLabel: 'Daily schedule resets at 12:00 AM WAT',
  };
}

/**
 * Validates a Paystack-style server verification payload against trusted server-side plan data.
 * Rejects redirects, non-success statuses, currency/amount mismatches, and replayed references.
 */
export function verifyPaymentPayload(input: {
  source: 'server_verify' | 'browser_redirect';
  reference: string;
  status: string;
  currency: string;
  amountKobo: number;
  expectedPlanAmountNgn: number;
  processedReferences: ReadonlySet<string>;
}): { valid: boolean; reason: string; idempotentDuplicate?: boolean } {
  if (input.source !== 'server_verify') {
    return { valid: false, reason: 'Browser redirects are never accepted as proof of payment.' };
  }
  if (!input.reference || input.reference.trim().length < 6) {
    return { valid: false, reason: 'Missing or invalid transaction reference.' };
  }
  if (input.processedReferences.has(input.reference)) {
    return {
      valid: false,
      idempotentDuplicate: true,
      reason: 'Transaction reference has already been processed (idempotent ignore).',
    };
  }
  if (input.status !== 'success') {
    return { valid: false, reason: 'Payment status is not success.' };
  }
  if (input.currency !== 'NGN') {
    return { valid: false, reason: 'Unexpected currency; expected NGN.' };
  }
  const expectedKobo = Math.round(input.expectedPlanAmountNgn * 100);
  if (input.amountKobo !== expectedKobo) {
    return { valid: false, reason: 'Paid amount does not match trusted server-side plan amount.' };
  }
  return { valid: true, reason: 'Server-verified match (live charging still disabled pending approval).' };
}

/**
 * Enforces 5 daily task slots per WAT date, prevents duplicate slot completion, and NEVER credits cash.
 */
export function evaluateTaskSlotAttempt(input: {
  slotId: number;
  completedSlotsToday: number[];
  maxSlotsPerDay?: number;
}): { allowed: boolean; cashCreditNgn: 0; reason: string } {
  const max = input.maxSlotsPerDay ?? 5;
  if (input.slotId < 1 || input.slotId > max) {
    return { allowed: false, cashCreditNgn: 0, reason: 'Invalid task slot ID.' };
  }
  if (input.completedSlotsToday.includes(input.slotId)) {
    return { allowed: false, cashCreditNgn: 0, reason: 'This task slot is already completed today.' };
  }
  if (input.completedSlotsToday.length >= max) {
    return { allowed: false, cashCreditNgn: 0, reason: 'Daily limit of 5 task slots reached for today (WAT).' };
  }
  return {
    allowed: true,
    cashCreditNgn: 0,
    reason: 'Daily briefing recorded for your account.',
  };
}

/**
 * Evaluates referral eligibility while blocking self-referrals, duplicates, and unverified payments.
 */
export function evaluateReferralEligibility(input: {
  referrerUserId: string;
  referredUserId: string;
  duplicateDeviceOrAccount: boolean;
  firstVerifiedPaystackPayment: boolean;
  alreadyCreditedReferralIds: ReadonlySet<string>;
  referralId: string;
}): { eligible: boolean; payoutEnabled: false; reason: string } {
  if (!input.referrerUserId || !input.referredUserId) {
    return { eligible: false, payoutEnabled: false, reason: 'Missing referrer or referred account ID.' };
  }
  if (input.referrerUserId === input.referredUserId) {
    return { eligible: false, payoutEnabled: false, reason: 'Self-referrals are not eligible.' };
  }
  if (input.duplicateDeviceOrAccount) {
    return { eligible: false, payoutEnabled: false, reason: 'Duplicate accounts are excluded.' };
  }
  if (input.alreadyCreditedReferralIds.has(input.referralId)) {
    return { eligible: false, payoutEnabled: false, reason: 'Referral credit already processed (replay prevented).' };
  }
  if (!input.firstVerifiedPaystackPayment) {
    return {
      eligible: false,
      payoutEnabled: false,
      reason: 'Awaiting a verified first payment (live payments remain disabled).',
    };
  }
  return {
    eligible: true,
    payoutEnabled: false,
    reason: 'Rule criteria met in test simulation only; live referral payouts remain disabled pending approval.',
  };
}

/**
 * Validates withdrawal request strictly against Tuesday/Friday WAT windows, 1-per-window,
 * ₦2,000 cap, and settled available ledger balance (never projected/unverified money).
 */
export function validateWithdrawalRequest(input: {
  amountNgn: number;
  settledAvailableBalanceNgn: number;
  unverifiedOrProjectedBalanceNgn: number;
  isReferenceWithdrawalDay: boolean;
  alreadyRequestedThisWindow: boolean;
  maxWithdrawalNgn?: number;
}): { allowed: boolean; reason: string } {
  const max = input.maxWithdrawalNgn ?? 2000;
  if (!Number.isFinite(input.amountNgn) || input.amountNgn <= 0) {
    return { allowed: false, reason: 'Enter a withdrawal amount greater than ₦0.' };
  }
  if (!input.isReferenceWithdrawalDay) {
    return {
      allowed: false,
      reason: 'Withdrawal requests are only open on Tuesday, Thursday, and Friday (Nigeria time).',
    };
  }
  if (input.alreadyRequestedThisWindow) {
    return {
      allowed: false,
      reason: 'Only one withdrawal request is allowed per Tuesday, Thursday, or Friday window.',
    };
  }
  if (input.amountNgn > max) {
    return {
      allowed: false,
      reason: `Requested amount exceeds the ${formatNgn(max)} per-window maximum.`,
    };
  }
  // Explicitly ignore unverifiedOrProjectedBalanceNgn.
  if (input.amountNgn > input.settledAvailableBalanceNgn) {
    return {
      allowed: false,
      reason: `Insufficient settled cash balance (${formatNgn(input.settledAvailableBalanceNgn)}). Projected or unverified amounts cannot be withdrawn.`,
    };
  }
  return {
    allowed: true,
    reason: 'Eligible to submit a withdrawal application for this window.',
  };
}

export const WITHDRAWAL_DAYS_LABEL = 'Tuesday, Thursday, and Friday';

export const PLAN_DAILY_TASK_REWARD_NGN: Readonly<Record<'basic' | 'plus' | 'premium' | 'growth' | 'elite', number>> = {
  basic: 250,
  plus: 500,
  premium: 1000,
  growth: 2500,
  elite: 5000,
};

/**
 * Strictly gates spinning wheel access:
 * - Users without a paid/active investment line cannot access or spin the wheel at all.
 * - Users with an active line can spin strictly while spinsRemaining > 0.
 */
export function evaluateWheelAccess(params: {
  hasActivePlan: boolean;
  spinsRemaining: number;
}): { canAccess: boolean; canSpin: boolean; reason: string } {
  if (!params.hasActivePlan) {
    return {
      canAccess: false,
      canSpin: false,
      reason: 'Activate an investment plan to unlock referral prize wheel access.',
    };
  }
  if (params.spinsRemaining <= 0) {
    return {
      canAccess: true,
      canSpin: false,
      reason: 'You have used your free spin. Refer a friend who activates a plan to earn +1 more spin.',
    };
  }
  return {
    canAccess: true,
    canSpin: true,
    reason: `You have ${params.spinsRemaining} free spin${params.spinsRemaining === 1 ? '' : 's'} available.`,
  };
}

/**
 * Validates member withdrawal applications for Tuesday, Thursday, and Friday (WAT) windows.
 * Never requests card PINs, BVNs, OTPs, or banking passwords.
 */
export function validateWithdrawalApplication(input: {
  amountNgn: number;
  availableBalanceNgn: number;
  isWithdrawalDay: boolean;
  alreadyRequestedThisWindow: boolean;
  bankName: string;
  accountNumber: string;
  accountName: string;
  maxWithdrawalNgn?: number;
}): ValidationResult {
  if (!input.isWithdrawalDay) {
    return {
      valid: false,
      error: 'Withdrawal applications are accepted on Tuesday, Thursday, and Friday (Nigeria time).',
    };
  }
  if (input.alreadyRequestedThisWindow) {
    return {
      valid: false,
      error: 'You have already submitted a withdrawal application for today’s window.',
    };
  }
  if (!Number.isFinite(input.amountNgn) || input.amountNgn <= 0) {
    return { valid: false, error: 'Enter a withdrawal amount greater than ₦0.' };
  }
  if (input.maxWithdrawalNgn !== undefined && input.amountNgn > input.maxWithdrawalNgn) {
    return {
      valid: false,
      error: `Amount exceeds the ${formatNgn(input.maxWithdrawalNgn)} window limit.`,
    };
  }
  if (input.amountNgn > input.availableBalanceNgn) {
    return {
      valid: false,
      error: `Amount exceeds your available balance (${formatNgn(input.availableBalanceNgn)}).`,
    };
  }
  if (input.bankName.trim().length < 2) {
    return { valid: false, error: 'Enter your bank name.' };
  }
  if (!/^\d{10}$/.test(input.accountNumber.trim())) {
    return { valid: false, error: 'Enter a valid 10-digit Nigerian bank account number.' };
  }
  if (input.accountName.trim().length < 3) {
    return { valid: false, error: 'Enter the account holder’s full name.' };
  }
  return { valid: true };
}

export const ADMIN_EMAIL = 'samiduvimo@gmail.com';
export const ADMIN_DEFAULT_PLAN_ID = 'premium' as const;

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}

export function generatePreviewReferralCode(userId: string): string {
  const clean = userId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8) || 'MEMBER1';
  return `AURA-${clean}`;
}

const SHORT_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a compact, readable 6-character referral code (e.g. "K4M9R2")
 * deterministically from the member's UID.
 */
export function generateShortReferralCode(userId: string): string {
  const seed = (userId || 'aura-member').trim();
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let code = '';
  let val = h >>> 0;
  for (let i = 0; i < 6; i += 1) {
    val = (Math.imul(val, 1664525) + 1013904223) >>> 0;
    code += SHORT_CODE_ALPHABET[val % SHORT_CODE_ALPHABET.length];
  }
  return code;
}

export function buildShortReferralLink(origin: string, userId: string): string {
  const cleanOrigin = (origin || '').replace(/\/+$/, '');
  const code = generateShortReferralCode(userId);
  return `${cleanOrigin}/r/${code}`;
}

/**
 * Extracts a referral code from a short URL (/r/CODE), query link (?ref=CODE), or raw code input.
 */
export function extractReferralCode(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const pathMatch = trimmed.match(/\/r\/([a-zA-Z0-9_\-]{4,24})/);
  if (pathMatch) return pathMatch[1].toUpperCase();
  const queryMatch = trimmed.match(/[?&]ref=([a-zA-Z0-9_\-]{4,24})/);
  if (queryMatch) return queryMatch[1].toUpperCase();
  const clean = trimmed.replace(/[^a-zA-Z0-9_\-]/g, '').toUpperCase();
  return clean.length >= 4 && clean.length <= 24 ? clean : '';
}

/**
 * Grants 1 free raffle spin to BOTH the referrer and the referred member
 * when the referred member belongs to an active investment line.
 * Rejects self-referrals, duplicate grants, and members without a plan.
 */
export function evaluateRaffleSpinGrant(input: {
  referrerUserId: string;
  referredUserId: string;
  referredHasInvestmentLine: boolean;
  duplicateReferral?: boolean;
  alreadyGrantedReferralIds?: ReadonlySet<string>;
  referralId: string;
}): {
  granted: boolean;
  referrerSpins: number;
  referredSpins: number;
  reason: string;
} {
  if (!input.referrerUserId || !input.referredUserId) {
    return {
      granted: false,
      referrerSpins: 0,
      referredSpins: 0,
      reason: 'Invite a friend to get started.',
    };
  }
  if (input.referrerUserId === input.referredUserId) {
    return {
      granted: false,
      referrerSpins: 0,
      referredSpins: 0,
      reason: 'You cannot refer your own account.',
    };
  }
  if (input.duplicateReferral) {
    return {
      granted: false,
      referrerSpins: 0,
      referredSpins: 0,
      reason: 'This referral is not eligible for free spins.',
    };
  }
  if (input.alreadyGrantedReferralIds?.has(input.referralId)) {
    return {
      granted: false,
      referrerSpins: 0,
      referredSpins: 0,
      reason: 'Free spins have already been claimed for this referral.',
    };
  }
  if (!input.referredHasInvestmentLine) {
    return {
      granted: false,
      referrerSpins: 0,
      referredSpins: 0,
      reason: 'Your friend needs to belong to an investment line before both of you unlock a free spin.',
    };
  }
  return {
    granted: true,
    referrerSpins: 1,
    referredSpins: 1,
    reason: 'Both you and your friend receive 1 free spin on the prize wheel.',
  };
}

/**
 * Resolves the winning slice index given a clockwise wheel rotation (degrees)
 * where the pointer is fixed at 12 o'clock (0 deg).
 */
export function getRafflePrizeIndex(rotationDeg: number, sliceCount: number): number {
  if (sliceCount <= 0) return 0;
  const sliceAngle = 360 / sliceCount;
  const normalized = ((rotationDeg % 360) + 360) % 360;
  const pointerAngle = (360 - normalized) % 360;
  return Math.floor(pointerAngle / sliceAngle) % sliceCount;
}

export const SOCIAL_TASK_REWARD_NGN: Readonly<
  Record<'like_post' | 'comment_post' | 'create_post', number>
> = {
  like_post: 50,
  comment_post: 100,
  create_post: 150,
};

export function validateSocialTaskSubmission(input: {
  taskType: string;
  platform: string;
  handle: string;
  proofText: string;
  alreadySubmittedToday: boolean;
}): ValidationResult {
  if (
    input.taskType !== 'like_post' &&
    input.taskType !== 'comment_post' &&
    input.taskType !== 'create_post'
  ) {
    return { valid: false, error: 'Select a valid social task.' };
  }
  if (
    input.platform !== 'telegram' &&
    input.platform !== 'whatsapp' &&
    input.platform !== 'other'
  ) {
    return { valid: false, error: 'Choose the social platform you used.' };
  }
  if (input.alreadySubmittedToday) {
    return {
      valid: false,
      error: 'You have already submitted proof for this social task today.',
    };
  }
  const cleanHandle = input.handle.trim();
  if (cleanHandle.length < 2 || cleanHandle.length > 80) {
    return { valid: false, error: 'Enter your username or display name (2–80 characters).' };
  }
  const cleanProof = input.proofText.trim();
  if (cleanProof.length < 3 || cleanProof.length > 300) {
    return {
      valid: false,
      error: 'Add a short note or post link (3–300 characters) so the admin can verify your task.',
    };
  }
  return { valid: true };
}

export function extractSafeHttpsUrl(raw: string): string | null {
  const trimmed = (raw || '').trim();
  if (!/^https:\/\/[^\s]+$/i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

