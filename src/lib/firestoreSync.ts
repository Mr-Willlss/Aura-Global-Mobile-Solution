import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';
import type { AuraPlan } from './auraData';
import type { PayoutAccountDetails } from './authStore';
import type { AllowedProfileFields } from './rules';
import { sanitizeProfileInput } from './rules';
import { db, handleFirestoreError, OperationType } from './firebase';

const VALID_PLAN_IDS = new Set<string>(['', 'basic', 'plus', 'premium', 'growth', 'elite']);

export interface SyncedUserProfile extends AllowedProfileFields, PayoutAccountDetails {
  uid: string;
  selectedPlanId: AuraPlan['id'] | '';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface TaskCompletionRecord {
  id: string;
  ownerId: string;
  watDate: string;
  slotId: number;
  completionType: 'educational_quiz';
  cashCreditNgn: 0;
}

export type WithdrawalQueueStatus = 'pending_review' | 'approved_paid' | 'rejected';

export interface WithdrawalQueueRecord {
  id: string;
  ownerId: string;
  userEmail: string;
  fullName: string;
  amountNgn: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  windowKey: string;
  status: WithdrawalQueueStatus;
  reviewedBy?: string;
  createdAt?: Timestamp | null;
  reviewedAt?: Timestamp | null;
}

function normalizeFullName(rawName: string, fallback = 'Aura Member'): string {
  const cleaned = rawName.trim().slice(0, 100);
  if (cleaned.length >= 2) return cleaned;
  const safeFallback = fallback.trim().slice(0, 100);
  return safeFallback.length >= 2 ? safeFallback : 'Aura Member';
}

function normalizePlanId(planId: AuraPlan['id'] | '' | null | undefined): AuraPlan['id'] | '' {
  const val = planId || '';
  return VALID_PLAN_IDS.has(val) ? (val as AuraPlan['id'] | '') : '';
}

function normalizePayoutFields(raw: Partial<PayoutAccountDetails>): PayoutAccountDetails {
  const acctDigits = String(raw.accountNumber || '').replace(/\D/g, '').slice(0, 10);
  return {
    bankName: String(raw.bankName || '').trim().slice(0, 80),
    bankCode: String(raw.bankCode || '').trim().slice(0, 12),
    accountNumber: acctDigits.length === 10 ? acctDigits : '',
    accountName: String(raw.accountName || '').trim().slice(0, 100),
    payoutVerified: Boolean(raw.payoutVerified) && acctDigits.length === 10,
    referredByCode: String(raw.referredByCode || '')
      .trim()
      .replace(/[^a-zA-Z0-9_\-]/g, '')
      .toUpperCase()
      .slice(0, 24),
  };
}

/**
 * Ensures the signed-in user's private profile document exists in Cloud Firestore.
 * Uses exact blueprint keys and server timestamps so security rules always pass.
 */
export async function ensureUserProfileExists(input: {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  selectedPlanId?: AuraPlan['id'] | null;
}): Promise<void> {
  const path = `users/${input.uid}`;
  const ref = doc(db, 'users', input.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) return;

    const emailPrefix = input.email ? input.email.split('@')[0] : '';
    const fullName = normalizeFullName(input.displayName || emailPrefix || 'Aura Member');
    const selectedPlanId = normalizePlanId(input.selectedPlanId);

    await setDoc(ref, {
      uid: input.uid,
      fullName,
      phone: '',
      country: 'Nigeria',
      selectedPlanId,
      bankName: '',
      bankCode: '',
      accountNumber: '',
      accountName: '',
      payoutVerified: false,
      referredByCode: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Subscribes to the signed-in member's own Firestore profile for real-time cross-device sync.
 */
export function subscribeToUserProfile(
  uid: string,
  onData: (profile: SyncedUserProfile | null) => void,
  onError?: (error: unknown) => void,
): () => void {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      const { profile } = sanitizeProfileInput({
        fullName: data.fullName,
        phone: data.phone,
        country: data.country,
      });
      const payout = normalizePayoutFields({
        bankName: typeof data.bankName === 'string' ? data.bankName : '',
        bankCode: typeof data.bankCode === 'string' ? data.bankCode : '',
        accountNumber: typeof data.accountNumber === 'string' ? data.accountNumber : '',
        accountName: typeof data.accountName === 'string' ? data.accountName : '',
        payoutVerified: Boolean(data.payoutVerified),
        referredByCode: typeof data.referredByCode === 'string' ? data.referredByCode : '',
      });
      onData({
        uid: String(data.uid || uid),
        fullName: profile.fullName,
        phone: profile.phone,
        country: profile.country,
        selectedPlanId: normalizePlanId(data.selectedPlanId),
        ...payout,
        createdAt: (data.createdAt as Timestamp | null) ?? null,
        updatedAt: (data.updatedAt as Timestamp | null) ?? null,
      });
    },
    (error) => {
      if (onError) {
        onError(error);
        return;
      }
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

/**
 * Updates only whitelisted profile fields, payout account details, and/or saved plan preference.
 */
export async function updateUserProfileInFirestore(
  uid: string,
  updates: Partial<{
    fullName: string;
    phone: string;
    country: string;
    selectedPlanId: AuraPlan['id'] | '' | null;
    bankName: string;
    bankCode: string;
    accountNumber: string;
    accountName: string;
    payoutVerified: boolean;
    referredByCode: string;
  }>,
  currentProfile?: SyncedUserProfile | null,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const mergedRaw = {
      fullName: updates.fullName ?? currentProfile?.fullName ?? 'Aura Member',
      phone: updates.phone ?? currentProfile?.phone ?? '',
      country: updates.country ?? currentProfile?.country ?? 'Nigeria',
    };
    const { profile } = sanitizeProfileInput(mergedRaw);
    const fullName = normalizeFullName(profile.fullName);
    const selectedPlanId =
      updates.selectedPlanId !== undefined
        ? normalizePlanId(updates.selectedPlanId)
        : normalizePlanId(currentProfile?.selectedPlanId);

    const payout = normalizePayoutFields({
      bankName: updates.bankName ?? currentProfile?.bankName ?? '',
      bankCode: updates.bankCode ?? currentProfile?.bankCode ?? '',
      accountNumber: updates.accountNumber ?? currentProfile?.accountNumber ?? '',
      accountName: updates.accountName ?? currentProfile?.accountName ?? '',
      payoutVerified: updates.payoutVerified ?? currentProfile?.payoutVerified ?? false,
      referredByCode: updates.referredByCode ?? currentProfile?.referredByCode ?? '',
    });

    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        fullName,
        phone: profile.phone.slice(0, 32),
        country: profile.country.slice(0, 64),
        selectedPlanId,
        ...payout,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }

    await updateDoc(ref, {
      fullName,
      phone: profile.phone.slice(0, 32),
      country: profile.country.slice(0, 64),
      selectedPlanId,
      ...payout,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Subscribes to the user's non-cash educational quiz completions (bounded to 50 recent records)
 * and filters to today's Nigeria-time date client-side to avoid composite index overhead.
 */
export function subscribeToTodayTasks(
  uid: string,
  watDate: string,
  onData: (completedSlots: number[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  const path = `users/${uid}/taskCompletions`;
  const q = query(collection(db, 'users', uid, 'taskCompletions'), where('ownerId', '==', uid), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const slots = new Set<number>();
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (
          data.watDate === watDate &&
          typeof data.slotId === 'number' &&
          data.slotId >= 1 &&
          data.slotId <= 5 &&
          data.cashCreditNgn === 0
        ) {
          slots.add(data.slotId);
        }
      });
      onData(Array.from(slots).sort((a, b) => a - b));
    },
    (error) => {
      if (onError) {
        onError(error);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

/**
 * Persists a single non-cash educational quiz completion with deterministic ID for idempotency.
 */
export async function recordTaskCompletion(
  uid: string,
  watDate: string,
  slotId: number,
  displayName?: string | null,
  email?: string | null,
): Promise<void> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(watDate)) {
    throw new Error('Invalid Nigeria-time date format.');
  }
  if (!Number.isInteger(slotId) || slotId < 1 || slotId > 5) {
    throw new Error('Task slot must be an integer between 1 and 5.');
  }

  const completionId = `${watDate}_slot_${slotId}`;
  const path = `users/${uid}/taskCompletions/${completionId}`;
  const ref = doc(db, 'users', uid, 'taskCompletions', completionId);

  try {
    await ensureUserProfileExists({ uid, displayName, email });
    const existing = await getDoc(ref);
    if (existing.exists()) return;

    await setDoc(ref, {
      ownerId: uid,
      watDate,
      slotId,
      completionType: 'educational_quiz',
      cashCreditNgn: 0,
      completedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface SyncedMemberState {
  ownerId: string;
  activePlanId: AuraPlan['id'] | '';
  paidReference: string;
  availableBalanceNgn: number;
  pendingWithdrawalNgn: number;
  taskEarningsNgn: number;
  wheelEarningsNgn: number;
  spinsRemaining: number;
  qualifiedReferrals: number;
  isReferredOnPlan: boolean;
}

export const EMPTY_MEMBER_STATE: SyncedMemberState = {
  ownerId: '',
  activePlanId: '',
  paidReference: '',
  availableBalanceNgn: 0,
  pendingWithdrawalNgn: 0,
  taskEarningsNgn: 0,
  wheelEarningsNgn: 0,
  spinsRemaining: 0,
  qualifiedReferrals: 0,
  isReferredOnPlan: false,
};

export interface WithdrawalRequestRecord {
  id: string;
  ownerId: string;
  amountNgn: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  windowKey: string;
  status: WithdrawalQueueStatus;
  createdAt?: Timestamp | null;
}

function clampAmount(raw: unknown, max = 5_000_000): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(max, Math.round(num));
}

function clampInt(raw: unknown, max: number): number {
  const num = Math.floor(Number(raw));
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(max, num);
}

/**
 * Subscribes to the signed-in member's synced balance, active plan, and referral spin ledger.
 */
export function subscribeToMemberState(
  uid: string,
  onData: (state: SyncedMemberState, exists: boolean) => void,
  onError?: (error: unknown) => void,
): () => void {
  const path = `users/${uid}/memberState/summary`;
  const ref = doc(db, 'users', uid, 'memberState', 'summary');

  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData({ ...EMPTY_MEMBER_STATE, ownerId: uid }, false);
        return;
      }
      const data = snapshot.data();
      onData(
        {
          ownerId: String(data.ownerId || uid),
          activePlanId: normalizePlanId(data.activePlanId),
          paidReference: String(data.paidReference || '').slice(0, 100),
          availableBalanceNgn: clampAmount(data.availableBalanceNgn),
          pendingWithdrawalNgn: clampAmount(data.pendingWithdrawalNgn),
          taskEarningsNgn: clampAmount(data.taskEarningsNgn),
          wheelEarningsNgn: clampAmount(data.wheelEarningsNgn),
          spinsRemaining: clampInt(data.spinsRemaining, 100),
          qualifiedReferrals: clampInt(data.qualifiedReferrals, 10000),
          isReferredOnPlan: Boolean(data.isReferredOnPlan),
        },
        true,
      );
    },
    (error) => {
      if (onError) {
        onError(error);
        return;
      }
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

/**
 * Writes the member's summary state using strict blueprint field keys and serverTimestamp.
 */
export async function saveMemberState(
  uid: string,
  nextState: SyncedMemberState,
  displayName?: string | null,
  email?: string | null,
): Promise<void> {
  const path = `users/${uid}/memberState/summary`;
  const ref = doc(db, 'users', uid, 'memberState', 'summary');

  try {
    await ensureUserProfileExists({ uid, displayName, email });
    const payload = {
      ownerId: uid,
      activePlanId: normalizePlanId(nextState.activePlanId),
      paidReference: (nextState.paidReference || '').slice(0, 100),
      availableBalanceNgn: clampAmount(nextState.availableBalanceNgn),
      pendingWithdrawalNgn: clampAmount(nextState.pendingWithdrawalNgn),
      taskEarningsNgn: clampAmount(nextState.taskEarningsNgn),
      wheelEarningsNgn: clampAmount(nextState.wheelEarningsNgn),
      spinsRemaining: clampInt(nextState.spinsRemaining, 100),
      qualifiedReferrals: clampInt(nextState.qualifiedReferrals, 10000),
      isReferredOnPlan: Boolean(nextState.isReferredOnPlan),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Subscribes to the signed-in member's withdrawal applications from the shared queue
 * (strictly scoped by ownerId == uid) so members see live admin approval/refund status.
 */
export function subscribeToWithdrawalRequests(
  uid: string,
  onData: (requests: WithdrawalRequestRecord[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  const path = 'withdrawalQueue';
  const q = query(
    collection(db, 'withdrawalQueue'),
    where('ownerId', '==', uid),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: WithdrawalRequestRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const status: WithdrawalQueueStatus =
          data.status === 'approved_paid' || data.status === 'rejected'
            ? data.status
            : 'pending_review';
        items.push({
          id: docSnap.id,
          ownerId: String(data.ownerId || uid),
          amountNgn: clampAmount(data.amountNgn, 500_000),
          bankName: String(data.bankName || ''),
          accountNumber: String(data.accountNumber || ''),
          accountName: String(data.accountName || ''),
          windowKey: String(data.windowKey || ''),
          status,
          createdAt: (data.createdAt as Timestamp | null) ?? null,
        });
      });
      items.sort((a, b) => (b.windowKey > a.windowKey ? 1 : -1));
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

/**
 * Subscribes to the entire manual payout review queue (verified admin ONLY).
 */
export function subscribeToAdminWithdrawalQueue(
  onData: (requests: WithdrawalQueueRecord[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  const path = 'withdrawalQueue';
  const q = query(collection(db, 'withdrawalQueue'), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: WithdrawalQueueRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const status: WithdrawalQueueStatus =
          data.status === 'approved_paid' || data.status === 'rejected'
            ? data.status
            : 'pending_review';
        items.push({
          id: docSnap.id,
          ownerId: String(data.ownerId || ''),
          userEmail: String(data.userEmail || ''),
          fullName: String(data.fullName || 'Member'),
          amountNgn: clampAmount(data.amountNgn, 500_000),
          bankName: String(data.bankName || ''),
          accountNumber: String(data.accountNumber || ''),
          accountName: String(data.accountName || ''),
          windowKey: String(data.windowKey || ''),
          status,
          reviewedBy: typeof data.reviewedBy === 'string' ? data.reviewedBy : undefined,
          createdAt: (data.createdAt as Timestamp | null) ?? null,
          reviewedAt: (data.reviewedAt as Timestamp | null) ?? null,
        });
      });
      items.sort((a, b) => {
        if (a.status === 'pending_review' && b.status !== 'pending_review') return -1;
        if (b.status === 'pending_review' && a.status !== 'pending_review') return 1;
        return b.windowKey > a.windowKey ? 1 : -1;
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

/**
 * Submits a Tuesday, Thursday, or Friday withdrawal application to both the member's
 * immutable history subcollection and the top-level admin-reviewed withdrawalQueue.
 */
export async function submitWithdrawalRequestToFirestore(
  uid: string,
  input: {
    amountNgn: number;
    bankName: string;
    accountNumber: string;
    accountName: string;
    windowKey: string;
  },
  displayName?: string | null,
  email?: string | null,
): Promise<void> {
  const safeWindowId = `wd_${input.windowKey.replace(/[^a-zA-Z0-9_\-]/g, '_')}`;
  const queueId = `${uid}_${safeWindowId}`.slice(0, 128);
  const userReqPath = `users/${uid}/withdrawalRequests/${safeWindowId}`;
  const userReqRef = doc(db, 'users', uid, 'withdrawalRequests', safeWindowId);
  const queueRef = doc(db, 'withdrawalQueue', queueId);

  try {
    await ensureUserProfileExists({ uid, displayName, email });
    const existing = await getDoc(userReqRef);
    if (existing.exists()) {
      throw new Error('You have already submitted a withdrawal application for this window.');
    }

    const amountNgn = clampAmount(input.amountNgn, 500_000);
    const bankName = input.bankName.trim().slice(0, 80);
    const accountNumber = input.accountNumber.trim().slice(0, 10);
    const accountName = input.accountName.trim().slice(0, 100);
    const windowKey = input.windowKey.slice(0, 32);

    await setDoc(userReqRef, {
      ownerId: uid,
      amountNgn,
      bankName,
      accountNumber,
      accountName,
      windowKey,
      status: 'pending_review',
      createdAt: serverTimestamp(),
    });

    await setDoc(queueRef, {
      ownerId: uid,
      userEmail: (email || '').trim().slice(0, 120),
      fullName: normalizeFullName(displayName || accountName || 'Member'),
      amountNgn,
      bankName,
      accountNumber,
      accountName,
      windowKey,
      status: 'pending_review',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('already submitted')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, userReqPath);
  }
}

/**
 * Verified admin action: marks a manual bank withdrawal as paid (deducts pending)
 * or rejected (refunds pending back to the member's available balance).
 */
export async function adminResolveWithdrawalRequest(input: {
  request: WithdrawalQueueRecord;
  decision: 'approved_paid' | 'rejected';
  adminEmail: string;
}): Promise<void> {
  const { request, decision, adminEmail } = input;
  const queueRef = doc(db, 'withdrawalQueue', request.id);
  const memberRef = doc(db, 'users', request.ownerId, 'memberState', 'summary');

  try {
    await updateDoc(queueRef, {
      status: decision,
      reviewedBy: adminEmail.trim().slice(0, 120),
      reviewedAt: serverTimestamp(),
    });

    const memberSnap = await getDoc(memberRef);
    if (!memberSnap.exists()) return;

    const current = memberSnap.data();
    const pendingNow = clampAmount(current.pendingWithdrawalNgn);
    const availNow = clampAmount(current.availableBalanceNgn);
    const nextPending = Math.max(0, pendingNow - request.amountNgn);
    const nextAvailable =
      decision === 'rejected' ? Math.min(5_000_000, availNow + request.amountNgn) : availNow;

    await updateDoc(memberRef, {
      pendingWithdrawalNgn: nextPending,
      availableBalanceNgn: nextAvailable,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `withdrawalQueue/${request.id}`);
  }
}

/**
 * Appends an immutable reward, wheel prize, referral spin, or plan activation event.
 */
export async function recordRewardEvent(
  uid: string,
  input: {
    kind: 'task_reward' | 'wheel_prize' | 'referral_spin' | 'plan_activation';
    label: string;
    amountNgn: number;
    reference?: string;
    eventId?: string;
  },
  displayName?: string | null,
  email?: string | null,
): Promise<void> {
  const safeId = (input.eventId || `${input.kind}_${Date.now()}_${Math.floor(Math.random() * 10000)}`)
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 120);
  const path = `users/${uid}/rewardEvents/${safeId}`;
  const ref = doc(db, 'users', uid, 'rewardEvents', safeId);

  try {
    await ensureUserProfileExists({ uid, displayName, email });
    await setDoc(ref, {
      ownerId: uid,
      kind: input.kind,
      label: input.label.trim().slice(0, 120),
      amountNgn: clampAmount(input.amountNgn, 500_000),
      reference: (input.reference || '').slice(0, 100),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export type SocialTaskSubmissionStatus = 'pending_review' | 'approved' | 'rejected';

export interface SocialTaskSubmissionRecord {
  id: string;
  ownerId: string;
  userEmail: string;
  fullName: string;
  taskType: 'like_post' | 'comment_post' | 'create_post';
  platform: 'telegram' | 'whatsapp' | 'other';
  handle: string;
  proofText: string;
  watDate: string;
  rewardNgn: number;
  status: SocialTaskSubmissionStatus;
  reviewedBy?: string;
  createdAt?: Timestamp | null;
  reviewedAt?: Timestamp | null;
}

const SOCIAL_TASK_REWARDS: Readonly<Record<'like_post' | 'comment_post' | 'create_post', number>> = {
  like_post: 50,
  comment_post: 100,
  create_post: 150,
};

function parseSocialTaskType(raw: unknown): 'like_post' | 'comment_post' | 'create_post' {
  if (raw === 'comment_post' || raw === 'create_post') return raw;
  return 'like_post';
}

function parseSocialPlatform(raw: unknown): 'telegram' | 'whatsapp' | 'other' {
  if (raw === 'whatsapp' || raw === 'other') return raw;
  return 'telegram';
}

function parseSocialTaskStatus(raw: unknown): SocialTaskSubmissionStatus {
  if (raw === 'approved' || raw === 'rejected') return raw;
  return 'pending_review';
}

/**
 * Subscribes to the signed-in member's own social task submissions (ownerId == uid).
 */
export function subscribeToSocialTaskSubmissions(
  uid: string,
  onData: (items: SocialTaskSubmissionRecord[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  const path = 'socialTaskQueue';
  const q = query(
    collection(db, 'socialTaskQueue'),
    where('ownerId', '==', uid),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SocialTaskSubmissionRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const taskType = parseSocialTaskType(data.taskType);
        items.push({
          id: docSnap.id,
          ownerId: String(data.ownerId || uid),
          userEmail: String(data.userEmail || ''),
          fullName: String(data.fullName || 'Member'),
          taskType,
          platform: parseSocialPlatform(data.platform),
          handle: String(data.handle || ''),
          proofText: String(data.proofText || ''),
          watDate: String(data.watDate || ''),
          rewardNgn: SOCIAL_TASK_REWARDS[taskType],
          status: parseSocialTaskStatus(data.status),
          reviewedBy: typeof data.reviewedBy === 'string' ? data.reviewedBy : undefined,
          createdAt: (data.createdAt as Timestamp | null) ?? null,
          reviewedAt: (data.reviewedAt as Timestamp | null) ?? null,
        });
      });
      items.sort((a, b) => (b.watDate > a.watDate ? 1 : -1));
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

/**
 * Subscribes to all member social task submissions for review (verified admin ONLY).
 */
export function subscribeToAdminSocialTaskQueue(
  onData: (items: SocialTaskSubmissionRecord[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  const path = 'socialTaskQueue';
  const q = query(collection(db, 'socialTaskQueue'), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SocialTaskSubmissionRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const taskType = parseSocialTaskType(data.taskType);
        items.push({
          id: docSnap.id,
          ownerId: String(data.ownerId || ''),
          userEmail: String(data.userEmail || ''),
          fullName: String(data.fullName || 'Member'),
          taskType,
          platform: parseSocialPlatform(data.platform),
          handle: String(data.handle || ''),
          proofText: String(data.proofText || ''),
          watDate: String(data.watDate || ''),
          rewardNgn: SOCIAL_TASK_REWARDS[taskType],
          status: parseSocialTaskStatus(data.status),
          reviewedBy: typeof data.reviewedBy === 'string' ? data.reviewedBy : undefined,
          createdAt: (data.createdAt as Timestamp | null) ?? null,
          reviewedAt: (data.reviewedAt as Timestamp | null) ?? null,
        });
      });
      items.sort((a, b) => {
        if (a.status === 'pending_review' && b.status !== 'pending_review') return -1;
        if (b.status === 'pending_review' && a.status !== 'pending_review') return 1;
        return b.watDate > a.watDate ? 1 : -1;
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

/**
 * Submits proof for one daily social interaction task (1 submission per task per Nigeria-time date).
 * Reward is fixed and never credited until verified by the admin.
 */
export async function submitSocialTaskSubmission(
  uid: string,
  input: {
    taskType: 'like_post' | 'comment_post' | 'create_post';
    platform: 'telegram' | 'whatsapp' | 'other';
    handle: string;
    proofText: string;
    watDate: string;
  },
  displayName?: string | null,
  email?: string | null,
): Promise<void> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.watDate)) {
    throw new Error('Invalid date format.');
  }
  const submissionId = `${uid}_${input.watDate}_${input.taskType}`.slice(0, 128);
  const path = `socialTaskQueue/${submissionId}`;
  const ref = doc(db, 'socialTaskQueue', submissionId);

  try {
    await ensureUserProfileExists({ uid, displayName, email });
    const existing = await getDoc(ref);
    if (existing.exists()) {
      throw new Error('You have already submitted proof for this social task today.');
    }

    const rewardNgn = SOCIAL_TASK_REWARDS[input.taskType];
    await setDoc(ref, {
      ownerId: uid,
      userEmail: (email || '').trim().slice(0, 120),
      fullName: normalizeFullName(displayName || 'Aura Member'),
      taskType: input.taskType,
      platform: input.platform,
      handle: input.handle.trim().slice(0, 80),
      proofText: input.proofText.trim().slice(0, 300),
      watDate: input.watDate,
      rewardNgn,
      status: 'pending_review',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('already submitted')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Verified admin action: approves a social task submission and credits the fixed reward
 * to the member's balance, or rejects it without crediting.
 */
export async function adminResolveSocialTask(input: {
  submission: SocialTaskSubmissionRecord;
  decision: 'approved' | 'rejected';
  adminEmail: string;
}): Promise<void> {
  const { submission, decision, adminEmail } = input;
  const subRef = doc(db, 'socialTaskQueue', submission.id);
  const memberRef = doc(db, 'users', submission.ownerId, 'memberState', 'summary');
  const rewardEventId = `social_${submission.watDate}_${submission.taskType}`
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 120);
  const rewardEventRef = doc(db, 'users', submission.ownerId, 'rewardEvents', rewardEventId);

  try {
    await updateDoc(subRef, {
      status: decision,
      reviewedBy: adminEmail.trim().slice(0, 120),
      reviewedAt: serverTimestamp(),
    });

    if (decision !== 'approved') return;

    const rewardNgn = SOCIAL_TASK_REWARDS[submission.taskType];
    const memberSnap = await getDoc(memberRef);
    if (memberSnap.exists()) {
      const current = memberSnap.data();
      const availNow = clampAmount(current.availableBalanceNgn);
      const taskNow = clampAmount(current.taskEarningsNgn);
      await updateDoc(memberRef, {
        availableBalanceNgn: Math.min(5_000_000, availNow + rewardNgn),
        taskEarningsNgn: Math.min(5_000_000, taskNow + rewardNgn),
        updatedAt: serverTimestamp(),
      });
    }

    const labelMap: Record<'like_post' | 'comment_post' | 'create_post', string> = {
      like_post: 'Social task: liked post',
      comment_post: 'Social task: commented on post',
      create_post: 'Social task: created post',
    };

    await setDoc(rewardEventRef, {
      ownerId: submission.ownerId,
      kind: 'task_reward',
      label: `${labelMap[submission.taskType]} (${submission.platform})`,
      amountNgn: rewardNgn,
      reference: submission.id.slice(0, 100),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `socialTaskQueue/${submission.id}`);
  }
}
