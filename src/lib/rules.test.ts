import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_EMAIL,
  buildShortReferralLink,
  calculateAutomaticDailyEarnings,
  canAccessAdmin,
  checkFinancialActionAllowed,
  evaluateReferralEligibility,
  evaluateTaskSlotAttempt,
  extractReferralCode,
  formatNgn,
  generatePreviewReferralCode,
  generateShortReferralCode,
  getNigeriaTimeInfo,
  isAdminEmail,
  normalizeRoute,
  sanitizeProfileInput,
  validateEmail,
  validatePassword,
  validateProfileFields,
  validateWithdrawalRequest,
  verifyPaymentPayload,
} from './rules';
import {
  LESSON_BANK,
  MAX_DAILY_VIDEOS,
  PLAN_ORDER,
  getDailyTierAssignment,
  getDailyTierBatch,
  getTierLessonPool,
  getUserShuffledTierOrder,
} from './lessonCurriculum';
import {
  DEMO_COMMUNITY_COUNT,
  ETHNIC_NAME_POOLS,
  buildAllDemoCommunityActivities,
  getShuffledDemoFeed,
} from './demoCommunityFeed';

test('normalizeRoute resolves known routes and defaults unknown paths safely', () => {
  assert.equal(normalizeRoute('/plans'), '/plans');
  assert.equal(normalizeRoute('/plans/'), '/plans');
  assert.equal(normalizeRoute('/help-centre?topic=faq'), '/help-centre');
  assert.equal(normalizeRoute('/privacy-policy'), '/privacy-policy');
  assert.equal(normalizeRoute('/unknown'), '/');
});

test('formatNgn formats Naira amounts cleanly without decimals', () => {
  assert.equal(formatNgn(5000), '₦5,000');
  assert.equal(formatNgn(100000), '₦100,000');
  assert.equal(formatNgn(0), '₦0');
});

test('auth validation rejects empty or malformed credentials', () => {
  assert.equal(validateEmail('').valid, false);
  assert.equal(validateEmail('bad').valid, false);
  assert.equal(validateEmail('member@example.test').valid, true);
  assert.equal(validatePassword('short').valid, false);
  assert.equal(validatePassword('StrongPass1!').valid, true);
});

test('sanitizeProfileInput strips privileged role and banking credential keys', () => {
  const result = sanitizeProfileInput({
    fullName: '  Test Member  ',
    phone: '+234 800 000 0000',
    country: 'Nigeria',
    role: 'admin',
    isAdmin: true,
    bankPassword: 'secret',
    cardPin: '1234',
    otp: '654321',
    availableBalance: 999999,
  });

  assert.deepEqual(result.profile, {
    fullName: 'Test Member',
    phone: '+234 800 000 0000',
    country: 'Nigeria',
  });
  assert.equal(result.rejectedKeys.includes('role'), true);
  assert.equal(result.rejectedKeys.includes('bankPassword'), true);
  assert.equal(result.rejectedKeys.includes('cardPin'), true);
  assert.equal(result.rejectedKeys.includes('otp'), true);
  assert.equal(result.rejectedKeys.includes('availableBalance'), true);
});

test('validateProfileFields enforces name and optional phone format', () => {
  assert.equal(validateProfileFields({ fullName: 'A', phone: '', country: '' }).valid, false);
  assert.equal(validateProfileFields({ fullName: 'Ada Obi', phone: 'bad', country: 'Nigeria' }).valid, false);
  assert.equal(
    validateProfileFields({ fullName: 'Ada Obi', phone: '+234 801 234 5678', country: 'Nigeria' }).valid,
    true,
  );
});

test('no automatic daily earnings or balances are ever credited', () => {
  const res = calculateAutomaticDailyEarnings({
    contributionNgn: 100000,
    verifiedCustodianFeed: null,
  });
  assert.equal(res.creditNgn, 0);
  assert.equal(res.status, 'unavailable_no_automatic_credit');
});

