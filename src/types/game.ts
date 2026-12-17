import { Language, LocalizedTuple, L } from '../utils/i18n';

export type DifficultyMode = 'easy' | 'normal' | 'hard' | 'impossible' | 'multiplayer' | 'challenge';

export type ChallengeSpecialType = 'none' | 'time_blitz' | 'pure_steel' | 'titan_siege';

export type TroopUnitType = 'swordsman' | 'mace' | 'pikeman' | 'archer' | 'knight' | 'cavalry';

export type TeamFormation = 'vanguard' | 'phalanx' | 'wedge' | 'crescent' | 'testudo' | 'echelon';

export interface TeamFormationMeta {
  id: TeamFormation;
  icon: string;
  accent: string;
  title: LocalizedTuple;
  badge: LocalizedTuple;
  desc: LocalizedTuple;
  atkMult: number;
  defMult: number;
  spdMult: number;
  hpMult: number;
  moraleBonus: number; // extra morale regen per second
  /** 5 tactical slot coordinates inside SVG field (width 240, height 136), player side */
  previewSlots: [number, number][];
}

export const TEAM_FORMATIONS: TeamFormationMeta[] = [
  {
    id: 'vanguard',
    icon: '⚔️',
    accent: '#ef4444',
    title: {
      uz: 'Oltin Qanot Safi',
      en: 'Vanguard Line',
      ru: 'Линия Авангарда',
      tr: 'Öncü Hat Dizilişi',
      kk: 'Алдыңғы Сап',
      ar: 'خط الطليعة',
    },
    badge: {
      uz: '+10% Hujum · +5% Tezlik',
      en: '+10% ATK · +5% SPD',
      ru: '+10% Атака · +5% Скор.',
      tr: '+%10 Saldırı · +%5 Hız',
      kk: '+10% Шабуыл · +5% Жылд.',
      ar: '+10% هجوم · +5% سرعة',
    },
    desc: {
      uz: "Keng hujum fronti: sarkardani markazda qo'llab-quvvatlab tezkor bosim o'tkazadi.",
      en: 'Wide balanced battle line flanking the commander for steady aggressive pressure.',
      ru: 'Широкий боевой фронт по краям от командира для уверенного натиска.',
      tr: 'Komutanın iki yanında dengeli ve agresif geniş savaş hattı.',
      kk: 'Қолбасшының екі жағынан кең шабуыл шебін құрады.',
      ar: 'خط قتال متوازن حول القائد لضغط هجومي مستمر.',
    },
    atkMult: 1.1,
    defMult: 1.0,
    spdMult: 1.05,
    hpMult: 1.0,
    moraleBonus: 0.4,
    previewSlots: [
      [158, 22],
      [158, 44],
      [164, 68],
      [158, 92],
      [158, 114],
    ],
  },
  {
    id: 'phalanx',
    icon: '🛡️',
    accent: '#38bdf8',
    title: {
      uz: 'Temir Devor (Falanga)',
      en: 'Iron Phalanx',
      ru: 'Железная Фаланга',
      tr: 'Demir Falanks',
      kk: 'Темір Фаланга',
      ar: 'السلامية الحديدية',
    },
    badge: {
      uz: '+18% Jon · +15% Mudofaa',
      en: '+18% HP · +15% DEF',
      ru: '+18% HP · +15% Защита',
      tr: '+%18 Can · +%15 Savunma',
      kk: '+18% HP · +15% Қорғаныс',
      ar: '+18% صحة · +15% دفاع',
    },
    desc: {
      uz: "Qo'sh qator zich qalqon devori: raqib zarbasini sindirib uzoq bardosh beradi.",
      en: 'Double-layered shield wall engineered to absorb heavy charges and outlast enemies.',
      ru: 'Двухрядная стена щитов, сдерживающая лобовые атаки и кавалерию.',
      tr: 'Ağır hücumları karşılayan çift sıralı sarsılmaz kalkan duvarı.',
      kk: 'Ауыр соққыларға төтеп беретін қос қатарлы қалқан қабырғасы.',
      ar: 'جدار دروع مزدوج لامتصاص الصدمات والصمود الطويل.',
    },
    atkMult: 0.96,
    defMult: 1.15,
    spdMult: 0.92,
    hpMult: 1.18,
    moraleBonus: 0.3,
    previewSlots: [
      [168, 30],
      [168, 68],
      [168, 106],
      [142, 48],
      [142, 88],
    ],
  },
  {
    id: 'wedge',
    icon: '🔱',
    accent: '#f59e0b',
    title: {
      uz: 'Pona (V-Zarba) Safi',
      en: 'Spearhead Wedge',
      ru: 'Ударный Клин',
      tr: 'Mızrak Ucu (Kama)',
      kk: 'Соққы Сынасы',
      ar: 'رأس الرمح',
    },
    badge: {
      uz: '+16% Hujum · +12% Tezlik',
      en: '+16% ATK · +12% SPD',
      ru: '+16% Атака · +12% Скор.',
      tr: '+%16 Saldırı · +%12 Hız',
      kk: '+16% Шабуыл · +12% Жылд.',
      ar: '+16% هجوم · +12% سرعة',
    },
    desc: {
      uz: "O'tkir uchburchak hujum ponasi: dushman markazini chaqmoq tezligida yorib o'tadi.",
      en: 'Sharp spearhead triangle designed to pierce straight through enemy centers.',
      ru: 'Острый треугольный клин для прорыва центра вражеского строя на скорости.',
      tr: 'Düşman merkezini hızla yaran keskin kama hücum düzeni.',
      kk: 'Қарсылас ортасын лезде жарып өтетін үшбұрышты сына сабы.',
      ar: 'تشكيل مثلثي حاد لاختراق قلب جيش الخصم بسرعة.',
    },
    atkMult: 1.16,
    defMult: 0.95,
    spdMult: 1.12,
    hpMult: 1.0,
    moraleBonus: 0.5,
    previewSlots: [
      [184, 68],
      [160, 46],
      [160, 90],
      [134, 24],
      [134, 112],
    ],
  },
  {
    id: 'crescent',
    icon: '🌙',
    accent: '#a855f7',
    title: {
      uz: 'Turan Yarim Oy (Qamal)',
      en: 'Turon Crescent',
      ru: 'Полумесяц Турана',
      tr: 'Turan Hilal Taktiği',
      kk: 'Тұран Жарты Айы',
      ar: 'تكتيك الهلال',
    },
    badge: {
      uz: '+12% Hujum · +14% Tezlik · +Morale',
      en: '+12% ATK · +14% SPD · +Morale',
      ru: '+12% Атака · +14% Скор.',
      tr: '+%12 Saldırı · +%14 Hız · Moral',
      kk: '+12% Шабуыл · +14% Жылд.',
      ar: '+12% هجوم · +14% سرعة',
    },
    desc: {
      uz: "Afsonaviy Turon hilol taktikasi: qanotlarni oldinga chiqarib raqibni qurshovga oladi.",
      en: 'Classic steppe crescent pincer pulling enemies inward before snapping shut on the flanks.',
      ru: 'Легендарный степной полумесяц: выдвинутые фланги берут врага в клещи.',
      tr: 'Kanatları öne çıkarıp düşmanı merkeze çekerek kuşatan tarihi Hilal taktiği.',
      kk: 'Қос қанатты алға шығарып, жауды қоршауға алатын тарихи Жарты Ай әдісі.',
      ar: 'تكتيك الهلال التاريخي لتطويق الأجنحة وسحق العدو.',
    },
    atkMult: 1.12,
    defMult: 1.04,
    spdMult: 1.14,
    hpMult: 1.04,
    moraleBonus: 0.9,
    previewSlots: [
      [178, 18],
      [178, 118],
      [158, 36],
      [158, 100],
      [136, 68],
    ],
  },
  {
    id: 'testudo',
    icon: '🐢',
    accent: '#10b981',
    title: {
      uz: 'Toshbaqa Qalqon (Testudo)',
      en: 'Imperial Testudo',
      ru: 'Черепаха (Тестудо)',
      tr: 'İmparatorluk Testudo',
      kk: 'Тасбақа Қалқаны',
      ar: 'تشكيل السلحفاة',
    },
    badge: {
      uz: '+24% Jon · +22% Mudofaa',
      en: '+24% HP · +22% DEF',
      ru: '+24% HP · +22% Защита',
      tr: '+%24 Can · +%22 Savunma',
      kk: '+24% HP · +22% Қорғаныс',
      ar: '+24% صحة · +22% دفاع',
    },
    desc: {
      uz: "Qalin halqa mudofaa: kamon o'qlari va og'ir otliq zarbalaridan qo'mondonni asraydi.",
      en: 'Fortified compact shell blocking arrow storms and heavy cavalry breakthroughs.',
      ru: 'Плотная броневая коробка, защищающая от града стрел и прорыва конницы.',
      tr: 'Ok yağmurunu ve ağır süvari hücumunu durduran sıkı kale düzeni.',
      kk: 'Садақ оғы мен ауыр атты әскер соққысын қайтаратын тығыз сауыт сабы.',
      ar: 'تشكيل دفاعي متراص يصد السهام وهجمات الفرسان.',
    },
    atkMult: 0.94,
    defMult: 1.22,
    spdMult: 0.88,
    hpMult: 1.24,
    moraleBonus: 0.6,
    previewSlots: [
      [164, 48],
      [164, 88],
      [138, 42],
      [138, 94],
      [148, 68],
    ],
  },
  {
    id: 'echelon',
    icon: '⚡',
    accent: '#ec4899',
    title: {
      uz: "Qiyshiq Bosqich (Eshelon)",
      en: 'Oblique Echelon',
      ru: 'Косой Эшелон',
      tr: 'Eğik Kademeli Saf',
      kk: 'Қиғаш Эшелон',
      ar: 'الصف المائل',
    },
    badge: {
      uz: '+14% Hujum · +10% Tezlik · +Morale',
      en: '+14% ATK · +10% SPD · +Morale',
      ru: '+14% Атака · +10% Скор.',
      tr: '+%14 Saldırı · +%10 Hız · Moral',
      kk: '+14% Шабуыл · +10% Жылд.',
      ar: '+14% هجوم · +10% سرعة',
    },
    desc: {
      uz: "Bosqichma-bosqich qiyshiq zarba: har to'lqin raqibning zaif burchagini bosib oladi.",
      en: 'Staggered diagonal assault concentrating force onto one overwhelmed rival flank.',
      ru: 'Ступенчатый диагональный удар для разгрома одного фланга соперника за другим.',
      tr: 'Kademeli çapraz saldırı ile rakibin tek kanadını ezici güçle çökertir.',
      kk: 'Сатылы қиғаш шабуыл арқылы қарсыластың әлсіз қанатын күйретеді.',
      ar: 'هجوم قطري متدرج يركز القوة على أضعف أجنحة الخصم.',
    },
    atkMult: 1.14,
    defMult: 1.02,
    spdMult: 1.1,
    hpMult: 1.05,
    moraleBonus: 0.75,
    previewSlots: [
      [182, 22],
      [166, 45],
      [150, 68],
      [134, 91],
      [118, 114],
    ],
  },
];

