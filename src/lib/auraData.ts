export interface AuraPlan {
  id: 'basic' | 'plus' | 'premium' | 'growth' | 'elite';
  name: string;
  referenceContributionNgn: number;
  dailyTaskRewardNgn: number;
  investmentLine: string;
  ticker: string;
  marketLabel: string;
  category: string;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  description: string;
  coveredAssets: string[];
  benefits: string[];
}

export interface TaskSlot {
  id: number;
  title: string;
  slotType: 'quiz' | 'video_placeholder';
  description: string;
  videoUrl: string;
  posterUrl: string;
  durationLabel: string;
  quizQuestion?: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface FaqItem {
  id: string;
  category: 'general' | 'account' | 'plans' | 'withdrawals' | 'referrals';
  question: string;
  answer: string;
}

export interface RafflePrize {
  id: string;
  label: string;
  shortLabel: string;
  kind: 'cash' | 'item';
  cashValueNgn: number;
  imageUrl: string;
  imageAlt: string;
  color: string;
  textColor: string;
}

export const AURA_LOGO_MARK_URL = `${import.meta.env.BASE_URL}src/assets/images/aura_investment_mark_1798719844324.jpg`;

export const PRIZE_CASH_IMAGE_URL = `${import.meta.env.BASE_URL}src/assets/images/prize_cash_naira_1798719844918.jpg`;

export const RISK_NOTICE = {
  heading: 'Important risk information',
  shortText:
    'Investment values can rise or fall, losses are possible, and returns are not guaranteed. Plan amounts are reference tiers only.',
  fullText:
    'Investment performance is variable, not guaranteed, and losses are possible. Values can rise or fall. No plan promises fixed daily income, and displayed plan amounts do not represent direct share ownership. Participation, deposits, payouts, and live prize draws are currently unavailable.',
} as const;

export const RAFFLE_PRIZES: RafflePrize[] = [
  {
    id: 'cash-1000',
    label: '₦1,000 Cash',
    shortLabel: '₦1,000',
    kind: 'cash',
    cashValueNgn: 1000,
    imageUrl: PRIZE_CASH_IMAGE_URL,
    imageAlt: 'Stack of Nigerian Naira banknotes',
    color: '#0F2942',
    textColor: '#FFFFFF',
  },
  {
    id: 'item-airpods',
    label: 'Wireless Earbuds',
    shortLabel: 'Earbuds',
    kind: 'item',
    cashValueNgn: 25000,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/prize_earbuds_1798719845108.jpg`,
    imageAlt: 'Wireless earbuds in open charging case',
    color: '#F4F5F7',
    textColor: '#0F172A',
  },
  {
    id: 'cash-2500',
    label: '₦2,500 Cash',
    shortLabel: '₦2,500',
    kind: 'cash',
    cashValueNgn: 2500,
    imageUrl: PRIZE_CASH_IMAGE_URL,
    imageAlt: 'Stack of Nigerian Naira banknotes',
    color: '#1B3A57',
    textColor: '#FFFFFF',
  },
  {
    id: 'item-watch',
    label: 'Smart Watch',
    shortLabel: 'Watch',
    kind: 'item',
    cashValueNgn: 35000,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/prize_smartwatch_1798719845260.jpg`,
    imageAlt: 'Brushed steel smartwatch with leather strap',
    color: '#ECEEF2',
    textColor: '#0F172A',
  },
  {
    id: 'cash-5000',
    label: '₦5,000 Cash',
    shortLabel: '₦5,000',
    kind: 'cash',
    cashValueNgn: 5000,
    imageUrl: PRIZE_CASH_IMAGE_URL,
    imageAlt: 'Stack of Nigerian Naira banknotes',
    color: '#0F2942',
    textColor: '#FFFFFF',
  },
  {
    id: 'item-phone',
    label: 'Smartphone',
    shortLabel: 'Phone',
    kind: 'item',
    cashValueNgn: 120000,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/prize_smartphone_1798719845752.jpg`,
    imageAlt: 'Modern graphite titanium smartphone',
    color: '#F4F5F7',
    textColor: '#0F172A',
  },
  {
    id: 'cash-10000',
    label: '₦10,000 Cash',
    shortLabel: '₦10,000',
    kind: 'cash',
    cashValueNgn: 10000,
    imageUrl: PRIZE_CASH_IMAGE_URL,
    imageAlt: 'Stack of Nigerian Naira banknotes',
    color: '#1B3A57',
    textColor: '#FFFFFF',
  },
  {
    id: 'item-laptop',
    label: 'Laptop',
    shortLabel: 'Laptop',
    kind: 'item',
    cashValueNgn: 250000,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/prize_laptop_1798719845787.jpg`,
    imageAlt: 'Silver aluminum ultrabook laptop',
    color: '#ECEEF2',
    textColor: '#0F172A',
  },
];

export const AURA_PLANS: AuraPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    referenceContributionNgn: 5000,
    dailyTaskRewardNgn: 250,
    investmentLine: 'Dangote Cement',
    ticker: 'DANGCEM',
    marketLabel: 'Nigerian equities',
    category: 'Large-cap industrial',
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/carousel_dangote_cement_1798716170550.jpg`,
    imageAlt: 'Industrial cement manufacturing silos at dusk representing Dangote Cement',
    summary: 'Entry membership tier centered on the Dangote Cement theme.',
    description:
      'Designed for members starting out with Nigeria’s largest cement and building-materials industrial line. Unlocks private daily video briefings, task-based earnings, referral spin access, and Tuesday/Thursday/Friday withdrawal applications.',
    coveredAssets: [
      'Dangote Cement (DANGCEM)',
      'West African construction & clinker demand',
      'Cement logistics & industrial capacity themes',
    ],
    benefits: [
      'Private daily narrated video briefing & check-in',
      'Task completion reward credited directly to your balance',
      'Referral prize wheel unlocked for you and referred active members',
      'Eligible for Tuesday, Thursday & Friday withdrawal applications',
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    referenceContributionNgn: 10000,
    dailyTaskRewardNgn: 500,
    investmentLine: 'MTN Nigeria',
    ticker: 'MTNN',
    marketLabel: 'Nigerian equities',
    category: 'Telecommunications',
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/carousel_mtn_nigeria_1798716170994.jpg`,
    imageAlt: 'Modern telecommunications office workspace in Lagos representing MTN Nigeria',
    summary: 'Balanced tier centered on Nigeria’s leading telecom network theme.',
    description:
      'Focused on Nigeria’s nationwide mobile data, fiber, and digital-connectivity infrastructure line. Includes dedicated telecom briefings, daily task rewards, mutual referral spins, and scheduled withdrawal access.',
    coveredAssets: [
      'MTN Nigeria (MTNN)',
      'Broadband, 5G tower & fiber infrastructure',
      'Mobile data & fintech ecosystem growth',
    ],
    benefits: [
      'Dedicated telecom narrated briefings shuffled daily',
      'Higher daily task reward credited upon completion',
      'Referral prize wheel access (+1 free spin per paid referral)',
      'Eligible for Tuesday, Thursday & Friday withdrawal applications',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    referenceContributionNgn: 20000,
    dailyTaskRewardNgn: 1000,
    investmentLine: 'Airtel Africa',
    ticker: 'AIRTELAFRI',
    marketLabel: 'Regional equities',
    category: 'Telecoms and mobile money',
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/carousel_airtel_africa_1798716171736.jpg`,
    imageAlt: 'Glass financial connectivity headquarters at twilight representing Airtel Africa',
    summary: 'Mid-tier membership paired with the Airtel Africa regional theme.',
    description:
      'Covers pan-African telecommunications and mobile-money services operating across 14 markets. Members receive regional market briefings, higher daily task earning potential, referral wheel spins, and scheduled withdrawal applications.',
    coveredAssets: [
      'Airtel Africa (AIRTELAFRI)',
      'Cross-border mobile money & payment rails',
      'Pan-African voice & enterprise data networks',
    ],
    benefits: [
      'Private regional telecom briefings & currency education',
      'Enhanced daily task earning credited to your member balance',
      'Referral prize wheel access (+1 free spin per paid referral)',
      'Eligible for Tuesday, Thursday & Friday withdrawal applications',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    referenceContributionNgn: 50000,
    dailyTaskRewardNgn: 2500,
    investmentLine: 'Tesla',
    ticker: 'TSLA',
    marketLabel: 'Global equities',
    category: 'Electric vehicles and energy',
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/carousel_tesla_ev_1798716172230.jpg`,
    imageAlt: 'Silver electric sedan inside a concrete and glass pavilion representing Tesla',
    summary: 'Growth-focused tier paired with global electric mobility and clean energy.',
    description:
      'Centered on global electric vehicles, grid-scale battery storage, and clean-energy manufacturing. Built for members seeking international sector exposure themes with elevated daily task earnings and full reward access.',
    coveredAssets: [
      'Tesla (TSLA)',
      'Electric vehicle & autonomous mobility ecosystem',
      'Grid-scale battery storage & clean energy generation',
    ],
    benefits: [
      'Private global EV & clean-energy narrated briefings',
      'Elevated daily task reward credited upon verified completion',
      'Referral prize wheel access (+1 free spin per paid referral)',
      'Eligible for Tuesday, Thursday & Friday withdrawal applications',
    ],
  },
  {
    id: 'elite',
    name: 'Elite',
    referenceContributionNgn: 100000,
    dailyTaskRewardNgn: 5000,
    investmentLine: 'Dangote IPO',
    ticker: 'IPO WATCH',
    marketLabel: 'Primary market theme',
    category: 'Industrial and refinery watch',
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/carousel_dangote_ipo_1798716172030.jpg`,
    imageAlt: 'West African coastal skyline and industrial refinery complex at dusk representing Dangote IPO',
    summary: 'Top membership tier following the Dangote IPO industrial watch theme.',
    description:
      'Our flagship tier built around West Africa’s landmark refinery, petrochemical, and industrial public-listing theme. Provides flagship task rewards, priority briefings, referral wheel rewards, and scheduled withdrawal windows.',
    coveredAssets: [
      'Dangote Refinery & Petrochemicals watch theme',
      'Dangote Cement & industrial energy supply chain',
      'Fertilizer & regional export infrastructure themes',
    ],
    benefits: [
      'Flagship industrial & primary-market narrated briefings',
      'Top daily task reward credited to your available balance',
      'Referral prize wheel access (+1 free spin per paid referral)',
      'Eligible for Tuesday, Thursday & Friday withdrawal applications',
    ],
  },
];

export const TASK_SLOTS: TaskSlot[] = [
  {
    id: 1,
    title: 'Slot 1 · Market Check',
    slotType: 'quiz',
    description: 'Watch this brief explainer on why investment values rise and fall before answering the question below.',
    videoUrl: `${import.meta.env.BASE_URL}videos/slot1-market-check.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/slot1-market-check-poster.jpg`,
    durationLabel: '0:16',
    quizQuestion: {
      prompt: 'Are market-linked investment returns identical every single day?',
      options: [
        'No — values can rise or fall, and losses are possible.',
        'Yes — every plan pays the exact same amount every day.',
      ],
      correctIndex: 0,
      explanation: 'Market performance fluctuates naturally and is never fixed.',
    },
  },
  {
    id: 2,
    title: 'Slot 2 · Membership Tiers',
    slotType: 'video_placeholder',
    description: 'Short walkthrough of Aura’s five membership tiers and featured market themes.',
    videoUrl: `${import.meta.env.BASE_URL}videos/slot2-membership-tiers.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/slot2-membership-tiers-poster.jpg`,
    durationLabel: '0:16',
  },
  {
    id: 3,
    title: 'Slot 3 · Ownership Literacy',
    slotType: 'quiz',
    description: 'Watch this short video explaining the difference between featured market themes and direct share ownership.',
    videoUrl: `${import.meta.env.BASE_URL}videos/slot3-ownership-literacy.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/slot3-ownership-literacy-poster.jpg`,
    durationLabel: '0:16',
    quizQuestion: {
      prompt: 'What does a featured company name on a membership card confirm by itself?',
      options: [
        'It automatically grants direct legal share ownership.',
        'Information only — separate agreements define actual ownership.',
      ],
      correctIndex: 1,
      explanation: 'Always review official terms to confirm ownership rights.',
    },
  },
  {
    id: 4,
    title: 'Slot 4 · Referral Rewards',
    slotType: 'video_placeholder',
    description: 'Briefing on mutual free spins and how item prizes are valued in cash equivalent.',
    videoUrl: `${import.meta.env.BASE_URL}videos/slot4-referral-rewards.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/slot4-referral-rewards-poster.jpg`,
    durationLabel: '0:16',
  },
  {
    id: 5,
    title: 'Slot 5 · Account Safety',
    slotType: 'quiz',
    description: 'Watch this safety briefing on protecting your banking details before answering the question below.',
    videoUrl: `${import.meta.env.BASE_URL}videos/slot5-account-safety.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}videos/slot5-account-safety-poster.jpg`,
    durationLabel: '0:16',
    quizQuestion: {
      prompt: 'Should any membership profile ever ask for your card PIN or bank login password?',
      options: [
        'No — never share card PINs, bank passwords, or OTPs.',
        'Yes — whenever requested to speed up payouts.',
      ],
      correctIndex: 0,
      explanation: 'Aura only ever needs basic contact information like your name, email, phone, and country.',
    },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-variable-returns',
    category: 'plans',
    question: 'Does Aura pay fixed daily earnings?',
    answer:
      'No. Investment performance is variable and not guaranteed. Values can rise or fall, and losses are possible. No plan automatically adds fixed daily earnings to your balance.',
  },
  {
    id: 'faq-raffle-spins',
    category: 'referrals',
    question: 'Where is the referral prize wheel and how do free spins work?',
    answer:
      'The referral prize wheel is available inside your member dashboard after signing in. When you refer a friend who belongs to an active investment line, both you and your friend each receive one free spin. The wheel displays both cash prizes and item prizes—items are never shipped and are always awarded as their cash equivalent.',
  },
  {
    id: 'faq-assets',
    category: 'plans',
    question: 'Does picking a plan mean I directly own shares in Dangote, MTN, Airtel, or Tesla?',
    answer:
      'No. The company names shown on the five membership tiers represent themes you can explore and track. They do not imply direct share ownership.',
  },
  {
    id: 'faq-profile-security',
    category: 'account',
    question: 'What information is saved in my profile?',
    answer:
      'Only your basic contact details: full name, email address, phone number, and country. We never ask for card PINs, BVNs, OTPs, or banking passwords.',
  },
  {
    id: 'faq-withdrawals',
    category: 'withdrawals',
    question: 'When are withdrawal windows scheduled?',
    answer:
      'Withdrawal applications are open every Tuesday, Thursday, and Friday (Nigeria time) from your available settled balance, with one request per window.',
  },
  {
    id: 'faq-general-availability',
    category: 'general',
    question: 'How do daily tasks and rewards work?',
    answer:
      'Select and activate a plan to unlock your private daily narrated video briefing. Completing each day’s lesson credits your task reward to your balance, and qualifying referrals unlock bonus prize wheel spins.',
  },
];

export interface SocialLinkItem {
  id: 'telegram' | 'whatsapp';
  label: string;
  url: string;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'telegram',
    label: 'Telegram',
    url: 'https://t.me/+4ZCEb0iELbA1N2M0',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    url: 'https://whatsapp.com/channel/0029VbEZBlr0wajpBUbg291n',
  },
];

export interface CommunityChannelItem {
  id: 'telegram' | 'whatsapp';
  name: string;
  handle: string;
  detail: string;
  url: string;
  ctaLabel: string;
}

export const COMMUNITY_CHANNELS: CommunityChannelItem[] = [
  {
    id: 'telegram',
    name: 'Telegram Community',
    handle: 'Official Telegram Group',
    detail: 'Join real-time announcements, daily task reminders, and member updates on Telegram.',
    url: 'https://t.me/+4ZCEb0iELbA1N2M0',
    ctaLabel: 'Join on Telegram',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Channel',
    handle: 'Official WhatsApp Updates',
    detail: 'Follow our verified WhatsApp channel for schedule alerts, payout window notices, and news.',
    url: 'https://whatsapp.com/channel/0029VbEZBlr0wajpBUbg291n',
    ctaLabel: 'Follow on WhatsApp',
  },
];

export type SocialTaskType = 'like_post' | 'comment_post' | 'create_post';
export type SocialPlatform = 'telegram' | 'whatsapp' | 'other';

export interface SocialTaskItem {
  id: SocialTaskType;
  title: string;
  rewardNgn: number;
  summary: string;
  instruction: string;
  platforms: SocialPlatform[];
  handlePlaceholder: string;
  proofPlaceholder: string;
  proofLabel: string;
  supportsCaptionCopy?: boolean;
}

export const SOCIAL_TASKS: SocialTaskItem[] = [
  {
    id: 'like_post',
    title: 'Like & react to today’s post',
    rewardNgn: 50,
    summary: 'Open our latest update on Telegram or WhatsApp and leave a like or reaction.',
    instruction:
      'Tap Telegram or WhatsApp below, react to the newest pinned or daily post, then enter your username/name and a quick note so our admin can verify it.',
    platforms: ['telegram', 'whatsapp'],
    handlePlaceholder: 'e.g. @yourhandle or WhatsApp name',
    proofPlaceholder: 'e.g. Reacted with thumbs-up on today’s announcement post',
    proofLabel: 'Which post did you like?',
  },
  {
    id: 'comment_post',
    title: 'Comment on a community post',
    rewardNgn: 100,
    summary: 'Join the conversation by leaving a helpful comment or reply on Telegram.',
    instruction:
      'Visit our Telegram community, reply thoughtfully to today’s topic or announcement, and submit your Telegram username plus a snippet of your comment.',
    platforms: ['telegram', 'other'],
    handlePlaceholder: 'e.g. @yourtelegram',
    proofPlaceholder: 'Paste your comment text or link to your reply',
    proofLabel: 'Your comment text or reply link',
  },
  {
    id: 'create_post',
    title: 'Make a post about Aura',
    rewardNgn: 150,
    summary: 'Share a short post with your referral link on Telegram, WhatsApp Status, or another social app.',
    instruction:
      'Copy the ready-made caption below (with your personal short link), post it to your timeline, WhatsApp Status, or social page, then paste your post link or describe where you posted it.',
    platforms: ['telegram', 'whatsapp', 'other'],
    handlePlaceholder: 'e.g. @yourhandle or account name',
    proofPlaceholder: 'Paste the public post URL (https://...) or describe your post/status',
    proofLabel: 'Post link or brief proof note',
    supportsCaptionCopy: true,
  },
];