test('all financial actions remain blocked pending compliance approval', () => {
  const actions = [
    'contribute',
    'purchase_plan',
    'credit_daily_earnings',
    'claim_referral',
    'request_withdrawal',
    'enter_raffle',
    'complete_paid_task',
  ] as const;

  for (const action of actions) {
    const decision = checkFinancialActionAllowed(action);
    assert.equal(decision.allowed, false);
    assert.equal(decision.code, 'COMPLIANCE_GATE_LOCKED');
  }
});

test('admin access prevents unauthenticated and client-escalated access', () => {
  assert.equal(canAccessAdmin({ authenticated: false }).allowed, false);
  assert.equal(canAccessAdmin({ authenticated: true, serverVerifiedRole: 'admin' }).allowed, false);
  assert.equal(canAccessAdmin({ authenticated: true, serverVerifiedRole: null }).allowed, false);
  assert.equal(canAccessAdmin({ authenticated: true, serverVerifiedRole: 'owner_verified' }).allowed, true);
});

test('verifyPaymentPayload rejects redirects, mismatches, wrong currency, and replays', () => {
  const seen = new Set(['REF-DONE-001']);

  assert.equal(
    verifyPaymentPayload({
      source: 'browser_redirect',
      reference: 'REF-NEW-002',
      status: 'success',
      currency: 'NGN',
      amountKobo: 500000,
      expectedPlanAmountNgn: 5000,
      processedReferences: seen,
    }).valid,
    false,
  );

  assert.equal(
    verifyPaymentPayload({
      source: 'server_verify',
      reference: 'REF-DONE-001',
      status: 'success',
      currency: 'NGN',
      amountKobo: 500000,
      expectedPlanAmountNgn: 5000,
      processedReferences: seen,
    }).idempotentDuplicate,
    true,
  );

  assert.equal(
    verifyPaymentPayload({
      source: 'server_verify',
      reference: 'REF-NEW-003',
      status: 'success',
      currency: 'USD',
      amountKobo: 500000,
      expectedPlanAmountNgn: 5000,
      processedReferences: seen,
    }).valid,
    false,
  );

  assert.equal(
    verifyPaymentPayload({
      source: 'server_verify',
      reference: 'REF-NEW-004',
      status: 'success',
      currency: 'NGN',
      amountKobo: 100000,
      expectedPlanAmountNgn: 5000,
      processedReferences: seen,
    }).valid,
    false,
  );

  assert.equal(
    verifyPaymentPayload({
      source: 'server_verify',
      reference: 'REF-NEW-005',
      status: 'success',
      currency: 'NGN',
      amountKobo: 500000,
      expectedPlanAmountNgn: 5000,
      processedReferences: seen,
    }).valid,
    true,
  );
});

test('evaluateTaskSlotAttempt enforces 5/day limit, blocks duplicates, and never credits cash', () => {
  const first = evaluateTaskSlotAttempt({ slotId: 1, completedSlotsToday: [] });
  assert.equal(first.allowed, true);
  assert.equal(first.cashCreditNgn, 0);

  const duplicate = evaluateTaskSlotAttempt({ slotId: 1, completedSlotsToday: [1] });
  assert.equal(duplicate.allowed, false);
  assert.equal(duplicate.cashCreditNgn, 0);

  const overLimit = evaluateTaskSlotAttempt({ slotId: 6, completedSlotsToday: [1, 2, 3, 4, 5] });
  assert.equal(overLimit.allowed, false);
  assert.equal(overLimit.cashCreditNgn, 0);
});