export function getTeamFormationMeta(id?: TeamFormation): TeamFormationMeta {
  return TEAM_FORMATIONS.find((f) => f.id === id) || TEAM_FORMATIONS[0];
}

export type MusicStyle = 'heroic' | 'march' | 'calm' | 'steppe' | 'siege';

export type ChatChannel = 'global' | 'alliance' | 'duels';

export const DIAMOND_TO_GOLD_RATE = 10; // 1 Diamond = 10 Gold coins
export const MAX_PROFILE_NAME_LENGTH = 14;

export interface TroopUnitDef {
  id: TroopUnitType;
  name: string;
  uzName: string;
  diamondCost: number;
  moraleCost: number;
  hp: number;
  damage: number;
  speed: number;
  range: number;
  deployCooldownSec: number;
  squadSize: number;
  icon: string;
  color: string;
  description: string;
  enDescription: string;
}

export const TROOP_UNITS: TroopUnitDef[] = [
  {
    id: 'swordsman',
    name: 'Meadow Swordsman',
    uzName: 'Piyoda Qilichboz',
    diamondCost: 0,
    moraleCost: 15,
    hp: 105,
    damage: 16,
    speed: 3.15,
    range: 1.45,
    deployCooldownSec: 3,
    squadSize: 3,
    icon: '⚔️',
    color: '#0284c7',
    description: "Boshlang'ich qilich va qalqonli piyoda askarlar otryadi (3 ta jangchi).",
    enDescription: 'Starter sword-and-shield infantry squad (3 warriors).',
  },
  {
    id: 'mace',
    name: 'Mace Bringer',
    uzName: 'Gurzili Bahodir',
    diamondCost: 25,
    moraleCost: 20,
    hp: 145,
    damage: 27,
    speed: 2.85,
    range: 1.55,
    deployCooldownSec: 4,
    squadSize: 3,
    icon: '🔨',
    color: '#ea580c',
    description: "Qo'lida og'ir tikanli gurzi ko'targan zirh sindiruvchi jangchilar otryadi (3 ta).",
    enDescription: 'Armor-crushing heavy warriors wielding spiked war maces (3 fighters).',
  },
  {
    id: 'pikeman',
    name: 'Heavy Pikeman',
    uzName: "Og'ir Nayzachi",
    diamondCost: 35,
    moraleCost: 22,
    hp: 165,
    damage: 23,
    speed: 2.75,
    range: 2.15,
    deployCooldownSec: 4,
    squadSize: 3,
    icon: '🔱',
    color: '#0d9488',
    description: "Uzun nayzali va chidamli jangchilar. Otliqlarga qarshi kuchli zarba beradi.",
    enDescription: 'Long-reach armored pikemen with high durability.',
  },
  {
    id: 'archer',
    name: 'Royal Archer',
    uzName: 'Qirollik Kamonchisi',
    diamondCost: 45,
    moraleCost: 22,
    hp: 85,
    damage: 22,
    speed: 2.9,
    range: 9.8,
    deployCooldownSec: 4,
    squadSize: 3,
    icon: '🏹',
    color: '#16a34a',
    description: "Uzoq masofadan dushmanlarga o'q yomg'iri yog'diruvchi mergan kamonchilar.",
    enDescription: 'Ranged marksmen firing volleys from across the meadow.',
  },
  {
    id: 'knight',
    name: 'Ironclad Knight',
    uzName: 'Temir Zirhli Ritsar',
    diamondCost: 75,
    moraleCost: 26,
    hp: 250,
    damage: 34,
    speed: 2.55,
    range: 1.65,
    deployCooldownSec: 5,
    squadSize: 2,
    icon: '🛡️',
    color: '#6366f1',
    description: "Qalin po'lat zirhli saralangan ritsarlar. Front chizig'ini yorib o'tadi.",
    enDescription: 'Heavily plated frontline knights that crush rival shields.',
  },
  {
    id: 'cavalry',
    name: 'Elite War Cavalry',
    uzName: 'Saralangan Otliq Gvardiya',
    diamondCost: 120,
    moraleCost: 34,
    hp: 225,
    damage: 38,
    speed: 5.2,
    range: 1.85,
    deployCooldownSec: 6,
    squadSize: 2,
    icon: '🐎',
    color: '#d97706',
    description: "Tezkor jangovar otlarda dushman saflarini yorib kiruvchi elita otliqlar.",
    enDescription: 'Fast armored horsemen charging deep into enemy ranks.',
  },
];

