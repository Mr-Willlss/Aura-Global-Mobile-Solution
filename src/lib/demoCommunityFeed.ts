export type NigerianEthnicGroup = 'Yoruba' | 'Hausa' | 'Igbo' | 'Edo' | 'Efik/Ibibio';

export interface NamePool {
  group: NigerianEthnicGroup;
  firstNames: readonly string[];
  surnames: readonly string[];
  cities: readonly string[];
}

export interface DemoCommunityActivity {
  id: string;
  fullName: string;
  ethnicGroup: NigerianEthnicGroup;
  city: string;
  action: string;
  timeAgo: string;
}

/**
 * Strictly separated culturally matched Nigerian name pools.
 * A first name from one pool is ONLY ever paired with a surname from the SAME pool.
 * Total unique full names: (30*30) + (26*26) + (26*26) + (18*18) + (16*16) = 2,832.
 */
export const ETHNIC_NAME_POOLS: readonly NamePool[] = [
  {
    group: 'Yoruba',
    firstNames: [
      'Adebayo', 'Adeola', 'Adetokunbo', 'Adesola', 'Ayodeji',
      'Ayomide', 'Babajide', 'Boluwatife', 'Bukola', 'Damilola',
      'Folake', 'Folarin', 'Funmilayo', 'Gbenga', 'Kehinde',
      'Kemi', 'Mayowa', 'Morayo', 'Olawale', 'Olumide',
      'Oluwaseun', 'Opeyemi', 'Rotimi', 'Segun', 'Seyi',
      'Taiwo', 'Temitope', 'Titilayo', 'Tunde', 'Yewande',
    ],
    surnames: [
      'Adebisi', 'Adeyemi', 'Adesina', 'Adepoju', 'Adewale',
      'Agboola', 'Ajayi', 'Akinola', 'Akintola', 'Alabi',
      'Babatunde', 'Balogun', 'Fashola', 'Gbadamosi', 'Makinde',
      'Odunsi', 'Ojo', 'Okeleye', 'Ogunleye', 'Ogundele',
      'Ogunbiyi', 'Ogunmola', 'Oladipupo', 'Oladipo', 'Olaniyan',
      'Olatunji', 'Olowookere', 'Oluwole', 'Oyelaran', 'Solanke',
    ],
    cities: ['Lagos', 'Ibadan', 'Abeokuta', 'Akure', 'Osogbo', 'Ilorin', 'Ado-Ekiti'],
  },
  {
    group: 'Hausa',
    firstNames: [
      'Abubakar', 'Adamu', 'Aliyu', 'Amina', 'Aminu',
      'Bala', 'Binta', 'Garba', 'Habiba', 'Halima',
      'Haruna', 'Ibrahim', 'Idris', 'Ismaila', 'Kabiru',
      'Maryam', 'Musa', 'Nasiru', 'Rabiu', 'Sadiq',
      'Salisu', 'Shehu', 'Suleiman', 'Usman', 'Yakubu',
      'Zainab',
    ],
    surnames: [
      'Abdullahi', 'Alkali', 'Babangida', 'Bako', 'Bello',
      'Danjuma', 'Dauda', 'Dikko', 'Gambo', 'Hadejia',
      'Hassan', 'Inuwa', 'Jibril', 'Kazaure', 'Lawal',
      'Magaji', 'Maikudi', 'Maiwada', 'Mohammed', 'Murtala',
      'Mustapha', 'Nuhu', 'Sanusi', 'Shekarau', 'Tanko',
      'Yusuf',
    ],
    cities: ['Kano', 'Kaduna', 'Katsina', 'Sokoto', 'Zaria', 'Bauchi', 'Gusau'],
  },
  {
    group: 'Igbo',
    firstNames: [
      'Adaeze', 'Chiamaka', 'Chidi', 'Chidimma', 'Chinedu',
      'Chinonso', 'Chinyere', 'Chioma', 'Chukwudi', 'Chukwuemeka',
      'Emeka', 'Iheanacho', 'Ifeanyi', 'Ifunanya', 'Ikechukwu',
      'Kalu', 'Kelechi', 'Ngozi', 'Nnamdi', 'Nneka',
      'Obiora', 'Obinna', 'Ogechi', 'Onyeka', 'Uche',
      'Ugochukwu',
    ],
    surnames: [
      'Agu', 'Anyaoku', 'Anyanwu', 'Chukwu', 'Echefu',
      'Eze', 'Ezenwa', 'Ibe', 'Igwe', 'Iwobi',
      'Maduka', 'Mbanefo', 'Nduka', 'Njoku', 'Nwankwo',
      'Nwachukwu', 'Nwosu', 'Obi', 'Okafor', 'Okeke',
      'Okonkwo', 'Okorie', 'Onuoha', 'Orji', 'Umeh',
      'Uzoma',
    ],
    cities: ['Enugu', 'Owerri', 'Awka', 'Onitsha', 'Aba', 'Umuahia', 'Nsukka'],
  },
  {
    group: 'Edo',
    firstNames: [
      'Adesuwa', 'Aisosa', 'Efosa', 'Eghosa', 'Ehimen',
      'Enorense', 'Eseosa', 'Ikponmwosa', 'Ivie', 'Nosa',
      'Nosakhare', 'Oghosa', 'Osagie', 'Osaretin', 'Osaro',
      'Osaigbovo', 'Osayande', 'Osaze',
    ],
    surnames: [
      'Aigbe', 'Edigin', 'Egharevba', 'Ekhator', 'Erhunmwunsee',
      'Evbuomwan', 'Igbinedion', 'Imasuen', 'Obaseki', 'Odaro',
      'Ogiemwonyi', 'Ogieriakhi', 'Omoigui', 'Omoruyi', 'Osawe',
      'Osemwegie', 'Oviawe', 'Uwaifo',
    ],
    cities: ['Benin City', 'Ekpoma', 'Auchi', 'Uromi', 'Irrua'],
  },
  {
    group: 'Efik/Ibibio',
    firstNames: [
      'Anietie', 'Bassey', 'Edidiong', 'Effiong', 'Ekaette',
      'Ekanem', 'Eno', 'Imaobong', 'Inemesit', 'Itoro',
      'Mfon', 'Nsikak', 'Uduak', 'Uko', 'Unwana',
      'Utibe',
    ],
    surnames: [
      'Akpan', 'Archibong', 'Asuquo', 'Attah', 'Edet',
      'Ekpenyong', 'Ekpo', 'Essien', 'Etim', 'Eyoma',
      'Inyang', 'Ntekim', 'Obong', 'Okon', 'Udo',
      'Umoh',
    ],
    cities: ['Calabar', 'Uyo', 'Eket', 'Ikot Ekpene', 'Oron'],
  },
];