test('evaluateReferralEligibility excludes self-referrals, duplicates, and replays while keeping payout disabled', () => {
  const credited = new Set(['ref-credited']);

  assert.equal(
    evaluateReferralEligibility({
      referrerUserId: 'u1',
      referredUserId: 'u1',
      duplicateDeviceOrAccount: false,
      firstVerifiedPaystackPayment: true,
      alreadyCreditedReferralIds: credited,
      referralId: 'ref-1',
    }).eligible,
    false,
  );

  assert.equal(
    evaluateReferralEligibility({
      referrerUserId: 'u1',
      referredUserId: 'u2',
      duplicateDeviceOrAccount: true,
      firstVerifiedPaystackPayment: true,
      alreadyCreditedReferralIds: credited,
      referralId: 'ref-2',
    }).eligible,
    false,
  );

  assert.equal(
    evaluateReferralEligibility({
      referrerUserId: 'u1',
      referredUserId: 'u2',
      duplicateDeviceOrAccount: false,
      firstVerifiedPaystackPayment: true,
      alreadyCreditedReferralIds: credited,
      referralId: 'ref-credited',
    }).eligible,
    false,
  );

  const validSim = evaluateReferralEligibility({
    referrerUserId: 'u1',
    referredUserId: 'u2',
    duplicateDeviceOrAccount: false,
    firstVerifiedPaystackPayment: true,
    alreadyCreditedReferralIds: credited,
    referralId: 'ref-new',
  });
  assert.equal(validSim.eligible, true);
  assert.equal(validSim.payoutEnabled, false);
});

test('validateWithdrawalRequest enforces Tuesday/Friday windows, ₦2,000 cap, settled balance only, and keeps payouts disabled', () => {
  // Wrong day
  assert.equal(
    validateWithdrawalRequest({
      amountNgn: 1000,
      settledAvailableBalanceNgn: 2000,
      unverifiedOrProjectedBalanceNgn: 5000,
      isReferenceWithdrawalDay: false,
      alreadyRequestedThisWindow: false,
    }).allowed,
    false,
  );

  // Projected balance CANNOT satisfy withdrawal when settled cash is 0
  const projOnly = validateWithdrawalRequest({
    amountNgn: 1000,
    settledAvailableBalanceNgn: 0,
    unverifiedOrProjectedBalanceNgn: 50000,
    isReferenceWithdrawalDay: true,
    alreadyRequestedThisWindow: false,
  });
  assert.equal(projOnly.allowed, false);
  assert.match(projOnly.reason, /settled cash balance/i);

  // Exceeds ₦2,000 cap
  const overCap = validateWithdrawalRequest({
    amountNgn: 2500,
    settledAvailableBalanceNgn: 5000,
    unverifiedOrProjectedBalanceNgn: 0,
    isReferenceWithdrawalDay: true,
    alreadyRequestedThisWindow: false,
  });
  assert.equal(overCap.allowed, false);
  assert.match(overCap.reason, /maximum/i);

  // Second request in same window blocked
  const repeat = validateWithdrawalRequest({
    amountNgn: 1000,
    settledAvailableBalanceNgn: 2000,
    unverifiedOrProjectedBalanceNgn: 0,
    isReferenceWithdrawalDay: true,
    alreadyRequestedThisWindow: true,
  });
  assert.equal(repeat.allowed, false);
  assert.match(repeat.reason, /one withdrawal request/i);
});

test('getNigeriaTimeInfo and preview referral code work deterministically', () => {
  const tuesday = getNigeriaTimeInfo(new Date('2026-01-06T12:00:00Z'));
  assert.equal(tuesday.dayName, 'Tuesday');
  assert.equal(tuesday.isReferenceWithdrawalDay, true);

  const thursday = getNigeriaTimeInfo(new Date('2026-01-08T12:00:00Z'));
  assert.equal(thursday.dayName, 'Thursday');
  assert.equal(thursday.isReferenceWithdrawalDay, true);

  const friday = getNigeriaTimeInfo(new Date('2026-01-09T12:00:00Z'));
  assert.equal(friday.dayName, 'Friday');
  assert.equal(friday.isReferenceWithdrawalDay, true);

  const wednesday = getNigeriaTimeInfo(new Date('2026-01-07T12:00:00Z'));
  assert.equal(wednesday.dayName, 'Wednesday');
  assert.equal(wednesday.isReferenceWithdrawalDay, false);

  assert.equal(generatePreviewReferralCode('preview-abcd1234'), 'AURA-PREVIEWA');
});