export interface WeaponItem {
  id: string;
  name: string;
  uzName: string;
  damage: number;
  cost: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  color: string;
  description: string;
  enDescription?: string;
  isUnlocked?: boolean;
  type: 'sword';
}

export interface ArmorItem {
  id: string;
  name: string;
  uzName: string;
  defense: number;
  cost: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  color: string;
  description: string;
  enDescription?: string;
  isUnlocked?: boolean;
  type: 'armor';
}

export interface CommanderHero {
  id: string;
  name: string;
  title: string;
  enTitle?: string;
  avatar: string;
  attackBonus: number;
  defenseBonus: number;
  speedBonus: number;
  cost: number;
  isUnlocked?: boolean;
  lore: string;
  enLore?: string;
}

export interface CountryNode {
  id: string;
  name: string;
  uzName: string;
  flag: string;
  color: string;
  position: [number, number, number];
  radius: number;
  population: number;
  maxPopulation: number;
  growthRate: number;
  owner: 'player' | 'enemy1' | 'enemy2' | 'enemy3' | 'neutral';
  neighbors: string[];
  castleLevel: number;
  capital: string;
}

export interface TroopMarch {
  id: string;
  fromId: string;
  toId: string;
  fromPos: [number, number, number];
  toPos: [number, number, number];
  count: number;
  owner: 'player' | 'enemy1' | 'enemy2' | 'enemy3' | 'neutral';
  progress: number;
  speed: number;
  damageMultiplier: number;
  color: string;
}

export type FormationStance = 'charge' | 'follow' | 'hold' | 'flank' | 'skirmish' | 'rally';

export type BattleWeather = 'sunny' | 'rain' | 'sunset';

export const COMMANDER_SKIN_IMAGE = '/assets/aistudio/image_b415a7a4.png';

export interface BattleSnapshot {
  playerCommanderHp: number;
  playerCommanderMaxHp: number;
  enemyCommanderHp: number;
  enemyCommanderMaxHp: number;
  playerActiveUnits: number;
  enemyActiveUnits: number;
  playerReserves: number;
  enemyReserves: number;
  playerKills: number;
  commanderKills: number;
  enemyWave: number;
  enemyTotalWaves: number;
  moraleEnergy: number;
  rageEnergy: number;
  overdriveActive: boolean;
  warHornActive: boolean;
  stance: FormationStance;
  comboCount: number;
  weather: BattleWeather;
  relicPos: [number, number] | null;
  challengeLevel?: number;
  challengeTimeLeft?: number | null;
  challengeSpecial?: ChallengeSpecialType;
  minimapData: {
    playerCmd: [number, number];
    enemyCmd: [number, number];
    playerUnits: [number, number][];
    enemyUnits: [number, number][];
  };
}

export interface DailyQuest {
  id: string;
  title: string;
  enTitle?: string;
  locTitles?: Partial<Record<Language, string>>;
  rewardGold: number;
  rewardDiamonds?: number;
  progress: number;
  target: number;
  isCompleted: boolean;
  isClaimed: boolean;
}

export interface TemporaryGoldGrant {
  id: string;
  amount: number;
  grantedAt: number;
  expiresAt: number;
}

export const TEMP_MILLION_GRANT_ID = 'temp_1m_24h_20261121';
export const TEMP_MILLION_GRANT_AMOUNT = 1_000_000;
export const TEMP_MILLION_GRANT_DURATION_MS = 24 * 60 * 60 * 1000;

export interface UserProfile {
  id: string;
  playerCode: string;
  name: string;
  armyName: string;
  armyBanner: string;
  email: string;
  avatar: string;
  isGoogleLinked: boolean;
  isSignedIn?: boolean;
  gold: number;
  diamonds: number;
  level: number;
  xp: number;
  totalWins: number;
  winStreak: number;
  multiplayerWins: number;
  totalConquests: number;
  lastDailyClaimTime: number;
  lastDailyClaimCycle?: number;
  dailyStreak: number;
  dailyMiniGameDate: string;
  dailyMiniGamePlays: number;
  equippedSwordId: string;
  equippedArmorId: string;
  equippedCommanderId: string;
  selectedUnitType: TroopUnitType;
  unlockedUnits: TroopUnitType[];
  teamRoster: TroopUnitType[];
  teamFormation: TeamFormation;
  teamMotto: string;
  inventory: string[];
  unlockedAbilities: string[];
  challengeLevel: number;
  challengeBestCleared: number;
  tempGoldGrant?: TemporaryGoldGrant | null;
  appliedTempGrants?: string[];
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  country: string;
  trophies: number;
  wins: number;
  sword: string;
  armor: string;
  commander: string;
  isPlayer?: boolean;
}

