import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { AURA_PLANS } from './lib/auraData';
import type { AuraPlan, RafflePrize, SocialPlatform, SocialTaskType } from './lib/auraData';
import type { MemberSessionUser, PayoutAccountDetails } from './lib/authStore';
import { auth, signOutMember } from './lib/firebase';
import {
  adminResolveSocialTask,
  adminResolveWithdrawalRequest,
  EMPTY_MEMBER_STATE,
  ensureUserProfileExists,
  recordRewardEvent,
  recordTaskCompletion,
  saveMemberState,
  submitSocialTaskSubmission,
  submitWithdrawalRequestToFirestore,
  subscribeToAdminSocialTaskQueue,
  subscribeToAdminWithdrawalQueue,
  subscribeToMemberState,
  subscribeToSocialTaskSubmissions,
  subscribeToTodayTasks,
  subscribeToUserProfile,
  subscribeToWithdrawalRequests,
  updateUserProfileInFirestore,
} from './lib/firestoreSync';
import type {
  SocialTaskSubmissionRecord,
  SyncedMemberState,
  SyncedUserProfile,
  WithdrawalQueueRecord,
  WithdrawalRequestRecord,
} from './lib/firestoreSync';
import {
  ADMIN_DEFAULT_PLAN_ID,
  extractReferralCode,
  formatNgn,
  getNigeriaTimeInfo,
  isAdminEmail,
  normalizeRoute,
  PLAN_DAILY_TASK_REWARD_NGN,
} from './lib/rules';
import type { AppRoute } from './lib/rules';
import { apiUrl, getAppOriginWithBase, readApiJson, stripBasePath, withBasePath } from './lib/runtimeUrls';
import { MAX_DAILY_VIDEOS } from './lib/lessonCurriculum';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { CompleteProfileModal } from './components/CompleteProfileModal';
import { CommunityActivityBar } from './components/CommunityActivityBar';
import {
  EnrollmentReminderModal,
  shouldTriggerEnrollmentModal,
} from './components/EnrollmentReminderModal';
import { PlanShopModal } from './components/PlanShopModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import type { WithdrawalFormPayload } from './components/WithdrawalModal';
import { HomePage } from './pages/HomePage';
import { PlansPage } from './pages/PlansPage';
import {
  AboutPage,
  HowItWorksPage,
  InvestmentRisksPage,
  PromisesPage,
  ReferralRulesPage,
  UnavailablePage,
  WithdrawalPolicyPage,
} from './pages/InfoPages';
import { TasksPage } from './pages/TasksPage';
import { HelpCentrePage } from './pages/HelpCentrePage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { AdminPage, DashboardPage, ProfilePage } from './pages/MemberPages';