test('evaluateWheelAccess strictly locks wheel without active plan and when spins reach zero', async () => {
  const { evaluateWheelAccess, PLAN_DAILY_TASK_REWARD_NGN } = await import('./rules');

  const lockedNoPlan = evaluateWheelAccess({ hasActivePlan: false, spinsRemaining: 5 });
  assert.equal(lockedNoPlan.canAccess, false);
  assert.equal(lockedNoPlan.canSpin, false);

  const lockedNoSpins = evaluateWheelAccess({ hasActivePlan: true, spinsRemaining: 0 });
  assert.equal(lockedNoSpins.canAccess, true);
  assert.equal(lockedNoSpins.canSpin, false);

  const ready = evaluateWheelAccess({ hasActivePlan: true, spinsRemaining: 1 });
  assert.equal(ready.canAccess, true);
  assert.equal(ready.canSpin, true);

  assert.equal(PLAN_DAILY_TASK_REWARD_NGN.basic, 250);
  assert.equal(PLAN_DAILY_TASK_REWARD_NGN.plus, 500);
  assert.equal(PLAN_DAILY_TASK_REWARD_NGN.premium, 1000);
  assert.equal(PLAN_DAILY_TASK_REWARD_NGN.growth, 2500);
  assert.equal(PLAN_DAILY_TASK_REWARD_NGN.elite, 5000);
});

test('validateWithdrawalApplication enforces Tue/Thu/Fri windows, balance, duplicate guard, and 10-digit NUBAN', async () => {
  const { validateWithdrawalApplication } = await import('./rules');

  assert.equal(
    validateWithdrawalApplication({
      amountNgn: 1000,
      availableBalanceNgn: 5000,
      isWithdrawalDay: false,
      alreadyRequestedThisWindow: false,
      bankName: 'GTBank',
      accountNumber: '0123456789',
      accountName: 'Adebayo Ogunleye',
    }).valid,
    false,
  );

  assert.equal(
    validateWithdrawalApplication({
      amountNgn: 1000,
      availableBalanceNgn: 5000,
      isWithdrawalDay: true,
      alreadyRequestedThisWindow: true,
      bankName: 'GTBank',
      accountNumber: '0123456789',
      accountName: 'Adebayo Ogunleye',
    }).valid,
    false,
  );

  assert.equal(
    validateWithdrawalApplication({
      amountNgn: 6000,
      availableBalanceNgn: 5000,
      isWithdrawalDay: true,
      alreadyRequestedThisWindow: false,
      bankName: 'GTBank',
      accountNumber: '0123456789',
      accountName: 'Adebayo Ogunleye',
    }).valid,
    false,
  );

  assert.equal(
    validateWithdrawalApplication({
      amountNgn: 1000,
      availableBalanceNgn: 5000,
      isWithdrawalDay: true,
      alreadyRequestedThisWindow: false,
      bankName: 'GTBank',
      accountNumber: '12345',
      accountName: 'Adebayo Ogunleye',
    }).valid,
    false,
  );

  assert.equal(
    validateWithdrawalApplication({
      amountNgn: 1500,
      availableBalanceNgn: 5000,
      isWithdrawalDay: true,
      alreadyRequestedThisWindow: false,
      bankName: 'Access Bank',
      accountNumber: '0123456789',
      accountName: 'Adebayo Ogunleye',
    }).valid,
    true,
  );
});

test('evaluateRaffleSpinGrant awards 1 free spin to BOTH referrer and referred member on an investment line', async () => {
  const { evaluateRaffleSpinGrant, getRafflePrizeIndex } = await import('./rules');

  // Self-referral denied
  const self = evaluateRaffleSpinGrant({
    referrerUserId: 'u1',
    referredUserId: 'u1',
    referredHasInvestmentLine: true,
    referralId: 'r-self',
  });
  assert.equal(self.granted, false);
  assert.equal(self.referrerSpins, 0);
  assert.equal(self.referredSpins, 0);

  // Friend not on an investment line yet
  const noLine = evaluateRaffleSpinGrant({
    referrerUserId: 'u1',
    referredUserId: 'u2',
    referredHasInvestmentLine: false,
    referralId: 'r-noline',
  });
  assert.equal(noLine.granted, false);

  // Duplicate already granted
  const replay = evaluateRaffleSpinGrant({
    referrerUserId: 'u1',
    referredUserId: 'u2',
    referredHasInvestmentLine: true,
    alreadyGrantedReferralIds: new Set(['r-ok']),
    referralId: 'r-ok',
  });
  assert.equal(replay.granted, false);

  // Eligible referral on an investment line -> BOTH get 1 free spin
  const granted = evaluateRaffleSpinGrant({
    referrerUserId: 'u1',
    referredUserId: 'u2',
    referredHasInvestmentLine: true,
    referralId: 'r-new',
  });
  assert.equal(granted.granted, true);
  assert.equal(granted.referrerSpins, 1);
  assert.equal(granted.referredSpins, 1);

  // Wheel math: 0 deg hits slice 0; rotating 45 deg clockwise brings slice 7 under pointer
  assert.equal(getRafflePrizeIndex(0, 8), 0);
  assert.equal(getRafflePrizeIndex(45, 8), 7);
  assert.equal(getRafflePrizeIndex(360, 8), 0);
});