export interface ChatMessage {
  id: string;
  channel: ChatChannel;
  sender: string;
  playerCode?: string;
  commanderName?: string;
  swordName?: string;
  senderRole?: 'commander' | 'general' | 'player';
  text: string;
  time: string;
  flag?: string;
  isSystem?: boolean;
  replyTo?: {
    id: string;
    sender: string;
    text: string;
  };
  reactions?: Record<string, string[]>;
  duelRoomId?: string;
}

export interface OnlinePlayerSummary {
  playerCode: string;
  name: string;
  armyName: string;
  armyBanner: string;
  level: number;
  commanderName: string;
  swordName: string;
  inDuel: boolean;
}

export interface DuelPlayerInfo {
  playerCode: string;
  name: string;
  armyName: string;
  armyBanner: string;
  avatar: string;
  level: number;
  totalWins: number;
  commanderId: string;
  commanderName: string;
  commanderAvatar: string;
  commanderTitle: string;
  attackBonus: number;
  defenseBonus: number;
  speedBonus: number;
  swordId: string;
  swordName: string;
  swordDamage: number;
  swordColor: string;
  armorId: string;
  armorName: string;
  armorDefense: number;
  armorColor: string;
  teamFormation: TeamFormation;
  teamRoster: TroopUnitType[];
  ready: boolean;
}

export interface DuelRoomState {
  roomId: string;
  status: 'waiting' | 'countdown' | 'active' | 'finished';
  countdown: number;
  host: DuelPlayerInfo;
  guest: DuelPlayerInfo | null;
}

export type HorsePace = 'steady' | 'standard' | 'gallop';
export type HorseJumpLevel = 'normal' | 'high';
export type BowMode = 1 | 2 | 3;

export interface GameSettings {
  zoom: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number;
  musicVolume: number;
  musicStyle: MusicStyle;
  language: Language;
  autoReinforce: boolean;
  horsePace?: HorsePace;
  horseJump?: HorseJumpLevel;
  horseAutoGallop?: boolean;
  defaultBowMode?: BowMode;
}

export const DIFFICULTY_REWARDS: Record<DifficultyMode, number> = {
  easy: 4,
  normal: 6,
  hard: 8,
  impossible: 10,
  multiplayer: 0,
  challenge: 8,
};

export interface ChallengeLevelDef {
  level: number;
  chapter: number;
  chapterNameUz: string;
  chapterNameEn: string;
  enemyName: string;
  isMilestone: boolean;
  specialCondition: ChallengeSpecialType;
  specialTitleUz: string;
  specialTitleEn: string;
  specialDescUz: string;
  specialDescEn: string;
  timeLimitSec: number;
  enemyMult: number;
  enemyReserves: number;
  rewardGold: number;
  rewardDiamonds: number;
}

const CHAPTER_NAMES: { uz: string; en: string; boss: string }[] = [
  { uz: "Yashil O'tloq Darvozasi", en: 'Meadow Gate', boss: 'Qora Noyon' },
  { uz: "Samarqand Qo'rg'oni", en: 'Samarkand Citadel', boss: 'Temirbek Sarkarda' },
  { uz: 'Xorazm Qal’asi', en: 'Khwarazm Fortress', boss: 'Olovli Qilich' },
  { uz: "O'rxon Dashtlari", en: 'Orkhon Steppes', boss: 'Bori Xoqoni' },
  { uz: 'Termopil Darasi', en: 'Thermopylae Pass', boss: 'Sparta Qo‘riqchisi' },
  { uz: 'Karfagen Sohili', en: 'Carthage Coast', boss: 'Fil Bosqinchisi' },
  { uz: 'Rim Qalqonlari', en: 'Legions of Rome', boss: 'Senat Konsuli' },
  { uz: 'Anatoliya Vodiyisi', en: 'Anatolian Valley', boss: 'Sulton Qo‘shini' },
  { uz: 'Quddus Devorlari', en: 'Walls of Jerusalem', boss: 'Temir Ritsar' },
  { uz: 'Yaponiya Qasri', en: 'Shogun Stronghold', boss: 'Kamonchi Daymyo' },
  { uz: 'Panipat Maydoni', en: 'Plains of Panipat', boss: 'Zambarak Boshlig‘i' },
  { uz: 'Ayn Jolut Cho‘li', en: 'Ayn Jalut Desert', boss: 'Mamluk Sheri' },
  { uz: 'Bosfor Bo‘g‘ozi', en: 'Bosphorus Strait', boss: 'Imperiya Admirali' },
  { uz: 'Alp Cho‘qqilari', en: 'Alpine Peaks', boss: 'Austerlits Marshali' },
  { uz: 'Oliy Saltanat Taxti', en: 'Throne of Empires', boss: 'Mutlaq Imperator' },
];

export const MAX_CHALLENGE_LEVEL = 150;