function getStoredReferralCode(): string {
  try {
    return window.localStorage.getItem('aura_referred_by') || '';
  } catch {
    return '';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(typeof window !== 'undefined' ? stripBasePath(window.location.pathname) : '/'),
  );
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [syncedProfile, setSyncedProfile] = useState<SyncedUserProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [memberState, setMemberState] = useState<SyncedMemberState>(EMPTY_MEMBER_STATE);
  const [memberStateLoaded, setMemberStateLoaded] = useState(false);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequestRecord[]>([]);
  const [adminWithdrawalQueue, setAdminWithdrawalQueue] = useState<WithdrawalQueueRecord[]>([]);
  const [socialSubmissions, setSocialSubmissions] = useState<SocialTaskSubmissionRecord[]>([]);
  const [adminSocialQueue, setAdminSocialQueue] = useState<SocialTaskSubmissionRecord[]>([]);
  const [syncStatus, setSyncStatus] = useState<'syncing' | 'synced' | 'offline'>('synced');
  const [selectedPlanId, setSelectedPlanId] = useState<AuraPlan['id'] | null>(null);
  const [shopPlan, setShopPlan] = useState<AuraPlan | null>(null);
  const [completedTaskSlots, setCompletedTaskSlots] = useState<number[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('signup');
  const [completeProfileOpen, setCompleteProfileOpen] = useState(false);
  const [enrollmentModalOpen, setEnrollmentModalOpen] = useState(false);
  const [featuredPlanIdx, setFeaturedPlanIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const pendingPlanRef = useRef<AuraPlan['id'] | null>(null);
  const pageNavCountRef = useRef(0);
  const verifiedRefHandledRef = useRef<string | null>(null);
  const adminInitDoneRef = useRef<string | null>(null);
  const profilePromptHandledUidRef = useRef<string | null>(null);
  const completedCreditGuardRef = useRef<Set<string>>(new Set());

  const wat = getNigeriaTimeInfo();
  const watDate = wat.dateKey;

  const isAdmin = Boolean(
    firebaseUser && isAdminEmail(firebaseUser.email) && firebaseUser.emailVerified,
  );

  // Capture shortened referral links (/r/CODE) or ?ref=CODE on initial landing.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const path = stripBasePath(window.location.pathname);
    const search = window.location.search;
    const matchPath = path.match(/^\/r\/([a-zA-Z0-9_\-]{4,24})\/?$/);
    const params = new URLSearchParams(search);
    const rawCode = matchPath?.[1] || params.get('ref') || '';
    if (!rawCode) return;

    const cleanCode = extractReferralCode(rawCode);
    if (cleanCode) {
      try {
        window.localStorage.setItem('aura_referred_by', cleanCode);
      } catch {
        // Ignore storage errors silently
      }
      setToast(`Referral code ${cleanCode} saved for your account.`);
    }
    if (matchPath) {
      window.history.replaceState({}, '', withBasePath('/'));
      setRoute('/');
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(stripBasePath(window.location.pathname)));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setFirebaseUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSyncedProfile(null);
        setProfileLoaded(false);
        setMemberState(EMPTY_MEMBER_STATE);
        setMemberStateLoaded(false);
        setWithdrawalRequests([]);
        setAdminWithdrawalQueue([]);
        setSocialSubmissions([]);
        setAdminSocialQueue([]);
        setCompletedTaskSlots([]);
        setCompleteProfileOpen(false);
        setSyncStatus('synced');
        profilePromptHandledUidRef.current = null;
        adminInitDoneRef.current = null;
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser?.uid) return;

    const uid = firebaseUser.uid;
    setSyncStatus('syncing');
    setProfileLoaded(false);
    setMemberStateLoaded(false);

    void ensureUserProfileExists({
      uid,
      displayName: firebaseUser.displayName,
      email: firebaseUser.email,
      selectedPlanId: pendingPlanRef.current,
    })
      .then(() => {
        pendingPlanRef.current = null;
      })
      .catch(() => {
        setSyncStatus('offline');
      });

    const unsubProfile = subscribeToUserProfile(
      uid,
      (profile) => {
        setSyncedProfile(profile);
        setProfileLoaded(true);
        if (profile?.selectedPlanId) {
          setSelectedPlanId(profile.selectedPlanId);
        }
        setSyncStatus('synced');
      },
      () => {
        setProfileLoaded(true);
        setSyncStatus('offline');
      },
    );

    const unsubState = subscribeToMemberState(
      uid,
      (state) => {
        setMemberState(state);
        setMemberStateLoaded(true);
      },
      () => {
        setMemberStateLoaded(true);
        setSyncStatus('offline');
      },
    );

    const unsubWithdrawals = subscribeToWithdrawalRequests(
      uid,
      (list) => {
        setWithdrawalRequests(list);
      },
      () => {
        setSyncStatus('offline');
      },
    );

    const unsubTasks = subscribeToTodayTasks(
      uid,
      watDate,
      (slots) => {
        setCompletedTaskSlots(slots);
      },
      () => {
        setSyncStatus('offline');
      },
    );

    const unsubSocial = subscribeToSocialTaskSubmissions(
      uid,
      (list) => {
        setSocialSubmissions(list);
      },
      () => {
        setSyncStatus('offline');
      },
    );

    return () => {
      unsubProfile();
      unsubState();
      unsubWithdrawals();
      unsubTasks();
      unsubSocial();
    };
  }, [authReady, firebaseUser?.uid, firebaseUser?.displayName, firebaseUser?.email, watDate]);

  // Subscribe verified admin (samiduvimo@gmail.com) to the shared manual withdrawal & social task queues.
  useEffect(() => {
    if (!authReady || !firebaseUser?.uid || !isAdmin) {
      setAdminWithdrawalQueue([]);
      setAdminSocialQueue([]);
      return;
    }
    const unsubWithdrawals = subscribeToAdminWithdrawalQueue(
      (list) => {
        setAdminWithdrawalQueue(list);
      },
      () => {
        setToast('Could not load withdrawal requests right now.');
      },
    );
    const unsubSocial = subscribeToAdminSocialTaskQueue(
      (list) => {
        setAdminSocialQueue(list);
      },
      () => {
        setToast('Could not load social task submissions right now.');
      },
    );
    return () => {
      unsubWithdrawals();
      unsubSocial();
    };
  }, [authReady, firebaseUser?.uid, isAdmin]);

  // Auto-place the verified admin account (samiduvimo@gmail.com) into the Premium investment line
  // with the exact same earning system on first sign-in without overwriting earned balances.
  useEffect(() => {
    if (!firebaseUser?.uid || !isAdmin || !memberStateLoaded || !profileLoaded) return;
    if (adminInitDoneRef.current === firebaseUser.uid) return;
    if (memberState.activePlanId) {
      adminInitDoneRef.current = firebaseUser.uid;
      return;
    }

    adminInitDoneRef.current = firebaseUser.uid;
    const nextState: SyncedMemberState = {
      ...memberState,
      ownerId: firebaseUser.uid,
      activePlanId: ADMIN_DEFAULT_PLAN_ID,
      paidReference: 'admin_premium_line',
      spinsRemaining: Math.max(memberState.spinsRemaining, 1),
    };
    setMemberState(nextState);
    setSelectedPlanId(ADMIN_DEFAULT_PLAN_ID);

    void saveMemberState(
      firebaseUser.uid,
      nextState,
      firebaseUser.displayName,
      firebaseUser.email,
    )
      .then(() =>
        updateUserProfileInFirestore(
          firebaseUser.uid,
          { selectedPlanId: ADMIN_DEFAULT_PLAN_ID },
          syncedProfile,
        ),
      )
      .then(() =>
        recordRewardEvent(
          firebaseUser.uid,
          {
            kind: 'plan_activation',
            label: 'Premium investment line activated (admin)',
            amountNgn: 20000,
            reference: 'admin_premium_line',
            eventId: `plan_admin_${firebaseUser.uid}`,
          },
          firebaseUser.displayName,
          firebaseUser.email,
        ),
      )
      .then(() => {
        setToast('Admin console ready — your account is active on the Premium line.');
      })
      .catch(() => {
        adminInitDoneRef.current = null;
      });
  }, [firebaseUser, isAdmin, memberStateLoaded, profileLoaded, memberState, syncedProfile]);

  // Immediately prompt signed-in members to complete their payout profile if bank details aren't saved yet.
  useEffect(() => {
    if (!firebaseUser?.uid || !profileLoaded) return;
    if (profilePromptHandledUidRef.current === firebaseUser.uid) return;
    const hasSavedBank = Boolean(
      syncedProfile?.accountNumber && syncedProfile?.bankName && syncedProfile?.accountName,
    );
    profilePromptHandledUidRef.current = firebaseUser.uid;
    if (!hasSavedBank) {
      setCompleteProfileOpen(true);
    }
  }, [firebaseUser?.uid, profileLoaded, syncedProfile]);

  // Verify Paystack return reference server-side if redirected back from checkout.
  useEffect(() => {
    if (!firebaseUser?.uid || !firebaseUser.email || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paystackRef = params.get('paystack_ref') || params.get('reference');
    if (!paystackRef || verifiedRefHandledRef.current === paystackRef) return;
    verifiedRefHandledRef.current = paystackRef;

    const verifyQuery = new URLSearchParams({
      userId: firebaseUser.uid,
      email: firebaseUser.email,
    });

    void fetch(
      apiUrl(`/api/paystack/verify/${encodeURIComponent(paystackRef)}?${verifyQuery.toString()}`),
    )
      .then(async (res) => {
        const parsed = await readApiJson<{
          verified?: boolean;
          reference?: string;
          planId?: AuraPlan['id'];
          amountNgn?: number;
          error?: string;
        }>(res);
        const data = parsed.data;
        if (
          !res.ok ||
          !data?.verified ||
          !data.planId ||
          (data.reference && data.reference !== paystackRef)
        ) {
          setToast(
            data?.error ||
              parsed.error ||
              'We could not verify your payment reference yet.',
          );
          return;
        }
        const plan = AURA_PLANS.find((p) => p.id === data.planId);
        const referredFlag = Boolean(
          getStoredReferralCode() || syncedProfile?.referredByCode,
        );
        const nextState: SyncedMemberState = {
          ...memberState,
          ownerId: firebaseUser.uid,
          activePlanId: data.planId,
          paidReference: paystackRef,
          spinsRemaining:
            memberState.activePlanId === data.planId
              ? memberState.spinsRemaining
              : Math.max(memberState.spinsRemaining, referredFlag ? 1 : 0),
          isReferredOnPlan: memberState.isReferredOnPlan || referredFlag,
        };
        await saveMemberState(
          firebaseUser.uid,
          nextState,
          firebaseUser.displayName,
          firebaseUser.email,
        );
        await updateUserProfileInFirestore(
          firebaseUser.uid,
          { selectedPlanId: data.planId },
          syncedProfile,
        );
        await recordRewardEvent(
          firebaseUser.uid,
          {
            kind: 'plan_activation',
            label: `${plan?.name || data.planId} plan activated`,
            amountNgn: data.amountNgn || plan?.referenceContributionNgn || 0,
            reference: paystackRef,
            eventId: `plan_${paystackRef}`,
          },
          firebaseUser.displayName,
          firebaseUser.email,
        );
        setToast(`${plan?.name || 'Plan'} activated on your account!`);
        window.history.replaceState({}, '', window.location.pathname);
      })
      .catch(() => {
        setToast('Unable to verify checkout right now.');
      });
  }, [firebaseUser, memberState, syncedProfile]);

  const memberUser: MemberSessionUser | null = firebaseUser
    ? {
        id: firebaseUser.uid,
        email: firebaseUser.email || 'Member',
        emailConfirmed: Boolean(firebaseUser.emailVerified),
        isAdmin,
        serverVerifiedRole: isAdmin ? 'owner_verified' : null,
        profile: {
          fullName: syncedProfile?.fullName || firebaseUser.displayName || 'Member',
          phone: syncedProfile?.phone || '',
          country: syncedProfile?.country || 'Nigeria',
        },
        payoutAccount: {
          bankName: syncedProfile?.bankName || '',
          bankCode: syncedProfile?.bankCode || '',
          accountNumber: syncedProfile?.accountNumber || '',
          accountName: syncedProfile?.accountName || '',
          payoutVerified: Boolean(syncedProfile?.payoutVerified),
          referredByCode: syncedProfile?.referredByCode || '',
        },
        selectedPlanId: syncedProfile?.selectedPlanId || selectedPlanId || null,
        authMode: 'firebase_google',
        syncStatus,
        createdAt: firebaseUser.metadata?.creationTime || new Date().toISOString(),
      }
    : null;

  const activePaidPlanId: AuraPlan['id'] | null = memberState.activePlanId || null;
  const activePlanId = activePaidPlanId ?? memberUser?.selectedPlanId ?? selectedPlanId;

  useEffect(() => {
    if (activePlanId) {
      setEnrollmentModalOpen(false);
      pageNavCountRef.current = 0;
    }
  }, [activePlanId]);

  const navigate = useCallback(
    (nextRoute: AppRoute) => {
      const isRouteChange = nextRoute !== route;
      const targetPath = withBasePath(nextRoute);
      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (isRouteChange && !activePlanId) {
        pageNavCountRef.current += 1;
        if (
          shouldTriggerEnrollmentModal({
            hasSelectedPlan: Boolean(activePlanId),
            pageNavCount: pageNavCountRef.current,
            isAuthModalOpen: authModalOpen,
          })
        ) {
          setFeaturedPlanIdx((prev) => (prev + 1) % AURA_PLANS.length);
          setEnrollmentModalOpen(true);
        }
      }
    },
    [route, activePlanId, authModalOpen],
  );

  const openAuth = useCallback((mode: 'login' | 'signup') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const handleSignedIn = useCallback(() => {
    setToast('Welcome to Aura! Your account is ready.');
    navigate('/dashboard');
  }, [navigate]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutMember();
      setSelectedPlanId(null);
      setMemberState(EMPTY_MEMBER_STATE);
      setWithdrawalRequests([]);
      setAdminWithdrawalQueue([]);
      setSocialSubmissions([]);
      setAdminSocialQueue([]);
      setCompletedTaskSlots([]);
      setCompleteProfileOpen(false);
      setToast('You have signed out.');
      navigate('/');
    } catch {
      setToast('Unable to sign out right now. Please try again.');
    }
  }, [navigate]);

  const handleSavePlanPreference = useCallback(
    async (plan: AuraPlan) => {
      setSelectedPlanId(plan.id);
      if (firebaseUser?.uid) {
        await updateUserProfileInFirestore(
          firebaseUser.uid,
          { selectedPlanId: plan.id },
          syncedProfile,
        );
        setToast(`${plan.name} saved to your dashboard.`);
      } else {
        pendingPlanRef.current = plan.id;
        setToast(`${plan.name} selected. Sign in to save it to your account.`);
      }
    },
    [firebaseUser?.uid, syncedProfile],
  );

  const handleOpenPlanShop = useCallback((plan: AuraPlan) => {
    setShopPlan(plan);
  }, []);

  const handleBuyPlan = useCallback(
    async (plan: AuraPlan): Promise<{ ok: boolean; message?: string }> => {
      if (!firebaseUser?.uid || !firebaseUser.email) {
        return { ok: false, message: 'Please sign in before purchasing a plan.' };
      }

      const returnOrigin = getAppOriginWithBase();
      const response = await fetch(apiUrl('/api/paystack/initialize'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan.id,
          email: firebaseUser.email,
          userId: firebaseUser.uid,
          returnUrl: returnOrigin ? `${returnOrigin}/plans` : undefined,
        }),
      });

      const parsed = await readApiJson<{
        authorizationUrl?: string;
        error?: string;
      }>(response);
      const data = parsed.data;

      if (!response.ok || !data?.authorizationUrl) {
        return {
          ok: false,
          message:
            data?.error ||
            parsed.error ||
            'Online checkout is not ready yet. Please try again once payments are configured.',
        };
      }

      window.location.assign(data.authorizationUrl);
      return { ok: true };
    },
    [firebaseUser],
  );

  const handleCompleteTaskSlot = useCallback(
    async (slotId: number) => {
      if (firebaseUser?.uid) {
        const guardKey = `${firebaseUser.uid}:${watDate}:slot_${slotId}`;
        if (completedTaskSlots.includes(slotId) || completedCreditGuardRef.current.has(guardKey)) {
          setToast('This video task is already completed today.');
          return;
        }
        completedCreditGuardRef.current.add(guardKey);

        try {
          await recordTaskCompletion(
            firebaseUser.uid,
            watDate,
            slotId,
            firebaseUser.displayName,
            firebaseUser.email,
          );
          if (memberState.activePlanId) {
            const perVideoRewardNgn = Math.max(
              50,
              Math.round(PLAN_DAILY_TASK_REWARD_NGN[memberState.activePlanId] / MAX_DAILY_VIDEOS),
            );
            const nextState: SyncedMemberState = {
              ...memberState,
              ownerId: firebaseUser.uid,
              availableBalanceNgn: memberState.availableBalanceNgn + perVideoRewardNgn,
              taskEarningsNgn: memberState.taskEarningsNgn + perVideoRewardNgn,
            };
            await saveMemberState(
              firebaseUser.uid,
              nextState,
              firebaseUser.displayName,
              firebaseUser.email,
            );
            await recordRewardEvent(
              firebaseUser.uid,
              {
                kind: 'task_reward',
                label: `Daily video task ${slotId} reward (${memberState.activePlanId})`,
                amountNgn: perVideoRewardNgn,
                eventId: `task_${watDate}_slot_${slotId}`,
              },
              firebaseUser.displayName,
              firebaseUser.email,
            );
            setToast(`Video task ${slotId} complete! ${formatNgn(perVideoRewardNgn)} added to your balance.`);
          } else {
            setToast('Progress saved!');
          }
        } catch {
          completedCreditGuardRef.current.delete(guardKey);
          setToast('Could not save your progress right now. Please try again.');
        }
        return;
      }

      setCompletedTaskSlots((prev) => (prev.includes(slotId) ? prev : [...prev, slotId]));
      setToast('Quiz completed!');
    },
    [firebaseUser, memberState, watDate, completedTaskSlots],
  );

  const handlePrizeWon = useCallback(
    async (prize: RafflePrize) => {
      if (!firebaseUser?.uid) return;
      const nextState: SyncedMemberState = {
        ...memberState,
        ownerId: firebaseUser.uid,
        spinsRemaining: Math.max(0, memberState.spinsRemaining - 1),
        availableBalanceNgn: memberState.availableBalanceNgn + prize.cashValueNgn,
        wheelEarningsNgn: memberState.wheelEarningsNgn + prize.cashValueNgn,
      };
      setMemberState(nextState);
      try {
        await saveMemberState(
          firebaseUser.uid,
          nextState,
          firebaseUser.displayName,
          firebaseUser.email,
        );
        await recordRewardEvent(
          firebaseUser.uid,
          {
            kind: 'wheel_prize',
            label: `${prize.label} (${prize.kind === 'item' ? 'cash equivalent' : 'cash'})`,
            amountNgn: prize.cashValueNgn,
            reference: prize.id,
          },
          firebaseUser.displayName,
          firebaseUser.email,
        );
        setToast(`${formatNgn(prize.cashValueNgn)} added to your available balance!`);
      } catch {
        setToast('Prize won, but could not sync right now. Please refresh.');
      }
    },
    [firebaseUser, memberState],
  );

  const handleSubmitWithdrawal = useCallback(
    async (payload: WithdrawalFormPayload) => {
      if (!firebaseUser?.uid) {
        throw new Error('Please sign in to submit a withdrawal application.');
      }
      await submitWithdrawalRequestToFirestore(
        firebaseUser.uid,
        {
          ...payload,
          windowKey: wat.windowKey,
        },
        syncedProfile?.fullName || firebaseUser.displayName,
        firebaseUser.email,
      );
      const nextState: SyncedMemberState = {
        ...memberState,
        ownerId: firebaseUser.uid,
        availableBalanceNgn: Math.max(0, memberState.availableBalanceNgn - payload.amountNgn),
        pendingWithdrawalNgn: memberState.pendingWithdrawalNgn + payload.amountNgn,
      };
      setMemberState(nextState);
      await saveMemberState(
        firebaseUser.uid,
        nextState,
        firebaseUser.displayName,
        firebaseUser.email,
      );
      setToast(`Withdrawal application for ${formatNgn(payload.amountNgn)} submitted.`);
    },
    [firebaseUser, memberState, syncedProfile?.fullName, wat.windowKey],
  );

  const handleApproveWithdrawal = useCallback(
    async (req: WithdrawalQueueRecord) => {
      if (!isAdmin || !firebaseUser?.email) return;
      try {
        await adminResolveWithdrawalRequest({
          request: req,
          decision: 'approved_paid',
          adminEmail: firebaseUser.email,
        });
        setToast(`Marked ${formatNgn(req.amountNgn)} for ${req.fullName} as paid.`);
      } catch {
        setToast('Could not update this withdrawal right now. Please try again.');
      }
    },
    [isAdmin, firebaseUser?.email],
  );

  const handleRejectWithdrawal = useCallback(
    async (req: WithdrawalQueueRecord) => {
      if (!isAdmin || !firebaseUser?.email) return;
      try {
        await adminResolveWithdrawalRequest({
          request: req,
          decision: 'rejected',
          adminEmail: firebaseUser.email,
        });
        setToast(`Rejected & refunded ${formatNgn(req.amountNgn)} to ${req.fullName}.`);
      } catch {
        setToast('Could not reject this withdrawal right now. Please try again.');
      }
    },
    [isAdmin, firebaseUser?.email],
  );

  const handleSubmitSocialTask = useCallback(
    async (payload: {
      taskType: SocialTaskType;
      platform: SocialPlatform;
      handle: string;
      proofText: string;
    }) => {
      if (!firebaseUser?.uid) {
        throw new Error('Please sign in to submit social task proof.');
      }
      await submitSocialTaskSubmission(
        firebaseUser.uid,
        {
          ...payload,
          watDate,
        },
        syncedProfile?.fullName || firebaseUser.displayName,
        firebaseUser.email,
      );
      setToast('Proof submitted! Your reward will be added once verified by the admin.');
    },
    [firebaseUser, syncedProfile?.fullName, watDate],
  );

  const handleApproveSocialTask = useCallback(
    async (sub: SocialTaskSubmissionRecord) => {
      if (!isAdmin || !firebaseUser?.email) return;
      try {
        await adminResolveSocialTask({
          submission: sub,
          decision: 'approved',
          adminEmail: firebaseUser.email,
        });
        setToast(`Approved and credited ${formatNgn(sub.rewardNgn)} to ${sub.fullName}.`);
      } catch {
        setToast('Could not approve this social task right now. Please try again.');
      }
    },
    [isAdmin, firebaseUser?.email],
  );

  const handleRejectSocialTask = useCallback(
    async (sub: SocialTaskSubmissionRecord) => {
      if (!isAdmin || !firebaseUser?.email) return;
      try {
        await adminResolveSocialTask({
          submission: sub,
          decision: 'rejected',
          adminEmail: firebaseUser.email,
        });
        setToast(`Rejected social task submission from ${sub.fullName}.`);
      } catch {
        setToast('Could not reject this social task right now. Please try again.');
      }
    },
    [isAdmin, firebaseUser?.email],
  );

  const handleUpdateProfile = useCallback(
    async (profile: { fullName: string; phone: string; country: string }) => {
      if (!firebaseUser?.uid) return;
      await updateUserProfileInFirestore(
        firebaseUser.uid,
        {
          fullName: profile.fullName,
          phone: profile.phone,
          country: profile.country,
        },
        syncedProfile,
      );
    },
    [firebaseUser?.uid, syncedProfile],
  );

  const handleSavePayoutAccount = useCallback(
    async (details: PayoutAccountDetails) => {
      if (!firebaseUser?.uid) return;
      await updateUserProfileInFirestore(
        firebaseUser.uid,
        {
          bankName: details.bankName,
          bankCode: details.bankCode,
          accountNumber: details.accountNumber,
          accountName: details.accountName,
          payoutVerified: details.payoutVerified,
          referredByCode: details.referredByCode,
        },
        syncedProfile,
      );
      if (details.referredByCode) {
        try {
          window.localStorage.setItem('aura_referred_by', details.referredByCode);
        } catch {
          // Ignore storage error
        }
      }
      setToast('Payout bank details saved to your profile.');
    },
    [firebaseUser?.uid, syncedProfile],
  );

  const renderPage = () => {
    switch (route) {
      case '/plans':
        return (
          <PlansPage
            selectedPlanId={memberUser?.selectedPlanId ?? selectedPlanId}
            activePaidPlanId={activePaidPlanId}
            onSelectPlan={handleOpenPlanShop}
            onNavigate={navigate}
          />
        );
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/how-it-works':
        return <HowItWorksPage onNavigate={navigate} />;
      case '/promises':
        return <PromisesPage onNavigate={navigate} />;
      case '/investment-risks':
        return <InvestmentRisksPage onNavigate={navigate} />;
      case '/tasks':
        return (
          <TasksPage
            isAuthenticated={Boolean(memberUser)}
            userId={memberUser?.id ?? null}
            selectedPlanId={activePlanId}
            hasActivePlan={Boolean(activePaidPlanId)}
            completedSlots={completedTaskSlots}
            socialSubmissions={socialSubmissions}
            onCompleteSlot={handleCompleteTaskSlot}
            onSubmitSocialTask={handleSubmitSocialTask}
            onOpenAuth={openAuth}
            onNavigate={navigate}
          />
        );
      case '/referral-rules':
        return <ReferralRulesPage onNavigate={navigate} />;
      case '/withdrawal-policy':
        return <WithdrawalPolicyPage />;
      case '/help-centre':
        return <HelpCentrePage onNavigate={navigate} />;
      case '/privacy-policy':
        return <PrivacyPolicyPage onNavigate={navigate} />;
      case '/payment-instructions':
        return <UnavailablePage title="Payment instructions" onNavigate={navigate} />;
      case '/raffle-rules':
        return <ReferralRulesPage onNavigate={navigate} />;
      case '/dashboard':
        return (
          <DashboardPage
            user={memberUser}
            memberState={memberState}
            withdrawalRequests={withdrawalRequests}
            completedTaskSlots={completedTaskSlots}
            onNavigate={navigate}
            onOpenAuth={openAuth}
            onOpenPlanShop={handleOpenPlanShop}
            onOpenCompleteProfile={() => setCompleteProfileOpen(true)}
            onPrizeWon={handlePrizeWon}
            onSubmitWithdrawal={handleSubmitWithdrawal}
          />
        );
      case '/profile':
        return (
          <ProfilePage
            user={memberUser}
            onUpdateProfile={handleUpdateProfile}
            onOpenCompleteProfile={() => setCompleteProfileOpen(true)}
            onOpenAuth={openAuth}
          />
        );
      case '/admin':
        return (
          <AdminPage
            user={memberUser}
            queue={adminWithdrawalQueue}
            socialQueue={adminSocialQueue}
            onApprove={handleApproveWithdrawal}
            onReject={handleRejectWithdrawal}
            onApproveSocialTask={handleApproveSocialTask}
            onRejectSocialTask={handleRejectSocialTask}
            onNavigate={navigate}
          />
        );
      case '/':
      default:
        return (
          <HomePage
            selectedPlanId={activePaidPlanId ?? memberUser?.selectedPlanId ?? selectedPlanId}
            onSelectPlan={handleOpenPlanShop}
            onNavigate={navigate}
            onOpenAuth={openAuth}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col pb-24 text-[#0F172A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#0F2942] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Header
        route={route}
        user={memberUser}
        onNavigate={navigate}
        onOpenAuth={openAuth}
        onSignOut={() => void handleSignOut()}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />

      <OfflineIndicator />

      <CommunityActivityBar />

      <PlanShopModal
        plan={shopPlan}
        isSelected={Boolean(shopPlan && (memberUser?.selectedPlanId ?? selectedPlanId) === shopPlan.id)}
        isActivePaid={Boolean(shopPlan && activePaidPlanId === shopPlan.id)}
        isAuthenticated={Boolean(memberUser)}
        onClose={() => setShopPlan(null)}
        onSavePreference={handleSavePlanPreference}
        onBuyPlan={handleBuyPlan}
        onOpenAuth={openAuth}
      />

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSignedIn={handleSignedIn}
      />

      <CompleteProfileModal
        open={completeProfileOpen && Boolean(memberUser)}
        initialPayout={memberUser?.payoutAccount}
        defaultReferralValue={typeof window !== 'undefined' ? getStoredReferralCode() : ''}
        onClose={() => setCompleteProfileOpen(false)}
        onSave={handleSavePayoutAccount}
      />

      <EnrollmentReminderModal
        open={enrollmentModalOpen && !activePlanId && !completeProfileOpen}
        featuredPlan={AURA_PLANS[featuredPlanIdx] ?? AURA_PLANS[0]}
        isAuthenticated={Boolean(memberUser)}
        onClose={() => setEnrollmentModalOpen(false)}
        onBrowsePlans={() => {
          setEnrollmentModalOpen(false);
          navigate('/plans');
        }}
        onSelectFeaturedPlan={(plan) => {
          setEnrollmentModalOpen(false);
          handleOpenPlanShop(plan);
        }}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="fixed right-5 top-20 z-50 max-w-sm rounded-md border border-[#0F2942] bg-[#0F2942] px-4 py-3 text-sm font-medium text-white shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