test('lessonCurriculum strictly isolates tiers, pins daily lesson, serves 5 daily videos, and never repeats across days', () => {
  assert.equal(LESSON_BANK.length, 25);
  assert.equal(new Set(LESSON_BANK.map((l) => l.id)).size, 25);
  assert.equal(new Set(LESSON_BANK.map((l) => l.prompt)).size, 25);
  assert.equal(MAX_DAILY_VIDEOS, 5);

  for (const planId of PLAN_ORDER) {
    const pool = getTierLessonPool(planId);
    assert.equal(pool.length, 5, `Expected 5 isolated videos for ${planId}`);
    assert.equal(pool.every((l) => l.planId === planId), true, `Cross-tier leakage in ${planId}`);

    const batch = getDailyTierBatch({
      tierId: planId,
      userSeed: 'user-alpha',
      dateKey: '2027-01-01',
    });
    assert.equal(batch.lessons.length, 5, `Expected 5 daily videos in batch for ${planId}`);
    assert.equal(batch.lessons.every((l) => l.planId === planId), true);
    assert.equal(new Set(batch.lessons.map((l) => l.id)).size, 5);

    // Walk 5 consecutive days simulating completion -> strictly zero repeats, then poolExhausted
    const completedOnDateMap: Record<string, string> = {};
    const dailyAssignedMap: Record<string, string> = {};
    const seenIds: string[] = [];

    const dates = ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04'];
    for (const dateKey of dates) {
      const assignment = getDailyTierAssignment({
        tierId: planId,
        userSeed: 'user-alpha',
        dateKey,
        dailyAssignedMap,
        completedOnDateMap,
      });
      assert.ok(assignment.lesson, `Expected a fresh unseen lesson on ${dateKey} for ${planId}`);
      assert.equal(assignment.lesson!.planId, planId, `Wrong tier returned for ${planId}`);

      dailyAssignedMap[dateKey] = assignment.lesson!.id;
      const recheck = getDailyTierAssignment({
        tierId: planId,
        userSeed: 'user-alpha',
        dateKey,
        dailyAssignedMap,
        completedOnDateMap,
      });
      assert.equal(recheck.lesson?.id, assignment.lesson!.id);

      seenIds.push(assignment.lesson!.id);
      completedOnDateMap[assignment.lesson!.id] = dateKey;
    }

    assert.equal(new Set(seenIds).size, 5, `Repeated a video across days for ${planId}`);

    const day6 = getDailyTierAssignment({
      tierId: planId,
      userSeed: 'user-alpha',
      dateKey: '2027-01-05',
      dailyAssignedMap,
      completedOnDateMap,
    });
    assert.equal(day6.lesson, null);
    assert.equal(day6.poolExhausted, true);
  }

  // Different users receive distinct shuffled orders over a sample of seeds
  const orders = new Set<string>();
  for (let i = 0; i < 20; i += 1) {
    orders.add(getUserShuffledTierOrder('basic', `member-${i}`).map((l) => l.id).join(','));
  }
  assert.ok(orders.size >= 4, `Expected varied per-user shuffles, got ${orders.size}`);
});