export function getChallengeLevelDef(rawLevel: number): ChallengeLevelDef {
  const level = Math.max(1, Math.min(MAX_CHALLENGE_LEVEL, Math.floor(rawLevel)));
  const chapter = Math.ceil(level / 10);
  const chMeta = CHAPTER_NAMES[(chapter - 1) % CHAPTER_NAMES.length];
  const isMilestone = level % 10 === 0;

  let specialCondition: ChallengeSpecialType = 'none';
  let specialTitleUz = '';
  let specialTitleEn = '';
  let specialDescUz = '';
  let specialDescEn = '';
  let timeLimitSec = 0;

  if (isMilestone) {
    const cycle = (level / 10) % 3;
    if (cycle === 1) {
      specialCondition = 'time_blitz';
      timeLimitSec = 60;
      specialTitleUz = 'MAXSUS SHART: Tezkor Blits (60s)';
      specialTitleEn = 'SPECIAL TRIAL: Time Blitz (60s)';
      specialDescUz = '60 soniya tugamasdan raqib sarkardasini yenging!';
      specialDescEn = 'Defeat the rival commander before the 60-second timer hits zero!';
    } else if (cycle === 2) {
      specialCondition = 'pure_steel';
      specialTitleUz = "MAXSUS SHART: Faqat Qilich & Qo'shin";
      specialTitleEn = 'SPECIAL TRIAL: Pure Steel Only';
      specialDescUz = "Bo'ron, Temir Qalqon va Olovli O'q yopiq! Faqat Qilich, Sakrash, Kamon va Askaringiz bilan yuting.";
      specialDescEn = 'Storm, Iron Shield & Fire Arrows are sealed! Win using blade, dash, bow & troops.';
    } else {
      specialCondition = 'titan_siege';
      specialTitleUz = 'MAXSUS SHART: Buyuk Boss Qamali';
      specialTitleEn = 'SPECIAL TRIAL: Titan Warlord Siege';
      specialDescUz = "Ulkan raqib qo'mondoni (+185% jon) va elita otliq qo'shin hujumiga bardosh bering!";
      specialDescEn = 'Face an empowered giant Warlord (+185% HP) backed by elite cavalry!';
    }
  }

  const isGrandMilestone = level === 50 || level === 100 || level === 150;
  const enemyMult = Number(
    (1.05 + level * 0.022 + (isMilestone ? 0.55 : 0) + (isGrandMilestone ? 0.35 : 0)).toFixed(2)
  );
  const enemyReserves = 18 + Math.floor(level * 0.42) + (isMilestone ? 14 : 0) + (isGrandMilestone ? 10 : 0);

  let rewardGold = 3;
  if (level === 150) {
    rewardGold = 100;
  } else if (level === 100) {
    rewardGold = 75;
  } else if (level === 50) {
    rewardGold = 50;
  } else if (isMilestone) {
    rewardGold = 10;
  }

  const rewardDiamonds = isMilestone ? 5 + Math.floor(level / 30) * 3 : level % 5 === 0 ? 2 : 0;

  return {
    level,
    chapter,
    chapterNameUz: chMeta.uz,
    chapterNameEn: chMeta.en,
    enemyName: isMilestone ? `👑 ${chMeta.boss} (Boss Lv.${level})` : `${chMeta.boss} #${level}`,
    isMilestone,
    specialCondition,
    specialTitleUz,
    specialTitleEn,
    specialDescUz,
    specialDescEn,
    timeLimitSec,
    enemyMult,
    enemyReserves,
    rewardGold,
    rewardDiamonds,
  };
}

export function getLocalizedChallengeChapter(lang: Language, chapter: number): string {
  const chMeta = CHAPTER_NAMES[(Math.max(1, chapter) - 1) % CHAPTER_NAMES.length];
  return lang === 'uz' ? chMeta.uz : chMeta.en;
}

export function getLocalizedChallengeSpecial(
  lang: Language,
  special: ChallengeSpecialType
): { title: string; desc: string } {
  if (special === 'time_blitz') {
    return {
      title: L(lang, {
        uz: 'MAXSUS SHART: Tezkor Blits (60s)',
        en: 'SPECIAL TRIAL: Time Blitz (60s)',
        ru: 'ОСОБОЕ УСЛОВИЕ: Блиц (60с)',
        tr: 'ÖZEL KOŞUL: Hızlı Baskın (60sn)',
        kk: 'ЕРЕКШЕ ШАРТ: Жылдам Блиц (60с)',
        ar: 'شرط خاص: هجوم خاطف (60ث)',
      }),
      desc: L(lang, {
        uz: '60 soniya tugamasdan raqib sarkardasini yenging!',
        en: 'Defeat the rival commander before the 60-second timer hits zero!',
        ru: 'Победите вражеского командира до истечения 60 секунд!',
        tr: '60 saniye dolmadan rakip komutanı yen!',
        kk: '60 секунд бітпей тұрып қарсылас қолбасшыны жең!',
        ar: 'اهزم قائد الخصم قبل انتهاء 60 ثانية!',
      }),
    };
  }
  if (special === 'pure_steel') {
    return {
      title: L(lang, {
        uz: "MAXSUS SHART: Faqat Qilich & Qo'shin",
        en: 'SPECIAL TRIAL: Pure Steel Only',
        ru: 'ОСОБОЕ УСЛОВИЕ: Только Сталь и Войска',
        tr: 'ÖZEL KOŞUL: Sadece Kılıç ve Ordu',
        kk: 'ЕРЕКШЕ ШАРТ: Тек Қылыш және Әскер',
        ar: 'شرط خاص: الفولاذ والجيش فقط',
      }),
      desc: L(lang, {
        uz: "Bo'ron, Temir Qalqon va Olovli O'q yopiq! Faqat Qilich, Sakrash, Kamon va Askaringiz bilan yuting.",
        en: 'Storm, Iron Shield & Fire Arrows are sealed! Win using blade, dash, bow & troops.',
        ru: 'Буря, Щит и Огненные стрелы закрыты! Побеждайте клинком, луком и отрядами.',
        tr: 'Fırtına, Demir Kalkan ve Ateşli Ok kapalı! Kılıç ve birliklerle kazan.',
        kk: 'Дауыл, Қалқан мен Отты оқ жабық! Тек қылыш пен әскер арқылы жең.',
        ar: 'العاصفة والدرع والأسهم النارية مقفلة! انتصر بالسيف والقوس والجيش.',
      }),
    };
  }
  if (special === 'titan_siege') {
    return {
      title: L(lang, {
        uz: 'MAXSUS SHART: Buyuk Boss Qamali',
        en: 'SPECIAL TRIAL: Titan Warlord Siege',
        ru: 'ОСОБОЕ УСЛОВИЕ: Осада Титана',
        tr: 'ÖZEL KOŞUL: Dev Komutan Kuşatması',
        kk: 'ЕРЕКШЕ ШАРТ: Алып Босс Қоршауы',
        ar: 'شرط خاص: حصار القائد الجبار',
      }),
      desc: L(lang, {
        uz: "Ulkan raqib qo'mondoni (+185% jon) va elita otliq qo'shin hujumiga bardosh bering!",
        en: 'Face an empowered giant Warlord (+185% HP) backed by elite cavalry!',
        ru: 'Одолейте усиленного Босса (+185% HP) и его элитную кавалерию!',
        tr: '+%185 Canlı dev komutan ve seçkin süvari dalgalarına dayan!',
        kk: '+185% HP алып қолбасшы мен элиталы атты әскерге төтеп бер!',
        ar: 'واجه قائداً عملاقاً (+185% صحة) مع نخبة الفرسان!',
      }),
    };
  }
  return { title: '', desc: '' };
}

