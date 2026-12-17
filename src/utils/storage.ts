import {
  UserProfile,
  GameSettings,
  DailyQuest,
  LeaderboardEntry,
  ChatMessage,
  DuelPlayerInfo,
  INITIAL_SWORDS,
  INITIAL_ARMORS,
  INITIAL_COMMANDERS,
  MAX_PROFILE_NAME_LENGTH,
  computeArmyCombatPower,
} from '../types/game';
import { Language, L, getLocalizedSwordName, getLocalizedArmorName } from './i18n';

const STORAGE_KEYS = {
  PROFILE: 'imperiya_user_profile',
  SETTINGS: 'imperiya_settings',
  QUESTS: 'imperiya_daily_quests',
  CHAT: 'imperiya_global_chat',
};

// Uzbekistan Standard Time (Asia/Tashkent) is fixed UTC+5 year-round with no DST.
// Daily 08:00:00 UZT === 03:00:00 UTC simultaneously worldwide.
const DAY_MS = 86_400_000;
const RESET_UTC_MS = 3 * 3_600_000;

let serverClockOffsetMs = 0;

export function syncServerClockOffset(serverNowMs: number): void {
  if (typeof serverNowMs === 'number' && Number.isFinite(serverNowMs) && serverNowMs > 1_000_000_000_000) {
    serverClockOffsetMs = serverNowMs - Date.now();
  }
}

export function getSyncedNowMs(): number {
  return Date.now() + serverClockOffsetMs;
}

export interface UztCycleInfo {
  cycleIndex: number;
  cycleKey: string;
  nextResetAt: number;
  msRemaining: number;
}

export function getUztCycleInfo(nowMs: number = getSyncedNowMs()): UztCycleInfo {
  const cycleIndex = Math.floor((nowMs - RESET_UTC_MS) / DAY_MS);
  const nextResetAt = (cycleIndex + 1) * DAY_MS + RESET_UTC_MS;
  // Derive deterministic YYYY-MM-DD key corresponding to this UZT daily cycle
  const cycleKey = new Date(cycleIndex * DAY_MS + 12 * 3_600_000).toISOString().slice(0, 10);
  const msRemaining = Math.max(0, nextResetAt - nowMs);
  return { cycleIndex, cycleKey, nextResetAt, msRemaining };
}

export function getUztCycleKey(nowMs: number = getSyncedNowMs()): string {
  return getUztCycleInfo(nowMs).cycleKey;
}

export function getTodayDateStr(): string {
  return getUztCycleKey();
}