test('short referral links, code extraction, and admin email check work cleanly', () => {
  const codeA = generateShortReferralCode('user-abc-123');
  const codeB = generateShortReferralCode('user-xyz-789');
  assert.equal(codeA.length, 6);
  assert.match(codeA, /^[A-Z2-9]{6}$/);
  assert.notEqual(codeA, codeB);

  const link = buildShortReferralLink('https://aura.app/', 'user-abc-123');
  assert.equal(link, `https://aura.app/r/${codeA}`);

  assert.equal(extractReferralCode(link), codeA);
  assert.equal(extractReferralCode(`https://aura.app/?ref=${codeB}`), codeB);
  assert.equal(extractReferralCode(codeA.toLowerCase()), codeA);
  assert.equal(extractReferralCode(''), '');

  assert.equal(isAdminEmail(ADMIN_EMAIL), true);
  assert.equal(isAdminEmail('SAMIDUVIMO@GMAIL.COM'), true);
  assert.equal(isAdminEmail('other@gmail.com'), false);
  assert.equal(isAdminEmail(null), false);
});

test('demoCommunityFeed produces 2,832 unique culturally matched Nigerian names with zero cross-mixing', () => {
  const all = buildAllDemoCommunityActivities();
  assert.ok(all.length >= 2000 && all.length <= 3500, `Expected 2,000-3,500 items, got ${all.length}`);
  assert.equal(all.length, DEMO_COMMUNITY_COUNT);

  const poolByGroup = new Map(ETHNIC_NAME_POOLS.map((p) => [p.group, p]));
  const uniqueNames = new Set<string>();

  for (const item of all) {
    assert.equal(uniqueNames.has(item.fullName), false, `Duplicate full name: ${item.fullName}`);
    uniqueNames.add(item.fullName);

    const [first, surname] = item.fullName.split(' ');
    const pool = poolByGroup.get(item.ethnicGroup);
    assert.ok(pool, `Missing pool for ${item.ethnicGroup}`);
    assert.equal(pool!.firstNames.includes(first), true, `Cross-group first name ${first} in ${item.ethnicGroup}`);
    assert.equal(pool!.surnames.includes(surname), true, `Cross-group surname ${surname} in ${item.ethnicGroup}`);
    assert.notEqual(first, surname, `Identical first and last name: ${item.fullName}`);
    assert.doesNotMatch(item.action, /withdrew ₦|earned ₦|guaranteed profit|daily payout/i);
  }

  const shuffledA = getShuffledDemoFeed('session-a');
  const shuffledB = getShuffledDemoFeed('session-b');
  assert.equal(shuffledA.length, all.length);
  assert.notDeepEqual(
    shuffledA.slice(0, 10).map((x) => x.fullName),
    shuffledB.slice(0, 10).map((x) => x.fullName),
  );
});

test('validateSocialTaskSubmission and extractSafeHttpsUrl enforce safe proof validation', async () => {
  const { SOCIAL_TASK_REWARD_NGN, extractSafeHttpsUrl, validateSocialTaskSubmission } =
    await import('./rules');

  assert.equal(SOCIAL_TASK_REWARD_NGN.like_post, 50);
  assert.equal(SOCIAL_TASK_REWARD_NGN.comment_post, 100);
  assert.equal(SOCIAL_TASK_REWARD_NGN.create_post, 150);

  assert.equal(
    validateSocialTaskSubmission({
      taskType: 'like_post',
      platform: 'telegram',
      handle: '@aura_member',
      proofText: 'Liked today announcement',
      alreadySubmittedToday: false,
    }).valid,
    true,
  );

  // Duplicate same-day submission rejected
  assert.equal(
    validateSocialTaskSubmission({
      taskType: 'comment_post',
      platform: 'telegram',
      handle: '@aura_member',
      proofText: 'Great update today',
      alreadySubmittedToday: true,
    }).valid,
    false,
  );

  // Bad taskType, empty handle, short proof rejected
  assert.equal(
    validateSocialTaskSubmission({
      taskType: 'fake_task',
      platform: 'telegram',
      handle: '@ok',
      proofText: 'proof text',
      alreadySubmittedToday: false,
    }).valid,
    false,
  );
  assert.equal(
    validateSocialTaskSubmission({
      taskType: 'create_post',
      platform: 'whatsapp',
      handle: 'a',
      proofText: 'Posted on status',
      alreadySubmittedToday: false,
    }).valid,
    false,
  );
  assert.equal(
    validateSocialTaskSubmission({
      taskType: 'create_post',
      platform: 'other',
      handle: '@aura',
      proofText: 'ok',
      alreadySubmittedToday: false,
    }).valid,
    false,
  );

  // Safe external URL filter blocks javascript: and http:
  assert.equal(extractSafeHttpsUrl('https://t.me/+4ZCEb0iELbA1N2M0'), 'https://t.me/+4ZCEb0iELbA1N2M0');
  assert.equal(extractSafeHttpsUrl('javascript:alert(1)'), null);
  assert.equal(extractSafeHttpsUrl('http://example.com/post'), null);
  assert.equal(extractSafeHttpsUrl('Liked pinned message'), null);
});