export const INITIAL_SWORDS: WeaponItem[] = [
  {
    id: 'sword_wood',
    name: 'Wooden Sword',
    uzName: "Yog'och qilich",
    damage: 3,
    cost: 0,
    rarity: 'common',
    color: '#a16207',
    description: "Boshlang'ich yog'och qilich. Hujum kuchi: 3.",
    enDescription: 'Starter wooden blade. Attack power: 3.',
    isUnlocked: true,
    type: 'sword',
  },
  {
    id: 'sword_copper',
    name: 'Copper Sword',
    uzName: 'Mis qilich',
    damage: 5,
    cost: 150,
    rarity: 'rare',
    color: '#d97706',
    description: "Qattiq mis tig'. Zarba kuchi: 5.",
    enDescription: 'Forged copper edge. Strike damage: 5.',
    type: 'sword',
  },
  {
    id: 'sword_iron',
    name: 'Iron Sword',
    uzName: 'Temir qilich',
    damage: 7,
    cost: 350,
    rarity: 'rare',
    color: '#94a3b8',
    description: "Og'ir va chidamli po'lat/temir qilich. Zarba kuchi: 7.",
    enDescription: 'Heavy durable steel & iron blade. Strike damage: 7.',
    type: 'sword',
  },
  {
    id: 'sword_diamond',
    name: 'Diamond Sword',
    uzName: 'Olmos qilich',
    damage: 10,
    cost: 700,
    rarity: 'epic',
    color: '#38bdf8',
    description: "O'tkir va nur sochuvchi qimmatbaho olmos qilich. Zarba kuchi: 10.",
    enDescription: 'Razor-sharp radiant diamond sword. Strike damage: 10.',
    type: 'sword',
  },
  {
    id: 'sword_gladius',
    name: 'Praetorian Gladius',
    uzName: 'Rim Imperator Gladiyusi',
    damage: 14,
    cost: 1050,
    rarity: 'epic',
    color: '#dc2626',
    description: "Rim legionerlarining muvozanatli qisqa qilichi. +14 zarba kuchi.",
    enDescription: 'Precision-balanced Roman officer gladius. +14 strike damage.',
    type: 'sword',
  },
  {
    id: 'sword_temur',
    name: 'Amir Temur Damascus Blade',
    uzName: "Amir Temur Damask Tig'i",
    damage: 18,
    cost: 1450,
    rarity: 'legendary',
    color: '#eab308',
    description: "Qadimiy Sharqning eng buyuk imperatori qilichi. +18 zarar va qo'shin ruhini oshiradi.",
    enDescription: 'Ancient Eastern Emperor Damascus blade. +18 damage & morale boost.',
    type: 'sword',
  },
  {
    id: 'sword_napoleon',
    name: 'Napoleon Imperial Saber',
    uzName: 'Napoleon Imperator Shashkasi',
    damage: 22,
    cost: 1900,
    rarity: 'legendary',
    color: '#2563eb',
    description: "Yevropani titratgan fransuz marshali oltin bezakli egri qilichi. +22 zarar.",
    enDescription: 'Gilded French cavalry marshal saber forged for grand campaigns. +22 damage.',
    type: 'sword',
  },
  {
    id: 'sword_sparta',
    name: 'Spartan Spear & Blade',
    uzName: 'Sparta Nayzasi va Qilichi',
    damage: 25,
    cost: 2350,
    rarity: 'legendary',
    color: '#f97316',
    description: "Spartalik jasur jangchilarning quroli. +25 zarar va mudofaa mahorati.",
    enDescription: 'Fierce Spartan warrior weapon set. +25 damage & shield mastery.',
    type: 'sword',
  },
  {
    id: 'sword_katana',
    name: 'Honjo Masamune Katana',
    uzName: 'Masamune Samuray Katanasi',
    damage: 29,
    cost: 2800,
    rarity: 'legendary',
    color: '#06b6d4',
    description: "Usta Masamune yasagan afsonaviy o'tkir yapon katanasi. +29 zarar.",
    enDescription: 'Masterwork Japanese katana of unmatched keenness. +29 damage.',
    type: 'sword',
  },
  {
    id: 'sword_salahaddin',
    name: 'Sultan Saladin Shamshir',
    uzName: 'Salohiddin Ayyubiy Shamshiri',
    damage: 34,
    cost: 3200,
    rarity: 'mythic',
    color: '#10b981',
    description: "Quddus fotihi Salohiddinning po'lat shamshiri. +34 zarar.",
    enDescription: 'Curved Damascene shamshir carried by Sultan Saladin. +34 damage.',
    type: 'sword',
  },
  {
    id: 'sword_excalibur',
    name: 'Excalibur Royal Sword',
    uzName: 'Afsonaviy Ekskalibur Qilichi',
    damage: 39,
    cost: 3600,
    rarity: 'mythic',
    color: '#60a5fa',
    description: "Qirollar qilichi Ekskalibur — har zarbasi zirhlarni yorib o'tadi. +39 zarar.",
    enDescription: 'Mythic sovereign broadsword cleaving through steel plate. +39 damage.',
    type: 'sword',
  },
  {
    id: 'sword_zulfiqor',
    name: 'Mythic Zulfiqar Blade',
    uzName: 'Afsonaviy Zulfaqor Qilichi',
    damage: 45,
    cost: 4000,
    rarity: 'mythic',
    color: '#a855f7',
    description: "Qadimiy qo'sh tig'li eng oliy qilich. +45 dahshatli zarar!",
    enDescription: 'Supreme twin-edged mythic relic! +45 devastating damage.',
    type: 'sword',
  },
];

export const INITIAL_ARMORS: ArmorItem[] = [
  {
    id: 'armor_leather',
    name: 'Leather Armor',
    uzName: 'Charm Zirh',
    defense: 4,
    cost: 40,
    rarity: 'common',
    color: '#78350f',
    description: 'Yengil charm sovut. Mudofaa: +4.',
    enDescription: 'Light supple leather cuirass. Defense: +4.',
    isUnlocked: true,
    type: 'armor',
  },
  {
    id: 'armor_bronze',
    name: 'Bronze Cuirass',
    uzName: 'Bronza Sovut',
    defense: 8,
    cost: 180,
    rarity: 'rare',
    color: '#b45309',
    description: 'Qadimiy bronza sovut. Mudofaa: +8.',
    enDescription: 'Ancient cast bronze armor. Defense: +8.',
    type: 'armor',
  },
  {
    id: 'armor_knight',
    name: 'Steel Knight Plate',
    uzName: 'Temir Ritsar Zirhi',
    defense: 16,
    cost: 550,
    rarity: 'epic',
    color: '#64748b',
    description: "Mustahkam temir qatlamli to'liq ritsar zirhi. Mudofaa: +16.",
    enDescription: 'Reinforced full steel knight plate. Defense: +16.',
    type: 'armor',
  },
  {
    id: 'armor_dragon',
    name: 'Dragonplate Imperial Armor',
    uzName: 'Ajdaho Nafasi Zirhi',
    defense: 32,
    cost: 1450,
    rarity: 'legendary',
    color: '#ef4444',
    description: 'Olovga va qilichlarga bardoshli qadimiy imperatorlik zirhi. Mudofaa: +32.',
    enDescription: 'Fire-forged ancient imperial armor. Defense: +32.',
    type: 'armor',
  },
  {
    id: 'armor_celestial',
    name: 'Celestial Immortal Raiment',
    uzName: 'Samoviy Zafar Zirhi',
    defense: 60,
    cost: 2900,
    rarity: 'mythic',
    color: '#ec4899',
    description: 'Yengilmas imperatorlar uchun samoviy qudrat beruvchi afsonaviy libos. Mudofaa: +60.',
    enDescription: 'Mythic celestial raiment for undefeated emperors. Defense: +60.',
    type: 'armor',
  },
];