// Realistic in-app member activities paired with culturally matched Nigerian names.
const ACTIVITY_TEMPLATES: readonly string[] = [
  'completed today’s narrated video briefing',
  'answered the daily learning check correctly',
  'finished listening to their assigned briefing',
  'selected the Basic membership reference tier',
  'selected the Plus membership reference tier',
  'selected the Premium membership reference tier',
  'selected the Growth membership reference tier',
  'selected the Elite membership reference tier',
  'updated their member contact profile',
  'reviewed the investment risk disclosures',
  'read the Tuesday & Friday withdrawal schedule',
  'opened the Help Centre FAQ guide',
  'explored the Dangote Cement theme overview',
  'explored the MTN Nigeria theme overview',
  'explored the Airtel Africa theme overview',
  'explored the Tesla EV theme overview',
  'explored the Dangote IPO watch overview',
  'copied their personal referral invite link',
  'opened the referral prize wheel',
  'reviewed the privacy and account safety policy',
  'checked their daily progress checklist',
  'signed in to sync their dashboard across devices',
  'reviewed how market values fluctuate over time',
  'read the community principles guide',
  'compared all five membership tiers side by side',
  'completed account onboarding steps',
  'reviewed the member safety checklist',
  'visited their member dashboard overview',
];

const TIME_LABELS: readonly string[] = [
  'just now',
  '1m ago',
  '2m ago',
  '3m ago',
  '4m ago',
  '5m ago',
  '7m ago',
  '9m ago',
  '12m ago',
  '15m ago',
  '18m ago',
  '22m ago',
  '27m ago',
  '34m ago',
  '41m ago',
  '49m ago',
];

function hashNumber(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seedText: string): T[] {
  const arr = [...items];
  let s = hashNumber(seedText) || 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

let cachedAllActivities: DemoCommunityActivity[] | null = null;

/**
 * Generates all 2,832 unique, culturally matched Nigerian member activities.
 * First names and surnames are strictly drawn from the same ethnic group pool.
 */
export function buildAllDemoCommunityActivities(): readonly DemoCommunityActivity[] {
  if (cachedAllActivities) return cachedAllActivities;

  const entries: DemoCommunityActivity[] = [];
  let seq = 0;

  for (const pool of ETHNIC_NAME_POOLS) {
    for (let f = 0; f < pool.firstNames.length; f += 1) {
      const firstName = pool.firstNames[f];
      for (let s = 0; s < pool.surnames.length; s += 1) {
        const surname = pool.surnames[s];
        const fullName = `${firstName} ${surname}`;
        const h = hashNumber(`${pool.group}:${fullName}:${seq}`);
        const city = pool.cities[h % pool.cities.length];
        const action = ACTIVITY_TEMPLATES[(h >>> 4) % ACTIVITY_TEMPLATES.length];
        const timeAgo = TIME_LABELS[(h >>> 9) % TIME_LABELS.length];

        entries.push({
          id: `demo-act-${seq + 1}`,
          fullName,
          ethnicGroup: pool.group,
          city,
          action,
          timeAgo,
        });
        seq += 1;
      }
    }
  }

  cachedAllActivities = entries;
  return cachedAllActivities;
}

/**
 * Returns a shuffled copy of all 2,832 community activities seeded per session/day.
 */
export function getShuffledCommunityFeed(seedText: string): DemoCommunityActivity[] {
  return seededShuffle([...buildAllDemoCommunityActivities()], `community-feed:${seedText}`);
}

export const getShuffledDemoFeed = getShuffledCommunityFeed;

export const DEMO_COMMUNITY_COUNT = buildAllDemoCommunityActivities().length;