test('runtimeUrls handles root and subpath deployments plus optional external API base URLs', async () => {
  const { normalizeBasePath, resolveApiUrl, resolveAssetUrl, stripBasePath, withBasePath } =
    await import('./runtimeUrls');

  assert.equal(normalizeBasePath(''), '/');
  assert.equal(normalizeBasePath('/'), '/');
  assert.equal(normalizeBasePath('aura-mobile'), '/aura-mobile/');
  assert.equal(normalizeBasePath('/aura-mobile/'), '/aura-mobile/');

  assert.equal(resolveAssetUrl('/videos/slot1.mp4', '/'), '/videos/slot1.mp4');
  assert.equal(resolveAssetUrl('/videos/slot1.mp4', '/aura-mobile/'), '/aura-mobile/videos/slot1.mp4');
  assert.equal(
    resolveAssetUrl('https://cdn.example.com/img.png', '/aura-mobile/'),
    'https://cdn.example.com/img.png',
  );

  assert.equal(stripBasePath('/aura-mobile/tasks', '/aura-mobile/'), '/tasks');
  assert.equal(stripBasePath('/aura-mobile', '/aura-mobile/'), '/');
  assert.equal(stripBasePath('/aura-mobile/', '/aura-mobile/'), '/');
  assert.equal(stripBasePath('/tasks', '/'), '/tasks');

  assert.equal(withBasePath('/tasks', '/aura-mobile/'), '/aura-mobile/tasks');
  assert.equal(withBasePath('/', '/aura-mobile/'), '/aura-mobile/');
  assert.equal(withBasePath('/tasks', '/'), '/tasks');

  assert.equal(resolveApiUrl('/api/paystack/banks', ''), '/api/paystack/banks');
  assert.equal(
    resolveApiUrl('/api/paystack/banks', 'https://aura-api.example.com/'),
    'https://aura-api.example.com/api/paystack/banks',
  );
  assert.equal(resolveApiUrl('/api/paystack/banks', 'javascript:alert(1)'), '/api/paystack/banks');
});

test('readApiJson safely handles valid JSON, static-host 405 HTML, and empty responses', async () => {
  const { readApiJson } = await import('./runtimeUrls');

  const okRes = new Response(JSON.stringify({ authorizationUrl: 'https://checkout.paystack.com/test' }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
  const okParsed = await readApiJson<{ authorizationUrl: string }>(okRes);
  assert.equal(okParsed.isStaticHostError, false);
  assert.equal(okParsed.data?.authorizationUrl, 'https://checkout.paystack.com/test');

  const ghPages405 = new Response('<html><head><title>405 Not Allowed</title></head><body>405</body></html>', {
    status: 405,
    headers: { 'content-type': 'text/html' },
  });
  const parsed405 = await readApiJson<{ authorizationUrl?: string }>(ghPages405);
  assert.equal(parsed405.data, null);
  assert.equal(parsed405.isStaticHostError, true);
  assert.match(parsed405.error || '', /GitHub Pages/i);

  const empty500 = new Response('', { status: 500 });
  const parsed500 = await readApiJson<{ error?: string }>(empty500);
  assert.equal(parsed500.data, null);
  assert.equal(parsed500.isStaticHostError, false);
  assert.ok(parsed500.error);
});