export const INITIAL_COMMANDERS: CommanderHero[] = [
  {
    id: 'hero_temur',
    name: 'Amir Temur',
    title: 'Sohibqiron Buyuk Sarkarda',
    enTitle: 'Grand Sovereign Conqueror',
    avatar: '👑',
    attackBonus: 15,
    defenseBonus: 12,
    speedBonus: 20,
    cost: 0,
    isUnlocked: true,
    lore: "Dunyoning 27 davlatini zabt etgan yengilmas sarkarda. Askarlar uning bayrog'i ostida mardona jang qiladi.",
    enLore: 'Undefeated conqueror of 27 realms. Troops march faster and strike harder under his banner.',
  },
  {
    id: 'hero_manguberdi',
    name: 'Jaloliddin Manguberdi',
    title: 'Xorazm Sheri',
    enTitle: 'Lion of Khwarazm',
    avatar: '🗡️',
    attackBonus: 22,
    defenseBonus: 14,
    speedBonus: 18,
    cost: 450,
    lore: "Dushmanga aslo bo'yin egmagan jasorat timsoli. Hujum zarbasi sezilarli darajada kuchayadi.",
    enLore: 'Fearless hero who stood against empires. Boosts offensive strike power by +22%.',
  },
  {
    id: 'hero_alparslan',
    name: 'Sulton Alp Arslon',
    title: 'Malazgirt Qahramoni',
    enTitle: 'Sultan of the Seljuks',
    avatar: '🦁',
    attackBonus: 24,
    defenseBonus: 16,
    speedBonus: 18,
    cost: 800,
    lore: "Otliq qo'shini bilan dushman markazini yorib kirgan buyuk Saljuqiy sultoni.",
    enLore: 'Seljuk warlord famed for decisive cavalry encirclements across Anatolia.',
  },
  {
    id: 'hero_suntzu',
    name: 'Sun Tzu',
    title: "Urush San'ati Ustasi",
    enTitle: 'Master of Art of War',
    avatar: '📜',
    attackBonus: 20,
    defenseBonus: 26,
    speedBonus: 22,
    cost: 1150,
    lore: "Qadimgi Xitoyning eng dono strategi. Qo'shin intizomi va mudofaasini mukammallashtiradi.",
    enLore: 'Ancient strategist whose doctrines sharpen every formation maneuver.',
  },
  {
    id: 'hero_leonidas',
    name: 'Qirol Leonidas',
    title: 'Sparta Qo‘mondoni',
    enTitle: 'King of Sparta',
    avatar: '🛡️',
    attackBonus: 25,
    defenseBonus: 28,
    speedBonus: 15,
    cost: 1500,
    lore: "Termopil darasida minglab dushmanga qarshi turgan 300 spartaliklar yo'lboshchisi.",
    enLore: 'Unbreakable Spartan king holding the phalanx wall against overwhelming odds.',
  },
  {
    id: 'hero_alexander',
    name: 'Alexander the Great',
    title: 'Dunyoni Boysundiruvchi',
    enTitle: 'Conqueror of the World',
    avatar: '⚡',
    attackBonus: 28,
    defenseBonus: 20,
    speedBonus: 26,
    cost: 1900,
    lore: "G'arb va Sharqni birlashtirgan afsonaviy qo'mondon. Armiya harakat tezligini oshiradi.",
    enLore: 'Legendary Macedonian tactician leading unstoppable flanking charges.',
  },
  {
    id: 'hero_caesar',
    name: 'Julius Caesar',
    title: 'Rim Imperatori',
    enTitle: 'Imperator of Rome',
    avatar: '🏛️',
    attackBonus: 24,
    defenseBonus: 30,
    speedBonus: 18,
    cost: 2300,
    lore: 'Rim legionerlarining po‘lat intizomini ushlab turuvchi buyuk sarkarda va diktator.',
    enLore: 'Master of Roman legion engineering and disciplined shield formations.',
  },
  {
    id: 'hero_hannibal',
    name: 'Hannibal Barca',
    title: 'Karfagen Dahosi',
    enTitle: 'Tactician of Carthage',
    avatar: '🐘',
    attackBonus: 32,
    defenseBonus: 22,
    speedBonus: 25,
    cost: 2700,
    lore: "Alp tog'laridan oshib Rimni larzaga solgan Kann jangining tengsiz strategi.",
    enLore: 'Crossed the Alps to outwit mighty legions with double-envelopment mastery.',
  },
  {
    id: 'hero_scipio',
    name: 'Scipio Africanus',
    title: 'Zama Gʻolibi',
    enTitle: 'Victor of Zama',
    avatar: '🦅',
    attackBonus: 29,
    defenseBonus: 28,
    speedBonus: 22,
    cost: 3100,
    lore: "Mag'lubiyat bilmagan Rim generali — qarshi hujum taktikalarining ustasi.",
    enLore: 'Undefeated Roman consul who countered war elephants and mastered open plains.',
  },
  {
    id: 'hero_cyrus',
    name: 'Kir II (Cyrus the Great)',
    title: 'Axamoniylar Shohi',
    enTitle: 'Founder of Persia',
    avatar: '☀️',
    attackBonus: 28,
    defenseBonus: 30,
    speedBonus: 24,
    cost: 3500,
    lore: "Sharqning birinchi buyuk imperiyasini barpo etgan odil va mohir lashkarboshi.",
    enLore: 'Architect of ancient empire, commanding vast armies across Asia.',
  },
  {
    id: 'hero_attila',
    name: 'Attila the Hun',
    title: 'Xunnlar Hukmdori',
    enTitle: 'Scourge of Empires',
    avatar: '🔥',
    attackBonus: 36,
    defenseBonus: 18,
    speedBonus: 32,
    cost: 3900,
    lore: "Chaqmoq tezligidagi otliq hujumlari bilan butun Yevropani titratgan sarkarda.",
    enLore: 'Lightning-fast steppe horse lord breaking any fortified frontier.',
  },
  {
    id: 'hero_khalid',
    name: 'Xolid ibn Valid',
    title: 'Yengilmas Qilich',
    enTitle: 'The Drawn Sword',
    avatar: '⚔️',
    attackBonus: 38,
    defenseBonus: 26,
    speedBonus: 30,
    cost: 4350,
    lore: "Yuzga yaqin jangda biror marta ham yengilmagan tarixdagi eng nodir lashkarboshi.",
    enLore: 'Veteran commander undefeated across dozens of pitched battles.',
  },
  {
    id: 'hero_salahaddin',
    name: 'Salohiddin Ayyubiy',
    title: 'Misr va Shom Sultoni',
    enTitle: 'Sultan of Egypt & Syria',
    avatar: '🌙',
    attackBonus: 34,
    defenseBonus: 34,
    speedBonus: 26,
    cost: 4800,
    lore: "Hittin jangining buyuk g'olibi — mardligi va oliyjanobligi bilan mashhur sarkarda.",
    enLore: 'Chivalrous unifier and victor of Hattin revered across East and West.',
  },
  {
    id: 'hero_richard',
    name: 'Richard Lionheart',
    title: 'Sheryurak Qirol',
    enTitle: 'Lionheart of England',
    avatar: '⚜️',
    attackBonus: 36,
    defenseBonus: 32,
    speedBonus: 24,
    cost: 5200,
    lore: "Oldingi safda shaxsan qilich solib jang qilgan jasur ritsarlar qiroli.",
    enLore: 'Fearless crusader monarch leading heavy knights from the very front.',
  },
  {
    id: 'hero_babur',
    name: 'Zahiriddin Bobur',
    title: 'Buyuk Boburiylar Asoschisi',
    enTitle: 'Emperor & Poet-General',
    avatar: '🏹',
    attackBonus: 37,
    defenseBonus: 30,
    speedBonus: 28,
    cost: 5650,
    lore: "Temuriy shahzoda va Panipat jangining to'pchi-kamonchi taktikasi bilan zafar quchgan sarkarda.",
    enLore: 'Timurid warrior-king fusing artillery discipline with steppe cavalry mobility.',
  },
  {
    id: 'hero_baybars',
    name: 'Sulton Baybars',
    title: 'Ayn Jolut Gʻolibi',
    enTitle: 'Lion of the Mamluks',
    avatar: '🐆',
    attackBonus: 40,
    defenseBonus: 31,
    speedBonus: 29,
    cost: 6100,
    lore: "Mamluklar qo'shinini eng kuchli armiyaga aylantirgan qipchoq lashkarboshisi.",
    enLore: 'Relentless Mamluk Sultan famous for forced marches and cavalry ambushes.',
  },
  {
    id: 'hero_nobunaga',
    name: 'Oda Nobunaga',
    title: 'Yaponiyani Birlashtiruvchi',
    enTitle: 'Demon King of Owari',
    avatar: '⛩️',
    attackBonus: 42,
    defenseBonus: 29,
    speedBonus: 33,
    cost: 6550,
    lore: "Samuray va nayzachilar safini zamonaviy taktika bilan boshqargan Yaponiya lashkarboshisi.",
    enLore: 'Visionary Japanese warlord who shattered rival clans with volley tactics.',
  },
  {
    id: 'hero_mehmed',
    name: 'Fatih Sulton Mehmed II',
    title: 'Konstantinopol Fotihi',
    enTitle: 'Mehmed the Conqueror',
    avatar: '💣',
    attackBonus: 44,
    defenseBonus: 36,
    speedBonus: 30,
    cost: 7000,
    lore: "21 yoshida qal'alarni zabt etib yangi davr boshlagan Usmonli imperatori.",
    enLore: 'Imperial tactician whose siege cannons reshaped medieval warfare.',
  },
  {
    id: 'hero_genghis',
    name: 'Chingizxon',
    title: 'Dashtlar Hoqoni',
    enTitle: 'Great Khan of the Steppe',
    avatar: '🐎',
    attackBonus: 46,
    defenseBonus: 30,
    speedBonus: 38,
    cost: 7500,
    lore: "Tengsiz otliq lashkarlari bilan qit'alarni larzaga solgan ulkan saltanat asoschisi.",
    enLore: 'Supreme steppe khagan commanding unmatched horse-archer momentum.',
  },
  {
    id: 'hero_napoleon',
    name: 'Napoleon Bonaparte',
    title: 'Fransiya Imperatori & Daho',
    enTitle: 'Emperor & Grand Marshal',
    avatar: '🎖️',
    attackBonus: 50,
    defenseBonus: 40,
    speedBonus: 35,
    cost: 8000,
    lore: "Austerlits va 60 dan ortiq jang g'olibi! Tarixdagi eng kuchli harbiy daho (+50% Zarba).",
    enLore: 'Grand tactician of Austerlitz! History’s supreme battlefield marshal (+50% Attack).',
  },
];

