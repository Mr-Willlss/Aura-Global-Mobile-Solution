export type PlanId = 'basic' | 'plus' | 'premium' | 'growth' | 'elite';

export interface LessonQuizItem {
  id: string;
  planId: PlanId;
  title: string;
  description: string;
  videoUrl: string;
  posterUrl: string;
  durationLabel: string;
  prompt: string;
  options: [string, string];
  correctIndex: 0 | 1;
  explanation: string;
}

export interface DailyTierAssignment {
  tierId: PlanId;
  dateKey: string;
  lesson: LessonQuizItem | null;
  completedToday: boolean;
  totalInTierPool: number;
  seenCount: number;
  remainingUnseen: number;
  poolExhausted: boolean;
  archiveLessons: LessonQuizItem[];
}

export const PLAN_ORDER: readonly PlanId[] = ['basic', 'plus', 'premium', 'growth', 'elite'];

export const LESSON_BANK: readonly LessonQuizItem[] = [
  // TIER 1 — BASIC
  {
    id: 'basic-y1',
    planId: 'basic',
    title: 'Industrial Values & Variable Returns',
    description: 'Listen to how construction demand, energy costs, and market cycles affect company value.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y1-poster.jpg`,
    durationLabel: '0:23',
    prompt: 'Why can returns linked to Dangote Cement never be identical every single day?',
    options: [
      'Demand, fuel costs, and market conditions shift continuously, so values rise and fall.',
      'Industrial companies are legally required to pay one fixed daily amount.',
    ],
    correctIndex: 0,
    explanation: 'Real-world demand and costs change constantly, so market-linked performance always varies.',
  },
  {
    id: 'basic-y2',
    planId: 'basic',
    title: 'Industrial Capacity & Long-Term Cycles',
    description: 'Understand why large manufacturing plants operate on multi-year cycles rather than instant daily results.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y2.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y2-poster.jpg`,
    durationLabel: '0:24',
    prompt: 'What usually drives short-term swings in a cement manufacturer’s quarterly results?',
    options: [
      'Automatic daily cash bonuses unrelated to business performance.',
      'Changes in energy, logistics, and maintenance costs alongside construction demand.',
    ],
    correctIndex: 1,
    explanation: 'Operating expenses and cyclical demand move quarterly earnings up and down.',
  },
  {
    id: 'basic-y3',
    planId: 'basic',
    title: 'Theme Labels vs. Legal Share Ownership',
    description: 'Learn what a featured company label represents and how real share ownership is documented.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y3-poster.jpg`,
    durationLabel: '0:21',
    prompt: 'Does displaying Dangote Cement on a membership card issue shares in your legal name?',
    options: [
      'No — it introduces a theme; separate official agreements define share ownership.',
      'Yes — the card title automatically registers you as a legal shareholder.',
    ],
    correctIndex: 0,
    explanation: 'Only formal documentation from an issuer or broker establishes direct share ownership.',
  },

  // TIER 2 — PLUS
  {
    id: 'plus-y1',
    planId: 'plus',
    title: 'Telecoms Demand & Market Movement',
    description: 'Hear how data usage, inflation, regulation, and exchange rates shape telecom company valuations.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y1-poster.jpg`,
    durationLabel: '0:23',
    prompt: 'Do popular telecom brands like MTN Nigeria avoid market price swings?',
    options: [
      'Yes — having millions of subscribers guarantees a flat daily return.',
      'No — even widely used networks fluctuate with inflation, rates, and regulation.',
    ],
    correctIndex: 1,
    explanation: 'Strong brand awareness does not eliminate market volatility or guarantee daily income.',
  },
  {
    id: 'plus-y2',
    planId: 'plus',
    title: 'Network Expansion & Capital Spending',
    description: 'Explore why building towers and fiber lines affects short-term cash flow and profits.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y2.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y2-poster.jpg`,
    durationLabel: '0:17',
    prompt: 'How can heavy tower and fiber expansion spending affect a telecom firm in the near term?',
    options: [
      'It can reduce short-term profits and cash flow while building future capacity.',
      'It guarantees immediate extra daily payouts without any cost.',
    ],
    correctIndex: 0,
    explanation: 'Capital investment supports long-term coverage while temporarily reducing near-term profits.',
  },
  {
    id: 'plus-y3',
    planId: 'plus',
    title: 'Digital & Mobile Account Safety',
    description: 'Review how protecting your phone number, OTP codes, and passwords secures your accounts.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y3-poster.jpg`,
    durationLabel: '0:21',
    prompt: 'Should you ever share a one-time password (OTP), BVN, or card PIN to complete a task?',
    options: [
      'Yes — whenever someone asks to verify your account faster.',
      'No — keep OTPs, BVNs, PINs, and bank passwords strictly private.',
    ],
    correctIndex: 1,
    explanation: 'Aura only ever saves basic contact details like your name, email, phone, and country.',
  },

  // TIER 3 — PREMIUM
  {
    id: 'premium-y1',
    planId: 'premium',
    title: 'Regional Themes vs. Shareholder Rights',
    description: 'Understand the difference between exploring a regional telecom theme and holding voting shares.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y1-poster.jpg`,
    durationLabel: '0:21',
    prompt: 'When do shareholder voting rights and legal dividends apply?',
    options: [
      'Only when backed by formal brokerage or issuer ownership agreements.',
      'Automatically whenever a company appears on a membership overview page.',
    ],
    correctIndex: 0,
    explanation: 'Official ownership agreements — not theme names — establish legal shareholder rights.',
  },
  {
    id: 'premium-y2',
    planId: 'premium',
    title: 'Cross-Border Currencies & Diversification',
    description: 'See how operating across multiple African economies introduces exchange-rate effects.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y2.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y2-poster.jpg`,
    durationLabel: '0:20',
    prompt: 'What extra risk arises when a company earns revenue in several different African currencies?',
    options: [
      'Foreign currency swings can change reported returns when translated.',
      'Operating across borders eliminates every type of market risk.',
    ],
    correctIndex: 0,
    explanation: 'Diversification helps spread customer demand, yet currency movement still affects results.',
  },
  {
    id: 'premium-y3',
    planId: 'premium',
    title: 'Verified Schedules & Settled Balances',
    description: 'Learn how official withdrawal windows differ from unverified estimates or unofficial messages.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y3-poster.jpg`,
    durationLabel: '0:22',
    prompt: 'Which balance can ever qualify under the Tuesday, Thursday, and Friday withdrawal windows?',
    options: [
      'Unverified projected estimates shared in private chat messages.',
      'Confirmed, settled available cash balance only.',
    ],
    correctIndex: 1,
    explanation: 'Only confirmed settled balances qualify — never projected figures or unofficial promises.',
  },

  // TIER 4 — GROWTH
  {
    id: 'growth-y1',
    planId: 'growth',
    title: 'Global Tech Volatility & Expectations',
    description: 'Hear why electric vehicle and clean-energy companies swing significantly in global markets.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y1-poster.jpg`,
    durationLabel: '0:19',
    prompt: 'What does strong performance in a previous year tell you about next year’s return?',
    options: [
      'Nothing is guaranteed — higher growth potential comes with higher volatility.',
      'It guarantees next year will match or exceed the exact same gain.',
    ],
    correctIndex: 0,
    explanation: 'Past performance never guarantees future outcomes, especially in volatile global tech.',
  },
  {
    id: 'growth-y2',
    planId: 'growth',
    title: 'Innovation Budgets & Competition',
    description: 'Understand how research spending, product delays, and rival price cuts affect margins.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y2.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y2-poster.jpg`,
    durationLabel: '0:18',
    prompt: 'What happens to a growth company’s value when rivals cut prices or new launches face delays?',
    options: [
      'Margins and share value can decline sharply before recovering.',
      'Competition has no effect on profits in electric vehicle markets.',
    ],
    correctIndex: 0,
    explanation: 'Innovation carries execution risk and competitive pressure that move earnings up and down.',
  },
  {
    id: 'growth-y3',
    planId: 'growth',
    title: 'Foreign-Currency Exposure in Global Themes',
    description: 'See how both share price and Naira/USD exchange rates move local-currency outcomes.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y3-poster.jpg`,
    durationLabel: '0:18',
    prompt: 'If a global stock stays flat in US dollars, can its value in Naira still change?',
    options: [
      'Yes — shifts in the Naira-to-dollar exchange rate still move its local value.',
      'No — exchange rates never affect internationally priced shares.',
    ],
    correctIndex: 0,
    explanation: 'Global themes expose members to both the underlying share movement and currency shifts.',
  },

  // TIER 5 — ELITE
  {
    id: 'elite-y1',
    planId: 'elite',
    title: 'Understanding IPO Watch Themes',
    description: 'Learn what an initial public offering is and why watching a theme does not reserve shares.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y1-poster.jpg`,
    durationLabel: '0:18',
    prompt: 'Does choosing this IPO watch theme automatically reserve or allocate shares to you?',
    options: [
      'Yes — selecting the card reserves shares before the public.',
      'No — official IPO participation requires formal prospectuses and licensed channels.',
    ],
    correctIndex: 1,
    explanation: 'An IPO watch theme is purely informational and never grants automatic share allocation.',
  },
  {
    id: 'elite-y2',
    planId: 'elite',
    title: 'Mega-Project & Commodity Price Risk',
    description: 'Explore how oil prices, commissioning timelines, and financing affect large industrial ventures.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y2.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y2-poster.jpg`,
    durationLabel: '0:19',
    prompt: 'Which factors drive earnings at large refinery and industrial energy projects?',
    options: [
      'Global fuel prices, plant commissioning schedules, supply, and financing costs.',
      'Fixed daily payouts that ignore global oil and energy markets.',
    ],
    correctIndex: 0,
    explanation: 'Major industrial projects face commodity, execution, and financing risks every quarter.',
  },
  {
    id: 'elite-y3',
    planId: 'elite',
    title: 'Disciplined Disclosures & Governance',
    description: 'Review what written terms, fees, and regulator checks matter before committing capital.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y3-poster.jpg`,
    durationLabel: '0:19',
    prompt: 'What should always come before making any real financial commitment?',
    options: [
      'Rushing in after seeing a promise of guaranteed daily profits.',
      'Reading risk disclosures, fees, written terms, and verifying official registration.',
    ],
    correctIndex: 1,
    explanation: 'Clear written disclosures and realistic risk checks protect your capital best.',
  },

  // TIER 1 — BASIC (Daily slots 4 & 5 — strictly isolated to Basic media)
  {
    id: 'basic-y4',
    planId: 'basic',
    title: 'Tracking Daily Habits & Balance Safety',
    description: 'Review how completing verified daily briefings builds discipline while protecting your account.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y1-poster.jpg`,
    durationLabel: '0:23',
    prompt: 'What protects your Aura member account best when checking daily tasks?',
    options: [
      'Keeping your login, OTP codes, and payout details strictly private.',
      'Sharing your account password with someone claiming to speed up tasks.',
    ],
    correctIndex: 0,
    explanation: 'Account privacy keeps your rewards and payout details secure.',
  },
  {
    id: 'basic-y5',
    planId: 'basic',
    title: 'Understanding Scheduled Withdrawal Days',
    description: 'See how Tuesday, Thursday, and Friday payout windows keep manual reviews orderly.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/basic-y3-poster.jpg`,
    durationLabel: '0:21',
    prompt: 'On which days of the week (Nigeria time) can you submit a withdrawal application?',
    options: [
      'Tuesday, Thursday, and Friday only.',
      'Every Sunday night only.',
    ],
    correctIndex: 0,
    explanation: 'Withdrawal applications open every Tuesday, Thursday, and Friday (WAT).',
  },

  // TIER 2 — PLUS (Daily slots 4 & 5 — strictly isolated to Plus media)
  {
    id: 'plus-y4',
    planId: 'plus',
    title: 'Verifying Your Payout Bank Name',
    description: 'Learn why matching your 10-digit account number and bank name speeds up manual payout approval.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y3-poster.jpg`,
    durationLabel: '0:21',
    prompt: 'Why should your saved profile include your exact bank name, 10-digit account number, and holder name?',
    options: [
      'So your payout transfer can be reviewed and sent accurately to the right account.',
      'So anyone online can log into your bank app.',
    ],
    correctIndex: 0,
    explanation: 'Accurate bank details prevent delayed or misdirected transfers while never exposing your PIN or password.',
  },
  {
    id: 'plus-y5',
    planId: 'plus',
    title: 'Mutual Referral Spins Explained',
    description: 'Hear how sharing your short referral link unlocks a free prize wheel spin for both members.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y2.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/plus-y2-poster.jpg`,
    durationLabel: '0:17',
    prompt: 'What happens when a friend joins through your referral link and activates an investment line?',
    options: [
      'Both you and your friend each unlock 1 free spin on the prize wheel.',
      'Only strangers on the internet receive spins.',
    ],
    correctIndex: 0,
    explanation: 'Qualified referrals reward both the referrer and the referred active member with 1 free spin each.',
  },

  // TIER 3 — PREMIUM (Daily slots 4 & 5 — strictly isolated to Premium media)
  {
    id: 'premium-y4',
    planId: 'premium',
    title: 'Regional Telecom Risk & Long-Term Thinking',
    description: 'Review how balancing expectations across African markets helps you stay disciplined.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y2.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y2-poster.jpg`,
    durationLabel: '0:20',
    prompt: 'What is the smartest way to treat investment performance updates over time?',
    options: [
      'Track results calmly knowing market values rise and fall.',
      'Expect identical daily profits regardless of market conditions.',
    ],
    correctIndex: 0,
    explanation: 'Calm long-term monitoring keeps expectations grounded in reality.',
  },
  {
    id: 'premium-y5',
    planId: 'premium',
    title: 'Manual Payout Verification & Safety',
    description: 'Understand how submitted bank requests are verified before payout transfers are released.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/premium-y3-poster.jpg`,
    durationLabel: '0:22',
    prompt: 'Who is authorized to approve and release a submitted withdrawal request?',
    options: [
      'Authorized Aura administrators after checking your bank details.',
      'Any member who comments on your referral link.',
    ],
    correctIndex: 0,
    explanation: 'Only verified administrators can approve and settle submitted withdrawal applications.',
  },

  // TIER 4 — GROWTH (Daily slots 4 & 5 — strictly isolated to Growth media)
  {
    id: 'growth-y4',
    planId: 'growth',
    title: 'Reading Market News Critically',
    description: 'Learn how headline swings affect global EV stocks and why patience matters.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y1-poster.jpg`,
    durationLabel: '0:19',
    prompt: 'How should you react to sensational social media claims of risk-free global stock profits?',
    options: [
      'Treat them cautiously and rely on clear disclosures instead.',
      'Send your BVN and card PIN immediately.',
    ],
    correctIndex: 0,
    explanation: 'Real market opportunities always carry risk and never guarantee risk-free returns.',
  },
  {
    id: 'growth-y5',
    planId: 'growth',
    title: 'Growth Themes & Cash-Equivalent Rewards',
    description: 'Understand how item prizes on the referral prize wheel are valued and settled in cash.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y2.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/growth-y2-poster.jpg`,
    durationLabel: '0:18',
    prompt: 'How are item prizes won on the referral prize wheel delivered to winners?',
    options: [
      'Credited directly as their Naira cash equivalent — no physical shipping.',
      'Shipped by air cargo after paying a separate unlock fee.',
    ],
    correctIndex: 0,
    explanation: 'All item prizes on the Aura wheel are credited as cash equivalents with zero shipping fees.',
  },

  // TIER 5 — ELITE (Daily slots 4 & 5 — strictly isolated to Elite media)
  {
    id: 'elite-y4',
    planId: 'elite',
    title: 'Comparing Primary & Secondary Markets',
    description: 'Review how newly listed industrial projects differ from mature public companies.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y1-poster.jpg`,
    durationLabel: '0:18',
    prompt: 'Which market event brings a private company’s shares to public investors for the first time?',
    options: [
      'An Initial Public Offering (IPO).',
      'A daily prize wheel spin.',
    ],
    correctIndex: 0,
    explanation: 'An IPO is the formal process of offering shares to the public through licensed channels.',
  },
  {
    id: 'elite-y5',
    planId: 'elite',
    title: 'Governance, Transparency & Payout Records',
    description: 'See how keeping clear withdrawal records helps both members and administrators stay aligned.',
    videoUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y3.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/lessons/elite-y3-poster.jpg`,
    durationLabel: '0:19',
    prompt: 'Why does Aura limit each member to one withdrawal application per active window?',
    options: [
      'To keep every payout review clear, accurate, and easy to verify.',
      'To hide your past requests from your dashboard.',
    ],
    correctIndex: 0,
    explanation: 'One clear application per Tuesday, Thursday, or Friday window prevents duplicate transfers.',
  },
];

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seedText: string): T[] {
  const arr = [...items];
  let s = hashSeed(seedText) || 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Strictly returns ONLY the video lessons belonging to the requested investment tier.
 * Members on one tier can never receive lessons belonging to any other tier.
 */
export function getTierLessonPool(tierId: PlanId): LessonQuizItem[] {
  return LESSON_BANK.filter((lesson) => lesson.planId === tierId);
}

/**
 * Returns a deterministic, per-user shuffled order for a specific tier.
 * Different users receive different orderings of the same tier's private library.
 */
export function getUserShuffledTierOrder(tierId: PlanId, userSeed: string): LessonQuizItem[] {
  const pool = getTierLessonPool(tierId);
  const safeSeed = (userSeed || 'guest').trim();
  return seededShuffle(pool, `tier:${tierId}:user:${safeSeed}`);
}

/**
 * Resolves the single daily non-repeating narrated video briefing for a specific user & tier.
 * - Strict tier isolation: only lessons where lesson.planId === tierId can ever be returned.
 * - Per-user shuffle: different users follow different shuffled sequences.
 * - Daily pinning: stays locked to the same lesson for the entire calendar day (dateKey).
 * - Zero repetition across days: never returns a lesson already present in priorCompletedIds.
 * - When all available videos in the tier's pool have been completed on prior days,
 *   returns `lesson: null` and `poolExhausted: true` rather than secretly repeating one.
 */
export function getDailyTierAssignment(params: {
  tierId: PlanId;
  userSeed: string;
  dateKey: string;
  dailyAssignedMap?: Record<string, string>;
  completedOnDateMap?: Record<string, string>;
}): DailyTierAssignment {
  const {
    tierId,
    userSeed,
    dateKey,
    dailyAssignedMap = {},
    completedOnDateMap = {},
  } = params;

  const shuffledPool = getUserShuffledTierOrder(tierId, userSeed);
  const poolById = new Map(shuffledPool.map((item) => [item.id, item]));

  // Only count completed lessons that actually belong to THIS tier.
  const priorCompletedIds = new Set<string>();
  let todayCompletedLessonId: string | null = null;

  for (const [lessonId, completedDate] of Object.entries(completedOnDateMap)) {
    if (!poolById.has(lessonId)) continue;
    if (completedDate === dateKey) {
      todayCompletedLessonId = lessonId;
    } else {
      priorCompletedIds.add(lessonId);
    }
  }

  // If the user already completed a lesson today, keep showing that completed lesson for today.
  if (todayCompletedLessonId) {
    const todayLesson = poolById.get(todayCompletedLessonId) ?? null;
    const seenCount = priorCompletedIds.size + (todayLesson ? 1 : 0);
    return {
      tierId,
      dateKey,
      lesson: todayLesson,
      completedToday: Boolean(todayLesson),
      totalInTierPool: shuffledPool.length,
      seenCount,
      remainingUnseen: Math.max(0, shuffledPool.length - seenCount),
      poolExhausted: false,
      archiveLessons: shuffledPool.filter((l) => priorCompletedIds.has(l.id)),
    };
  }

  // Respect today's already-pinned assignment if valid for this tier and not completed on an earlier day.
  const pinnedId = dailyAssignedMap[dateKey];
  if (pinnedId && poolById.has(pinnedId) && !priorCompletedIds.has(pinnedId)) {
    const pinnedLesson = poolById.get(pinnedId)!;
    return {
      tierId,
      dateKey,
      lesson: pinnedLesson,
      completedToday: false,
      totalInTierPool: shuffledPool.length,
      seenCount: priorCompletedIds.size,
      remainingUnseen: Math.max(0, shuffledPool.length - priorCompletedIds.size),
      poolExhausted: false,
      archiveLessons: shuffledPool.filter((l) => priorCompletedIds.has(l.id)),
    };
  }

  // Otherwise pick the next unseen video from this user's shuffled tier sequence.
  // Hash dateKey into the remaining unseen items so skipping days still stays varied and never repeats.
  const unseen = shuffledPool.filter((item) => !priorCompletedIds.has(item.id));

  if (unseen.length === 0) {
    return {
      tierId,
      dateKey,
      lesson: null,
      completedToday: false,
      totalInTierPool: shuffledPool.length,
      seenCount: priorCompletedIds.size,
      remainingUnseen: 0,
      poolExhausted: true,
      archiveLessons: shuffledPool,
    };
  }

  const pickIndex = hashSeed(`${userSeed}:${tierId}:${dateKey}`) % unseen.length;
  const chosenLesson = unseen[pickIndex];

  return {
    tierId,
    dateKey,
    lesson: chosenLesson,
    completedToday: false,
    totalInTierPool: shuffledPool.length,
    seenCount: priorCompletedIds.size,
    remainingUnseen: unseen.length,
    poolExhausted: false,
    archiveLessons: shuffledPool.filter((l) => priorCompletedIds.has(l.id)),
  };
}

export const MAX_DAILY_VIDEOS = 5;

export interface DailyTierBatch {
  tierId: PlanId;
  dateKey: string;
  lessons: LessonQuizItem[];
  completedTodayIds: string[];
  totalInTierPool: number;
  maxDailyCount: number;
}

/**
 * Returns up to 5 daily shuffled briefing videos strictly isolated to the member's tier.
 * Uses deterministic per-user + per-date shuffling so different members see different orders
 * and daily tasks rotate naturally each day.
 */
export function getDailyTierBatch(params: {
  tierId: PlanId;
  userSeed: string;
  dateKey: string;
  completedOnDateMap?: Record<string, string>;
  maxDaily?: number;
}): DailyTierBatch {
  const maxDaily = Math.min(MAX_DAILY_VIDEOS, Math.max(1, params.maxDaily ?? MAX_DAILY_VIDEOS));
  const pool = getTierLessonPool(params.tierId);
  const safeSeed = (params.userSeed || 'guest').trim();
  const dailyShuffled = seededShuffle(
    pool,
    `batch:${params.tierId}:user:${safeSeed}:date:${params.dateKey}`,
  );
  const completedMap = params.completedOnDateMap ?? {};

  // Put today's already-completed lessons first alongside remaining unseen lessons, capped at 5.
  const selected = dailyShuffled.slice(0, maxDaily);
  const completedTodayIds = selected
    .filter((item) => completedMap[item.id] === params.dateKey)
    .map((item) => item.id);

  return {
    tierId: params.tierId,
    dateKey: params.dateKey,
    lessons: selected,
    completedTodayIds,
    totalInTierPool: pool.length,
    maxDailyCount: maxDaily,
  };
}