export function getNextUztResetCountdownStr(nowMs: number = getSyncedNowMs()): string {
  const { msRemaining } = getUztCycleInfo(nowMs);
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function applyXpGain(profile: UserProfile, deltaXp: number): { xp: number; level: number } {
  const nextXp = Math.max(0, (profile.xp || 0) + Math.max(0, Math.round(deltaXp)));
  const computedLevel = Math.floor(nextXp / 500) + 1;
  return {
    xp: nextXp,
    level: Math.max(profile.level || 1, computedLevel),
  };
}

export function generatePlayerCode(): string {
  return `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
}

export const DEFAULT_PROFILE: UserProfile = {
  id: 'user_' + Math.random().toString(36).substring(2, 9),
  playerCode: generatePlayerCode(),
  name: 'Jasur',
  armyName: 'Temir Qanot',
  armyBanner: '🦅',
  email: '',
  avatar: 'default',
  isGoogleLinked: false,
  isSignedIn: false,
  gold: 120,
  diamonds: 5,
  level: 1,
  xp: 0,
  totalWins: 0,
  winStreak: 0,
  multiplayerWins: 0,
  totalConquests: 0,
  lastDailyClaimTime: 0,
  lastDailyClaimCycle: -1,
  dailyStreak: 0,
  dailyMiniGameDate: getUztCycleKey(),
  dailyMiniGamePlays: 0,
  equippedSwordId: 'sword_wood',
  equippedArmorId: 'armor_leather',
  equippedCommanderId: 'hero_temur',
  selectedUnitType: 'swordsman',
  unlockedUnits: ['swordsman', 'pikeman', 'mace'],
  teamRoster: ['pikeman', 'pikeman', 'mace', 'swordsman', 'swordsman'],
  teamFormation: 'vanguard',
  teamMotto: 'Olmos intizom — mutlaq zafar!',
  inventory: ['sword_wood', 'armor_leather', 'hero_temur'],
  unlockedAbilities: ['temur_storm'],
  challengeLevel: 1,
  challengeBestCleared: 0,
  tempGoldGrant: null,
  appliedTempGrants: [],
};

export function applyAndReconcileTempGrant(profile: UserProfile, _now: number = Date.now()): UserProfile {
  const next = { ...profile };

  // Permanently revoke any previously issued 1,000,000 temporary gold grant and never auto-grant again
  if (next.tempGoldGrant) {
    next.gold = Math.max(DEFAULT_PROFILE.gold, next.gold - next.tempGoldGrant.amount);
    next.tempGoldGrant = null;
  }

  return next;
}

export function formatRemainingGrantTime(expiresAt: number, lang: Language, now: number = getSyncedNowMs()): string {
  const diffMs = Math.max(0, expiresAt - now);
  const totalMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return L(lang, {
    uz: `${hours}s ${mins}d`,
    en: `${hours}h ${mins}m`,
    ru: `${hours}ч ${mins}м`,
    tr: `${hours}s ${mins}dk`,
    kk: `${hours}сағ ${mins}мин`,
    ar: `${hours}س ${mins}د`,
  });
}

export function toDuelPlayerInfo(profile: UserProfile, ready = false, lang: Language = 'uz'): DuelPlayerInfo {
  const sword = INITIAL_SWORDS.find((s) => s.id === profile.equippedSwordId) || INITIAL_SWORDS[0];
  const armor = INITIAL_ARMORS.find((a) => a.id === profile.equippedArmorId) || INITIAL_ARMORS[0];
  const cmd = INITIAL_COMMANDERS.find((c) => c.id === profile.equippedCommanderId) || INITIAL_COMMANDERS[0];

  return {
    playerCode: profile.playerCode,
    name: profile.name,
    armyName: profile.armyName,
    armyBanner: profile.armyBanner,
    avatar: profile.avatar,
    level: profile.level,
    totalWins: profile.totalWins,
    commanderId: cmd.id,
    commanderName: cmd.name,
    commanderAvatar: cmd.avatar,
    commanderTitle: lang === 'uz' ? cmd.title : cmd.enTitle || cmd.title,
    attackBonus: cmd.attackBonus,
    defenseBonus: cmd.defenseBonus,
    speedBonus: cmd.speedBonus,
    swordId: sword.id,
    swordName: getLocalizedSwordName(lang, sword.id, sword.uzName, sword.name),
    swordDamage: sword.damage,
    swordColor: sword.color,
    armorId: armor.id,
    armorName: getLocalizedArmorName(lang, armor.id, armor.uzName, armor.name),
    armorDefense: armor.defense,
    armorColor: armor.color,
    teamFormation: profile.teamFormation || 'vanguard',
    teamRoster: profile.teamRoster?.length ? profile.teamRoster : DEFAULT_PROFILE.teamRoster,
    ready,
  };
}

export const DEFAULT_SETTINGS: GameSettings = {
  zoom: 1.0,
  soundEnabled: true,
  musicEnabled: true,
  volume: 0.75,
  musicVolume: 0.45,
  musicStyle: 'heroic',
  language: 'uz',
  autoReinforce: false,
  horsePace: 'standard',
  horseJump: 'normal',
  horseAutoGallop: false,
  defaultBowMode: 1,
};

const QUEST_DAILY_LOGIN: DailyQuest = {
  id: 'q_daily_login',
  title: 'Har kungi kirish sovgʻasi (10 ta oltin)',
  enTitle: 'Daily Login Bonus (10 Gold)',
  locTitles: {
    uz: 'Har kungi kirish sovgʻasi (08:00 UZT — 10 ta oltin)',
    en: 'Daily Login Bonus (08:00 UZT — 10 Gold)',
    ru: 'Ежедневный бонус входа (08:00 UZT — 10 золота)',
    tr: 'Günlük Giriş Ödülü (08:00 UZT — 10 Altın)',
    kk: 'Күнделікті кіру сыйлығы (08:00 UZT — 10 алтын)',
    ar: 'مكافأة الدخول اليومي (08:00 UZT — 10 ذهب)',
  },
  rewardGold: 10,
  progress: 1,
  target: 1,
  isCompleted: true,
  isClaimed: false,
};

const DAILY_ROTATION_POOL: DailyQuest[] = [
  {
    id: 'q_win_easy',
    title: '1 ta 1v1 oʻtloq jangida gʻalaba qozonish',
    enTitle: 'Win 1 Meadow 1v1 Battle',
    locTitles: {
      uz: '1 ta 1v1 oʻtloq jangida gʻalaba qozonish',
      en: 'Win 1 Meadow 1v1 Battle',
      ru: 'Победить в 1 бою 1v1 на лугу',
      tr: '1 adet 1v1 çayır savaşını kazan',
      kk: '1v1 жазық шайқасында 1 рет жеңіске жет',
      ar: 'فُز بمعركة 1 ضد 1 في المرج',
    },
    rewardGold: 10,
    progress: 0,
    target: 1,
    isCompleted: false,
    isClaimed: false,
  },
  {
    id: 'q_cannon_hits',
    title: "Zambarak mini-o'yinida jami 3 ta kema cho'ktirish",
    enTitle: 'Sink 3 warships in the Cannon Mini-Game',
    locTitles: {
      uz: "Zambarak mini-o'yinida jami 3 ta kema cho'ktirish",
      en: 'Sink 3 warships in the Cannon Mini-Game',
      ru: 'Потопить 3 корабля в мини-игре Пушка',
      tr: 'Top mini oyununda toplam 3 savaş gemisi batır',
      kk: 'Зеңбірек шағын ойынында 3 кемені батыр',
      ar: 'أغرق 3 سفن حربية في لعبة المدفع',
    },
    rewardGold: 15,
    progress: 0,
    target: 3,
    isCompleted: false,
    isClaimed: false,
  },
  {
    id: 'q_open_pack',
    title: "Do'kondan 1 ta quti ochish",
    enTitle: 'Open 1 pack from the Shop',
    locTitles: {
      uz: "Do'kondan 1 ta quti ochish",
      en: 'Open 1 pack from the Shop',
      ru: 'Открыть 1 набор в Магазине',
      tr: 'Mağazadan 1 paket aç',
      kk: 'Дүкеннен 1 бума аш',
      ar: 'افتح حزمة واحدة من المتجر',
    },
    rewardGold: 20,
    progress: 0,
    target: 1,
    isCompleted: false,
    isClaimed: false,
  },
  {
    id: 'q_exchange_diamond',
    title: "Ayirboshlash bo'limida oltinni 2 ta olmosga aylantirish",
    enTitle: 'Convert Gold into 2 Diamonds in Exchange',
    locTitles: {
      uz: "Ayirboshlash bo'limida oltinni 2 ta olmosga aylantirish",
      en: 'Convert Gold into 2 Diamonds in Exchange',
      ru: 'Обменять золото на 2 алмаза в Обменнике',
      tr: 'Takas bölümünde altını 2 elmasa çevir',
      kk: 'Айырбастау бөлімінде 2 алмас айырбаста',
      ar: 'حوّل الذهب إلى ألماستين في الصراف',
    },
    rewardGold: 15,
    progress: 0,
    target: 2,
    isCompleted: false,
    isClaimed: false,
  },
  {
    id: 'q_solo_slayer',
    title: 'Yakka jangda 15 ta raqib askarini yengish',
    enTitle: 'Defeat 15 rival soldiers in Solo battle',
    locTitles: {
      uz: 'Yakka jangda 15 ta raqib askarini yengish',
      en: 'Defeat 15 rival soldiers in Solo battle',
      ru: 'Победить 15 вражеских бойцов в бою',
      tr: 'Tekli savaşta 15 rakip askeri yen',
      kk: 'Шайқаста 15 қарсылас жауынгерді жең',
      ar: 'اهزم 15 جندياً من الخصوم في القتال',
    },
    rewardGold: 20,
    progress: 0,
    target: 15,
    isCompleted: false,
    isClaimed: false,
  },
  {
    id: 'q_skill_cast',
    title: "Jangda 5 marta maxsus qobiliyat (SPACE/F/R) ishlatish",
    enTitle: 'Trigger 5 Commander Battle Skills (SPACE/F/R)',
    locTitles: {
      uz: "Jangda 5 marta maxsus qobiliyat (SPACE/F/R) ishlatish",
      en: 'Trigger 5 Commander Battle Skills (SPACE/F/R)',
      ru: 'Применить 5 особых навыков в бою (SPACE/F/R)',
      tr: 'Savaşta 5 kez özel yetenek kullan (SPACE/F/R)',
      kk: 'Шайқаста 5 рет арнайы қабілет қолдан (SPACE/F/R)',
      ar: 'استخدم 5 مهارات قتالية خاصة في المعركة (SPACE/F/R)',
    },
    rewardGold: 16,
    progress: 0,
    target: 5,
    isCompleted: false,
    isClaimed: false,
  },
  {
    id: 'q_challenge_clear',
    title: "Chellenj rejimida kamida 1 ta bosqichni zabt etish",
    enTitle: 'Clear 1 Imperial Challenge stage',
    locTitles: {
      uz: 'Chellenj rejimida 1 ta bosqichni zabt etish',
      en: 'Clear 1 Imperial Challenge stage',
      ru: 'Пройти 1 этап в режиме Челлендж',
      tr: 'Meydan Okuma modunda 1 aşama geç',
      kk: 'Сынақ режимінде 1 кезеңді аяқта',
      ar: 'أكمل مرحلة واحدة في وضع التحدي',
    },
    rewardGold: 18,
    progress: 0,
    target: 1,
    isCompleted: false,
    isClaimed: false,
  },
];

const HARD_DIAMOND_TRIALS: DailyQuest[] = [
  {
    id: 'q_diamond_10',
    title: "Qiyin Shart I: Ketma-ket 3 ta 1v1 jangda g'alaba qozonish",
    enTitle: 'Hard Trial I: Win 3 consecutive 1v1 Meadow Battles',
    locTitles: {
      uz: "Qiyin Shart I: Ketma-ket 3 ta 1v1 jangda g'alaba qozonish",
      en: 'Hard Trial I: Win 3 consecutive 1v1 Meadow Battles',
      ru: 'Испытание I: Выиграть 3 боя 1v1 подряд',
      tr: 'Zor Görev I: Üst üste 3 adet 1v1 savaşı kazan',
      kk: 'Қиын Шарт I: Қатарынан 3 рет 1v1 шайқасын жең',
      ar: 'التحدي الصعب I: فُز بـ 3 معارك 1 ضد 1 متتالية',
    },
    rewardGold: 0,
    rewardDiamonds: 10,
    progress: 0,
    target: 3,
    isCompleted: false,
    isClaimed: false,
  },
  {
    id: 'q_diamond_15',
    title: "Qiyin Shart II: Qo'mondon zarbasi bilan 30 ta dushmanni yengish",
    enTitle: 'Hard Trial II: Defeat 30 rivals directly with Commander strikes',
    locTitles: {
      uz: "Qiyin Shart II: Qo'mondon zarbasi bilan 30 ta dushmanni yengish",
      en: 'Hard Trial II: Defeat 30 rivals directly with Commander strikes',
      ru: 'Испытание II: Победить 30 врагов ударами Командира',
      tr: 'Zor Görev II: Komutan vuruşlarıyla 30 düşman yen',
      kk: 'Қиын Шарт II: Қолбасшы соққысымен 30 жауды жең',
      ar: 'التحدي الصعب II: اهزم 30 عدواً بضربات القائد',
    },
    rewardGold: 0,
    rewardDiamonds: 15,
    progress: 0,
    target: 30,
    isCompleted: false,
    isClaimed: false,
  },
  {
    id: 'q_diamond_20',
    title: 'Qiyin Shart III: Qiyin yoki Imkonsiz rejimda 3 marta yutish',
    enTitle: 'Hard Trial III: Win 3 Battles on Hard or Impossible difficulty',
    locTitles: {
      uz: 'Qiyin Shart III: Qiyin yoki Imkonsiz rejimda 3 marta yutish',
      en: 'Hard Trial III: Win 3 Battles on Hard or Impossible difficulty',
      ru: 'Испытание III: Победить 3 раза на Сложном или Невозможном',
      tr: 'Zor Görev III: Zor veya İmkansız modda 3 kez kazan',
      kk: 'Қиын Шарт III: Қиын немесе Мүмкін емес деңгейде 3 рет жең',
      ar: 'التحدي الصعب III: فُز 3 مرات على الصعب أو المستحيل',
    },
    rewardGold: 0,
    rewardDiamonds: 20,
    progress: 0,
    target: 3,
    isCompleted: false,
    isClaimed: false,
  },
];

const ALL_QUEST_DEFS: DailyQuest[] = [QUEST_DAILY_LOGIN, ...DAILY_ROTATION_POOL, ...HARD_DIAMOND_TRIALS];

export function buildQuestsForCycle(cycleIndex: number, existingQuests?: DailyQuest[]): DailyQuest[] {
  // Always start with daily login + 5 deterministically rotated daily quests based on cycleIndex (same worldwide!)
  const poolLen = DAILY_ROTATION_POOL.length;
  const startIdx = ((cycleIndex % poolLen) + poolLen) % poolLen;
  const selectedDaily: DailyQuest[] = [
    { ...QUEST_DAILY_LOGIN, progress: 1, isCompleted: true, isClaimed: false },
  ];

  // Always keep core battles & mini-game accessible while rotating extra missions daily
  for (let i = 0; i < 5; i++) {
    const qDef = DAILY_ROTATION_POOL[(startIdx + i) % poolLen];
    selectedDaily.push({
      ...qDef,
      progress: 0,
      isCompleted: false,
      isClaimed: false,
    });
  }

  // Preserve ongoing multi-day progress on the 3 Hard Diamond Trials across daily 08:00 UZT resets
  const trials = HARD_DIAMOND_TRIALS.map((def) => {
    const prev = existingQuests?.find((q) => q.id === def.id);
    if (prev) {
      return {
        ...def,
        progress: Math.min(def.target, prev.progress || 0),
        isCompleted: Boolean(prev.isCompleted || (prev.progress || 0) >= def.target),
        isClaimed: Boolean(prev.isClaimed),
      };
    }
    return { ...def };
  });

  return [...selectedDaily, ...trials];
}

export const DEFAULT_QUESTS: DailyQuest[] = buildQuestsForCycle(getUztCycleInfo().cycleIndex);

export const AI_LEAGUE_CHAMPIONS: LeaderboardEntry[] = [
  { rank: 1, name: 'Sulton Mahmud', country: 'Samarqand', trophies: 3420, wins: 154, sword: 'Afsonaviy Zulfaqor Qilichi', armor: 'Samoviy Zafar Zirhi', commander: 'Napoleon Bonaparte' },
  { rank: 2, name: 'General Iskandar', country: 'Afina', trophies: 2980, wins: 129, sword: 'Afsonaviy Ekskalibur Qilichi', armor: 'Ajdaho Nafasi Zirhi', commander: 'Alexander the Great' },
  { rank: 3, name: 'Chingiz Elchisi', country: "O'rxon", trophies: 2440, wins: 98, sword: 'Napoleon Imperator Shashkasi', armor: 'Bronza Sovut', commander: 'Chingizxon' },
  { rank: 4, name: 'Sezar Legioni', country: 'Rim', trophies: 1850, wins: 74, sword: "Amir Temur Damask Tig'i", armor: 'Temir Ritsar Zirhi', commander: 'Julius Caesar' },
  { rank: 5, name: 'Alp Arslon', country: 'Istanbul', trophies: 1320, wins: 52, sword: 'Olmos qilich', armor: 'Charm Zirh', commander: 'Sulton Alp Arslon' },
  { rank: 6, name: 'Viking Ragnarr', country: 'Oslo', trophies: 840, wins: 31, sword: 'Mis qilich', armor: 'Charm Zirh', commander: 'Attila the Hun' },
];

export const INITIAL_LEADERBOARD = AI_LEAGUE_CHAMPIONS;

export function buildDynamicLeaderboard(profile: UserProfile, lang: Language): {
  entries: LeaderboardEntry[];
  playerRank: number;
  playerScore: number;
} {
  const power = computeArmyCombatPower(profile);
  const playerScore = Math.max(
    0,
    Math.round(
      (profile.totalWins || 0) * 45 +
        (profile.challengeBestCleared || 0) * 25 +
        (profile.multiplayerWins || 0) * 80 +
        (profile.totalConquests || 0) * 3 +
        power.totalPower * 0.25
    )
  );
  const sword = INITIAL_SWORDS.find((s) => s.id === profile.equippedSwordId) || INITIAL_SWORDS[0];
  const armor = INITIAL_ARMORS.find((a) => a.id === profile.equippedArmorId) || INITIAL_ARMORS[0];
  const cmd = INITIAL_COMMANDERS.find((c) => c.id === profile.equippedCommanderId) || INITIAL_COMMANDERS[0];

  const playerEntry: LeaderboardEntry = {
    rank: 0,
    name: `${profile.name} (${profile.armyName})`,
    country: profile.playerCode,
    trophies: playerScore,
    wins: profile.totalWins || 0,
    sword: getLocalizedSwordName(lang, sword.id, sword.uzName, sword.name),
    armor: getLocalizedArmorName(lang, armor.id, armor.uzName, armor.name),
    commander: cmd.name,
    isPlayer: true,
  };

  const combined = [...AI_LEAGUE_CHAMPIONS.map((e) => ({ ...e })), playerEntry]
    .sort((a, b) => b.trophies - a.trophies || b.wins - a.wins)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

  const playerRank = combined.find((e) => e.isPlayer)?.rank || combined.length;
  return { entries: combined, playerRank, playerScore };
}

export const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'sys_1',
    channel: 'global',
    sender: 'Imperiya Xabarchisi',
    text: "⚔️ Global sarkardalar tarmog'i tayyor! ID kodingiz bilan 1v1 duelga chorlang.",
    time: '12:00',
    flag: '👑',
    isSystem: true,
  },
];

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (raw) {
      const parsed = JSON.parse(raw);
      const merged: UserProfile = { ...DEFAULT_PROFILE, ...parsed };
      if (!merged.playerCode || !/^EMP-\d{4}$/.test(merged.playerCode)) {
        merged.playerCode = generatePlayerCode();
      }
      if (!merged.name || merged.name === 'Amir Temur Vorisi') {
        merged.name = DEFAULT_PROFILE.name;
      }
      merged.name = merged.name.trim().slice(0, MAX_PROFILE_NAME_LENGTH) || DEFAULT_PROFILE.name;
      if (!merged.armyName) merged.armyName = DEFAULT_PROFILE.armyName;
      if (!merged.armyBanner) merged.armyBanner = DEFAULT_PROFILE.armyBanner;
      if (!merged.avatar || merged.avatar === '🛡️') {
        merged.avatar = 'default';
      }
      if (typeof merged.diamonds !== 'number') merged.diamonds = DEFAULT_PROFILE.diamonds;
      if (!Array.isArray(merged.unlockedUnits) || merged.unlockedUnits.length === 0) {
        merged.unlockedUnits = ['swordsman'];
      }
      if (!Array.isArray(merged.teamRoster) || merged.teamRoster.length !== 5) {
        merged.teamRoster = DEFAULT_PROFILE.teamRoster;
      }
      const validFormations = ['vanguard', 'phalanx', 'wedge', 'crescent', 'testudo', 'echelon'];
      if (!validFormations.includes(merged.teamFormation)) merged.teamFormation = 'vanguard';
      if (!merged.teamMotto) merged.teamMotto = DEFAULT_PROFILE.teamMotto;
      if (!merged.selectedUnitType) merged.selectedUnitType = 'swordsman';
      const uztKey = getUztCycleKey();
      if (merged.dailyMiniGameDate !== uztKey) {
        merged.dailyMiniGameDate = uztKey;
        merged.dailyMiniGamePlays = 0;
      }
      if (typeof merged.challengeLevel !== 'number' || merged.challengeLevel < 1) {
        merged.challengeLevel = 1;
      }
      merged.challengeLevel = Math.min(150, Math.floor(merged.challengeLevel));
      if (typeof merged.challengeBestCleared !== 'number' || merged.challengeBestCleared < 0) {
        merged.challengeBestCleared = 0;
      }
      merged.challengeBestCleared = Math.min(150, Math.floor(merged.challengeBestCleared));
      if (typeof merged.lastDailyClaimCycle !== 'number') {
        merged.lastDailyClaimCycle = merged.lastDailyClaimTime ? getUztCycleInfo(merged.lastDailyClaimTime).cycleIndex : -1;
      }
      merged.email = '';
      return applyAndReconcileTempGrant(merged);
    }
  } catch (e) {
    console.error('Failed to load profile', e);
  }
  return applyAndReconcileTempGrant(DEFAULT_PROFILE);
}

export function saveProfile(profile: UserProfile): void {
  try {
    const sanitized: UserProfile = {
      ...profile,
      name: (profile.name || DEFAULT_PROFILE.name).trim().slice(0, MAX_PROFILE_NAME_LENGTH) || DEFAULT_PROFILE.name,
    };
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(sanitized));
  } catch (e) {
    console.error('Failed to save profile', e);
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      delete parsed.graphicsQuality;
      const validLangs: Language[] = ['uz', 'en', 'ru', 'tr', 'kk', 'ar'];
      if (!validLangs.includes(parsed.language)) parsed.language = 'uz';
      const validStyles = ['heroic', 'march', 'calm', 'steppe', 'siege'];
      if (!validStyles.includes(parsed.musicStyle)) parsed.musicStyle = 'heroic';
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (e) {
    console.error('Failed to load settings', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

interface StoredQuestsPayload {
  cycleKey: string;
  quests: DailyQuest[];
}

export function loadQuests(): DailyQuest[] {
  const { cycleIndex, cycleKey } = getUztCycleInfo();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUESTS);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredQuestsPayload | DailyQuest[];
      const savedCycleKey = Array.isArray(parsed) ? '' : parsed.cycleKey;
      const savedList = Array.isArray(parsed) ? parsed : parsed.quests || [];

      if (savedCycleKey === cycleKey && savedList.length > 0) {
        // Rehydrate metadata & 6-language localized titles onto saved progress
        return savedList.map((savedItem) => {
          const def = ALL_QUEST_DEFS.find((d) => d.id === savedItem.id);
          return def
            ? {
                ...def,
                ...savedItem,
                title: def.title,
                enTitle: def.enTitle,
                locTitles: def.locTitles,
                rewardGold: def.rewardGold,
                rewardDiamonds: def.rewardDiamonds,
                target: def.target,
              }
            : savedItem;
        });
      }

      // Daily rollover at 08:00 UZT: reset daily gold quests & generate today's global rotation, keeping trials
      const fresh = buildQuestsForCycle(cycleIndex, savedList);
      saveQuests(fresh);
      return fresh;
    }
  } catch (e) {
    console.error('Failed to load quests', e);
  }
  const initial = buildQuestsForCycle(cycleIndex);
  saveQuests(initial);
  return initial;
}

export function saveQuests(quests: DailyQuest[]): void {
  try {
    const payload: StoredQuestsPayload = {
      cycleKey: getUztCycleKey(),
      quests,
    };
    localStorage.setItem(STORAGE_KEYS.QUESTS, JSON.stringify(payload));
  } catch (e) {
    console.error('Failed to save quests', e);
  }
}

export function loadChat(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHAT);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load chat', e);
  }
  return INITIAL_CHAT;
}

export function saveChat(chat: ChatMessage[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(chat.slice(-80)));
  } catch (e) {
    console.error('Failed to save chat', e);
  }
}