export interface CombatPowerBreakdown {
  totalPower: number;
  commanderAtk: number;
  armorReductionPct: number;
  squadDps: number;
  squadHp: number;
  speedIndex: number;
}

export function computeArmyCombatPower(profile: UserProfile): CombatPowerBreakdown {
  const sword = INITIAL_SWORDS.find((s) => s.id === profile.equippedSwordId) || INITIAL_SWORDS[0];
  const armor = INITIAL_ARMORS.find((a) => a.id === profile.equippedArmorId) || INITIAL_ARMORS[0];
  const cmd = INITIAL_COMMANDERS.find((c) => c.id === profile.equippedCommanderId) || INITIAL_COMMANDERS[0];
  const formation = getTeamFormationMeta(profile.teamFormation);

  const commanderAtk = Math.round(
    (22 + sword.damage * 1.65) * (1 + cmd.attackBonus / 100) * formation.atkMult
  );
  const armorReductionPct = Math.min(68, Math.round(armor.defense * 0.72 + cmd.defenseBonus * 0.45));

  const roster = profile.teamRoster?.length === 5 ? profile.teamRoster : ['pikeman', 'pikeman', 'mace', 'swordsman', 'swordsman'];
  let rawDps = 0;
  let rawHp = 0;
  for (const unitId of roster) {
    const uDef = TROOP_UNITS.find((u) => u.id === unitId) || TROOP_UNITS[0];
    rawDps += uDef.damage * uDef.squadSize;
    rawHp += uDef.hp * uDef.squadSize;
  }

  const squadDps = Math.round(rawDps * (1 + cmd.attackBonus / 140) * formation.atkMult);
  const squadHp = Math.round(rawHp * (1 + cmd.defenseBonus / 140) * formation.hpMult * formation.defMult);
  const speedIndex = Math.round((100 + cmd.speedBonus) * formation.spdMult);

  const totalPower = Math.round(
    commanderAtk * 4.5 +
      armorReductionPct * 6 +
      squadDps * 1.15 +
      squadHp * 0.18 +
      speedIndex * 0.7
  );

  return {
    totalPower,
    commanderAtk,
    armorReductionPct,
    squadDps,
    squadHp,
    speedIndex,
  };
}

