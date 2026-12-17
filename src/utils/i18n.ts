export type Language = 'uz' | 'en' | 'ru' | 'tr' | 'kk' | 'ar';

export interface LanguageOption {
  id: Language;
  short: string;
  label: string;
  flag: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'uz', short: 'UZ', label: "O'zbekcha", flag: '🇺🇿' },
  { id: 'en', short: 'EN', label: 'English', flag: '🇬🇧' },
  { id: 'ru', short: 'RU', label: 'Русский', flag: '🇷🇺' },
  { id: 'tr', short: 'TR', label: 'Türkçe', flag: '🇹🇷' },
  { id: 'kk', short: 'KK', label: 'Қазақша', flag: '🇰🇿' },
  { id: 'ar', short: 'AR', label: 'العربية', flag: '🇸🇦' },
];

export type TranslationDict = {
  appTitle: string;
  appSubtitle: string;
  appTagline: string;
  gold: string;
  diamonds: string;
  level: string;
  commanderRank: string;
  dailyGiftBtn: string;
  shop: string;
  leaderboard: string;
  chat: string;
  settings: string;
  startBattle: string;
  challengeBtn: string;
  challengeTitle: string;
  challengeSub: string;
  challengeLaunch: string;
  challengeNextBtn: string;
  challengeCompletedAll: string;
  myTeamBtn: string;
  multiplayerArena: string;
  shopAndPacks: string;
  cannonMiniGame: string;
  footerHint: string;

  // My Team
  myTeamTitle: string;
  myTeamSub: string;
  formationLabel: string;
  squadSlotsLabel: string;
  teamMottoLabel: string;
  saveTeamBtn: string;
  tacticalPreviewLabel: string;
  commanderShort: string;
  strikeStat: string;
  totalHpStat: string;
  speedStat: string;

  // Difficulty
  chooseDifficulty: string;
  chooseDifficultySub: string;
  easyTitle: string;
  easyDesc: string;
  normalTitle: string;
  normalDesc: string;
  hardTitle: string;
  hardDesc: string;
  impossibleTitle: string;
  impossibleDesc: string;
  winReward: string;
  launchBattle: string;
  cancel: string;

  // Shop
  shopTitle: string;
  shopSub: string;
  backToCompartments: string;
  openPack: string;
  viewItems: string;
  mysteryCompartment: string;
  mysteryDesc: string;
  swordsCompartment: string;
  swordsDesc: string;
  armorsCompartment: string;
  armorsDesc: string;
  commandersCompartment: string;
  commandersDesc: string;
  unitsCompartment: string;
  unitsDesc: string;
  dropRatesTitle: string;
  rateMythic: string;
  rateDiamondSteel: string;
  rateRareArmor: string;
  rateGold: string;
  swordsPackBtn: string;
  armorsPackBtn: string;
  commandersPackBtn: string;
  mysteryPackBtn: string;
  equipped: string;
  equip: string;
  wear: string;
  buy: string;
  recruit: string;
  selectedCommander: string;
  select: string;
  freeStarter: string;
  owned: string;
  notEnoughGold: string;
  notEnoughDiamonds: string;
  exchangeTitle: string;
  exchangeSub: string;
  exchangeBtn: string;
  exchangeModalTitle: string;
  exchangeRateBadge: string;

  // HUD
  yourEmpire: string;
  countriesLabel: string;
  armyLabel: string;
  enemyLabel: string;
  modeLabel: string;
  weaponLabel: string;
  armorLabel: string;
  attackHint: string;
  hidePanel: string;
  showPanel: string;
  restart: string;
  slashAbility: string;
  dashAbility: string;
  bowAbility: string;
  stormAbility: string;
  shieldAbility: string;
  arrowsAbility: string;
  hornAbility: string;
  stanceCharge: string;
  stanceFollow: string;
  stanceHold: string;
  stanceFlank: string;
  stanceSkirmish: string;
  stanceRally: string;
  minimapLabel: string;
  commanderHp: string;
  enemyCommanderHp: string;
  deployUnits: string;
  overdriveAbility: string;
  weatherLabel: string;
  cameraAngleBtn: string;

  // Settings
  settingsTitle: string;
  settingsSub: string;
  languageLabel: string;
  zoomLabel: string;
  zoomSub: string;
  zoomWide: string;
  zoomMed: string;
  zoomClose: string;
  soundLabel: string;
  soundOn: string;
  soundOff: string;
  volumeLabel: string;
  musicLabel: string;
  musicSub: string;
  musicVolumeLabel: string;
  musicStyleLabel: string;
  musicHeroic: string;
  musicMarch: string;
  musicCalm: string;
  musicSteppe: string;
  musicSiege: string;

  // Quests
  questsTitle: string;
  questsSub: string;
  streakTitle: string;
  streakSub: string;
  every24h: string;
  resetAt08Uzt: string;
  claimed: string;
  claim: string;
  claimAllBtn: string;
  questTabAll: string;
  questTabDaily: string;
  questTabTrials: string;
  inProgress: string;
  hardTrialsHeading: string;
  dailyQuestsHeading: string;

  // Result
  victoryTitle: string;
  victorySub: string;
  defeatTitle: string;
  defeatSub: string;
  rewardSuffix: string;
  goldCoins: string;
  totalTreasury: string;
  conqueredLabel: string;
  absorbedLabel: string;
  newBattle: string;
  mainMenu: string;

  // Multiplayer
  mpTitle: string;
  mpSub: string;
  mpRewardText: string;
  mpFriendlyNote: string;
  mpSearchBtn: string;
  mpSearching: string;
  mpFound: string;
  mpOnlineCount: string;
  mpEnterBattle: string;
  mpReadyState: string;
  mpNotReadyState: string;

  // Leaderboard
  lbTitle: string;
  lbSub: string;
  lbTopBadge: string;
  lbWins: string;

  // Account
  accTitle: string;
  accSub: string;
  accGoogle: string;
  accLinked: string;
  accLinkBtn: string;
  accNotLinked: string;
  accGear: string;
  accSword: string;
  accArmor: string;

  // Mini Game
  mgTitle: string;
  mgSub: string;
  mgDailyLimit: string;
  mgShotsLeft: string;
  mgHitsLabel: string;
  mgFireBtn: string;
  mgPlayAgain: string;
  mgLimitReached: string;
  mgRewardTable: string;
  mgAngleLabel: string;
  mgPowerLabel: string;
  mgShipsSunk: string;
  mgLeftLabel: string;
};

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  uz: {
    appTitle: 'IMPERIYA JANGLARI',
    appSubtitle: "3D 1v1 O'tloq Strategiyasi",
    appTagline: "Yashil o'tloq maydonida otliq qo'mondoningizni shaxsan boshqaring, jamoangizni tuzing va jonli 1v1 jangda raqibni yenging!",
    gold: 'Oltin',
    diamonds: 'Olmos',
    level: 'Daraja',
    commanderRank: 'Sarkarda',
    dailyGiftBtn: 'Vazifalar',
    shop: "Do'kon",
    leaderboard: 'Reyting',
    chat: 'Global Chat',
    settings: 'Sozlamalar',
    startBattle: '1v1 Jangni Boshlash',
    challengeBtn: 'Chellenj (1–150)',
    challengeTitle: 'Imperiya Chellenji (1 – 150 Bosqich)',
    challengeSub: 'Qadamma-qadam 150 ta jang bosqichi! Har 10-bosqichda maxsus sinov sharti va Olmos mukofoti!',
    challengeLaunch: 'Bosqichni Boshlash',
    challengeNextBtn: 'Keyingi Bosqich',
    challengeCompletedAll: 'Tabriklaymiz! Barcha 150 bosqich zabt etildi!',
    myTeamBtn: 'Mening Jamoam',
    multiplayerArena: '1v1 Arena',
    shopAndPacks: "Do'kon & Qo'shin",
    cannonMiniGame: "Zambarak Mini-O'yin",
    footerHint: "WASD / Strelka: Harakat · SPACE (1× Kishnash · 2× Sakrash · 3× Galop) · F (1×/2×/3× Kamon) · R: Qalqon",

    myTeamTitle: 'Mening Jamoam & Taktik Saf',
    myTeamSub: "Jangda sarkardangiz ortidan chiqadigan 5 ta asosiy otryad va 6 ta taktik safdan birini tuzing",
    formationLabel: 'Saf Shakli (6 Taktika)',
    squadSlotsLabel: 'Jamoa Tarkibi (5 ta otryad)',
    teamMottoLabel: 'Jamoa Shiori',
    saveTeamBtn: 'Jamoani Saqlash',
    tacticalPreviewLabel: "O'tloq Saf Ko'rinishi",
    commanderShort: "Qo'mondon",
    strikeStat: 'Zarba',
    totalHpStat: 'Jami Jon',
    speedStat: 'Tezlik',

    chooseDifficulty: '1v1 Jang Qiyinligini Tanlang',
    chooseDifficultySub: "Yashil o'tloqdagi raqib qo'shin kuchi va g'alaba mukofotini belgilang",
    easyTitle: 'OSON',
    easyDesc: "Yangi qo'mondonlar uchun muvozanatli jang. Raqib ham faol hujum qiladi.",
    normalTitle: "O'RTACHA",
    normalDesc: "Qiyinlashgan 1v1 o'tloq jangi! Kuchli to'lqinlar va aqlli raqib sarkardasi.",
    hardTitle: 'QIYIN',
    hardDesc: "Shiddatli ritsar va otliq hujumlari hamda xavfli qo'mondon bosimi. (20 olmos shartiga o'tadi)",
    impossibleTitle: 'IMKONSIZ',
    impossibleDesc: "Shafqatsiz ulkan armiya! Har bir xato mag'lubiyatga olib kelishi mumkin.",
    winReward: "G'alaba mukofoti:",
    launchBattle: 'Jangga Kirish',
    cancel: 'Bekor Qilish',

    shopTitle: "Imperiya Do'koni & Armiya Bo'limi",
    shopSub: "Sirli quti, Qilichlar, Zirhlar, Sarkardalar va Olmosga ochiladigan Qo'shin Turlari",
    backToCompartments: "← Barcha Bo'limlarga Qaytish",
    openPack: 'Qutini Ochish',
    viewItems: "To'plamni Ko'rish",
    mysteryCompartment: '1. Sirli Xazina Qutisi',
    mysteryDesc: "Afsonaviy ko'rinishlar, maxsus qobiliyatlar, qilichlar va oltin tangalar!",
    swordsCompartment: "2. Qilichlar To'plami",
    swordsDesc: "Yog'ochdan Zulfaqorgacha 12 ta tarixiy va afsonaviy qilich (eng qimmati 4,000 oltin)",
    armorsCompartment: '3. Qadimiy Zirhlar',
    armorsDesc: "Imperator sovutlari, Ritsar va Ajdaho Nafasi zirhlari (jangda ko'rinadi!)",
    commandersCompartment: '4. 20 ta Buyuk Sarkarda',
    commandersDesc: "Amir Temur, Napoleon Bonaparte, Chingizxon, Salohiddin va boshqa 20 ta tarixiy lashkarboshi",
    unitsCompartment: "5. Qo'shin Turlari (Olmos)",
    unitsDesc: "1 olmos = 10 oltin qiymatida. Gurzili bahodir, Nayzachi, Kamonchi, Ritsar va Otliqlar!",
    dropRatesTitle: 'Sirli Quti Tushish Foizlari:',
    rateMythic: '1.5% — Noyob Ko‘rinish / Qobiliyat',
    rateDiamondSteel: "7.5% — Olmos va Po'lat Qilich",
    rateRareArmor: '14% — Noyob Zirh va Qurol',
    rateGold: '78% — Xazina Oltinlari',
    swordsPackBtn: 'Qilichlar Qutisi (50)',
    armorsPackBtn: 'Zirhlar Qutisi (50)',
    commandersPackBtn: 'Sarkardalar Qutisi (250)',
    mysteryPackBtn: 'Sirli Quti Ochish (100)',
    equipped: 'Taqilgan',
    equip: 'Taqish',
    wear: 'Kiyish',
    buy: 'Sotib Olish',
    recruit: 'Yollash',
    selectedCommander: "Bosh Qo'mondon",
    select: 'Tanlash',
    freeStarter: "Bepul (Boshlang'ich)",
    owned: 'Mavjud',
    notEnoughGold: "Oltin mablag' yetarli emas!",
    notEnoughDiamonds: 'Olmos yetarli emas!',
    exchangeTitle: "Valyuta Ayirboshlash (1 olmos = 10 oltin)",
    exchangeSub: "10 ta oltin tangani 1 ta olmosga aylantirib kuchli qo'shinlarni oching!",
    exchangeBtn: 'Ayirboshlash',
    exchangeModalTitle: 'Oltin ⇄ Olmos Ayirboshlash',
    exchangeRateBadge: '10 Oltin = 1 Olmos',

    yourEmpire: 'Sizning Armiyangiz',
    countriesLabel: 'Zaxira',
    armyLabel: 'Jangchi',
    enemyLabel: 'Raqib',
    modeLabel: 'Rejim',
    weaponLabel: 'Qurol',
    armorLabel: 'Zirh',
    attackHint: "WASD / Strelka: Yurish · SPACE (1× Kishnash · 2× Sakrash · 3× Galop) · F (1×/2×/3× Kamon) · R: Qalqon",
    hidePanel: 'Yashirish',
    showPanel: "Boshqaruv Panelini Ko'rsatish",
    restart: 'Qaytadan',
    slashAbility: 'Qilich Zarbasi',
    dashAbility: 'Ot Sakrashi',
    bowAbility: "Kamon O'qi",
    stormAbility: "Bo'ron Zarbasi",
    shieldAbility: 'Temir Qalqon',
    arrowsAbility: "Olovli O'qlar",
    hornAbility: 'Otliq Hujumi',
    stanceCharge: 'Hujum',
    stanceFollow: 'Ergashish',
    stanceHold: 'Mudofaa',
    stanceFlank: 'Qanot Qamali',
    stanceSkirmish: "Chalg'itish",
    stanceRally: 'Qalqon Halqa',
    minimapLabel: 'Jang Xaritasi',
    commanderHp: "Qo'mondon Joni",
    enemyCommanderHp: "Raqib Qo'mondoni",
    deployUnits: "Qo'shin Chaqirish:",
    overdriveAbility: "Imperator G'azabi [R]",
    weatherLabel: 'Ob-havo',
    cameraAngleBtn: 'Kamera',

    settingsTitle: "O'yin Sozlamalari",
    settingsSub: 'Til, 3D Yaqinlashuv, Ovoz Effektlari va Orqa Fon Musiqasi',
    languageLabel: "O'yin Tili",
    zoomLabel: '3D Kamera Yaqinlashuvi',
    zoomSub: "Kamerani keng o'tloqdan tortib yaqin jang maydonigacha moslashtiring.",
    zoomWide: 'Keng (0.6x)',
    zoomMed: "O'rtacha (1.0x)",
    zoomClose: 'Yaqin (1.8x)',
    soundLabel: 'Ovoz va Harbiy Effektlar',
    soundOn: 'Yoqilgan',
    soundOff: "O'chirilgan",
    volumeLabel: 'Effekt balandligi',
    musicLabel: 'Orqa Fon Musiqasi',
    musicSub: 'Ko‘p ovozli simfonik kuy va jangovar ohanglar',
    musicVolumeLabel: 'Musiqa balandligi',
    musicStyleLabel: 'Musiqa ohangi',
    musicHeroic: 'Qahramonlik',
    musicMarch: 'Harbiy Marsh',
    musicCalm: "Tinch O'tloq",
    musicSteppe: 'Turon Dashti',
    musicSiege: "Qal'a Qamali",

    questsTitle: 'Vazifalar & Qiyin Olmos Shartlari',
    questsSub: "Har kuni O'zbekiston vaqti bilan 08:00 da hamma joyda yangilanadi!",
    streakTitle: 'Kunlik Harakat Zanjiri',
    streakSub: "Har kuni soat 08:00 (UZT) dan keyin kiring va oltin tanga oling!",
    every24h: 'Har kuni 08:00 (UZT)',
    resetAt08Uzt: 'Yangilanish (08:00 UZT):',
    claimed: 'Olindi',
    claim: 'Olish',
    claimAllBtn: 'Barchasini Olish',
    questTabAll: 'Barchasi',
    questTabDaily: 'Kundalik Oltin',
    questTabTrials: 'Olmos Shartlari',
    inProgress: 'Bajarilmoqda',
    hardTrialsHeading: 'Qiyin Olmos Shartlari (10 / 15 / 20 Olmos)',
    dailyQuestsHeading: 'Kundalik Oltin Vazifalari (08:00 UZT almashadi)',

    victoryTitle: "1v1 BUYUK G'ALABA!",
    victorySub: "O'tloqdagi barcha raqib askarlari va otliq qo'mondoni tor-mor etildi!",
    defeatTitle: "MAG'LUBIYAT",
    defeatSub: "Qo'mondoningiz va safingiz bardosh berolmadi. Qaytadan kuch to'plab jang qiling!",
    rewardSuffix: 'MUKOFOTI',
    goldCoins: 'Oltin Tanga',
    totalTreasury: 'Jami Xazinangiz',
    conqueredLabel: 'Yengilgan Raqib:',
    absorbedLabel: "Qo'mondon Zarbasi:",
    newBattle: 'Yangi 1v1 Jang',
    mainMenu: 'Bosh Menyu',

    mpTitle: '1v1 Jonli Multiplayer Arena',
    mpSub: "ID orqali do'stingiz bilan urushing! Ikkala tomon TAYYOR bosganda jang boshlanadi (Shon-sharaf & Reyting)",
    mpRewardText: "Do'stona Duel:",
    mpFriendlyNote: "Do'stlar bilan jangda tanga berilmaydi (faqat Shon-sharaf & Reyting)",
    mpSearchBtn: 'Tezkor Raqib Qidirish',
    mpSearching: 'Haqiqiy Raqib Kutilmoqda...',
    mpFound: '✓ Ikkala Tomon Tayyor!',
    mpOnlineCount: 'Onlayn Sarkardalar',
    mpEnterBattle: 'TAYYOR (Jangni Boshlash)',
    mpReadyState: 'Tayyor',
    mpNotReadyState: 'Kutilmoqda',

    lbTitle: 'Dunyoviy Global Reyting',
    lbSub: 'Dunyodagi eng kuchli qo‘mondonlar va armiyalar',
    lbTopBadge: 'TOP SARKARDA',
    lbWins: "g'alaba",

    accTitle: 'Sarkarda Hisobi & Kirish',
    accSub: "Email/Parol kirish (soatiga 3 urinish), Google hisob va o'yinchi ID",
    accGoogle: 'Google Hisobi',
    accLinked: 'Ulangan',
    accLinkBtn: 'Google orqali kirish',
    accNotLinked: 'Hisob ulanmagan',
    accGear: 'Jangovar Qurollanish',
    accSword: 'Taqilgan Qilich:',
    accArmor: 'Taqilgan Zirh:',

    mgTitle: 'Zambarak & Kema Mini-O‘yini',
    mgSub: 'Zambarakni kemalarga to‘g‘ri yo‘naltirib oting! Har urilgan kema uchun oltin oling.',
    mgDailyLimit: 'Kunlik Limit:',
    mgShotsLeft: 'Qolgan O‘qlar:',
    mgHitsLabel: 'Nishonga Tekkan:',
    mgFireBtn: "O't Ochish (SPACE)",
    mgPlayAgain: "Yana O'ynash",
    mgLimitReached: 'Bugungi 5 ta urinish tugadi! Soat 08:00 (UZT) da yangilanadi.',
    mgRewardTable: '3/3 kema = 5 🪙 · 2/3 kema = 3 🪙 · 1/3 kema = 1 🪙',
    mgAngleLabel: 'Burchak',
    mgPowerLabel: 'Kuch',
    mgShipsSunk: 'Kema Choʻktirildi!',
    mgLeftLabel: 'qoldi',
  },
  en: {
    appTitle: 'EMPIRE WARS 3D',
    appSubtitle: '3D 1v1 Meadow Battle Strategy',
    appTagline: 'Directly control your mounted Commander on an open green meadow, build your squad team, and duel real players 1v1!',
    gold: 'Gold',
    diamonds: 'Diamonds',
    level: 'Level',
    commanderRank: 'Commander',
    dailyGiftBtn: 'Missions',
    shop: 'Shop',
    leaderboard: 'Rankings',
    chat: 'World Chat',
    settings: 'Settings',
    startBattle: 'Start 1v1 Battle',
    challengeBtn: 'Challenge (1–150)',
    challengeTitle: 'Imperial Challenge (Levels 1 – 150)',
    challengeSub: 'Step-by-step progression from Lv.1 to Lv.150! Every 10th level features a Special Trial & Diamond bonus!',
    challengeLaunch: 'Start Level',
    challengeNextBtn: 'Next Level',
    challengeCompletedAll: 'Congratulations! All 150 levels conquered!',
    myTeamBtn: 'My Team',
    multiplayerArena: '1v1 Arena',
    shopAndPacks: 'Shop & Units',
    cannonMiniGame: 'Cannon Mini-Game',
    footerHint: '🎮 WASD / Arrows: Move · SPACE (1× Neigh · 2× Jump · 3× Gallop) · F (1×/2×/3× Bow) · R: Shield',

    myTeamTitle: 'My Team & Tactical Formation',
    myTeamSub: 'Assemble 5 frontline squads and pick from 6 tactical formations with real combat modifiers',
    formationLabel: 'Battle Formation (6 Tactics)',
    squadSlotsLabel: 'Active Team Roster (5 Squads)',
    teamMottoLabel: 'Team Battle Cry',
    saveTeamBtn: 'Save My Team',
    tacticalPreviewLabel: 'Tactical Field Preview',
    commanderShort: 'Commander',
    strikeStat: 'Strike',
    totalHpStat: 'Total HP',
    speedStat: 'Speed',

    chooseDifficulty: 'Select 1v1 Battle Difficulty',
    chooseDifficultySub: 'Choose rival army strength across the open meadow battlefield',
    easyTitle: 'EASY',
    easyDesc: 'Relaxed 1v1 clash for newcomers. Smaller enemy waves.',
    normalTitle: 'NORMAL',
    normalDesc: 'Balanced tactical 1v1 meadow warfare.',
    hardTitle: 'HARD',
    hardDesc: 'Aggressive rival squads & tougher mounted boss. (Counts for 20 💎 trial)',
    impossibleTitle: 'IMPOSSIBLE',
    impossibleDesc: 'Relentless elite waves! True warlord test.',
    winReward: 'Victory reward:',
    launchBattle: 'Enter Meadow',
    cancel: 'Cancel',

    shopTitle: 'Imperial Armory & Troop Barracks',
    shopSub: 'Mystery Pack, Swords, Armors, Commanders & Diamond Troop Units (1 💎 = 10 🪙)',
    backToCompartments: '← Back to All Compartments',
    openPack: 'Open Pack',
    viewItems: 'Browse Items',
    mysteryCompartment: '1. Mystery Treasure Pack',
    mysteryDesc: 'Mythic skins, special abilities, diamond/steel swords & treasure gold!',
    swordsCompartment: '2. Swords Arsenal',
    swordsDesc: '12 historic & mythic blades up to 4,000 🪙 (Excalibur, Napoleon Saber & Zulfiqar)',
    armorsCompartment: '3. Ancient Armors',
    armorsDesc: 'Imperial Cuirasses, Knight Plates & Dragonplate (Visibly worn in 3D battle!)',
    commandersCompartment: '4. 20 Great Commanders',
    commandersDesc: 'Napoleon Bonaparte, Amir Temur, Genghis Khan, Saladin, Hannibal & 15 more legends',
    unitsCompartment: '5. Troop Types (Diamonds 💎)',
    unitsDesc: 'Valued at 10x Gold (1 💎 = 10 🪙). Unlock Mace Bringers, Pikemen, Archers, Knights & Cavalry!',
    dropRatesTitle: 'Mystery Pack Drop Rates:',
    rateMythic: '1.5% — Rare Skin / Ability',
    rateDiamondSteel: '7.5% — Diamond & Steel Sword',
    rateRareArmor: '14% — Rare Armor & Weapon',
    rateGold: '78% — Treasure Gold Coins',
    swordsPackBtn: 'Swords Pack (50 🪙)',
    armorsPackBtn: 'Armors Pack (50 🪙)',
    commandersPackBtn: 'Commanders Pack (250 🪙)',
    mysteryPackBtn: 'Open Mystery Pack (100 🪙)',
    equipped: 'Equipped',
    equip: 'Equip',
    wear: 'Wear',
    buy: 'Buy',
    recruit: 'Recruit',
    selectedCommander: 'Active Commander',
    select: 'Select',
    freeStarter: 'Free (Starter)',
    owned: 'Owned',
    notEnoughGold: 'Not enough gold coins!',
    notEnoughDiamonds: 'Not enough Diamonds (💎)!',
    exchangeTitle: 'Gold to Diamond Exchange (10 🪙 = 1 💎)',
    exchangeSub: 'Convert 10 Gold coins into 1 Diamond to unlock elite meadow troop types!',
    exchangeBtn: 'Exchange',
    exchangeModalTitle: 'Gold ⇄ Diamond Exchange',
    exchangeRateBadge: '10 🪙 Gold = 1 💎 Diamond',

    yourEmpire: 'Your Army',
    countriesLabel: 'Reserves',
    armyLabel: 'Units',
    enemyLabel: 'Rival',
    modeLabel: 'Mode',
    weaponLabel: 'Weapon',
    armorLabel: 'Armor',
    attackHint: 'WASD / Arrows: Move · SPACE (1× Neigh · 2× Jump · 3× Gallop) · F (1×/2×/3× Bow) · R: Shield',
    hidePanel: 'Hide Controls',
    showPanel: 'Show Control Dock',
    restart: 'Restart',
    slashAbility: 'Halberd Strike',
    dashAbility: 'War Dash',
    bowAbility: 'Bow Shot',
    stormAbility: 'Storm Strike',
    shieldAbility: 'Iron Shield',
    arrowsAbility: 'Fire Arrows',
    hornAbility: 'Cavalry Charge',
    stanceCharge: 'Charge',
    stanceFollow: 'Follow',
    stanceHold: 'Hold Line',
    stanceFlank: 'Flank Pincer',
    stanceSkirmish: 'Skirmish',
    stanceRally: 'Guard Ring',
    minimapLabel: 'Battle Radar',
    commanderHp: 'Commander HP',
    enemyCommanderHp: 'Enemy Commander',
    deployUnits: 'Deploy Troops:',
    overdriveAbility: 'Sovereign Wrath [R]',
    weatherLabel: 'Weather',
    cameraAngleBtn: 'Camera',

    settingsTitle: 'Game Settings',
    settingsSub: 'Language, 3D Zoom, Battle Audio & Background Music',
    languageLabel: 'Language (6 Languages)',
    zoomLabel: '3D Camera Zoom Level',
    zoomSub: 'Adjust camera from wide meadow overview to close commander combat.',
    zoomWide: 'Wide (0.6x)',
    zoomMed: 'Medium (1.0x)',
    zoomClose: 'Close (1.8x)',
    soundLabel: 'Sound & Battle Effects',
    soundOn: 'Enabled',
    soundOff: 'Muted',
    volumeLabel: 'SFX Volume',
    musicLabel: 'Background Music',
    musicSub: 'Multi-layered orchestral themes & hall ambience',
    musicVolumeLabel: 'Music Volume',
    musicStyleLabel: 'Music Style',
    musicHeroic: 'Heroic',
    musicMarch: 'War March',
    musicCalm: 'Calm Meadow',
    musicSteppe: 'Silk Steppe',
    musicSiege: 'Titan Siege',

    questsTitle: 'Missions & Hard Diamond Trials',
    questsSub: 'Resets simultaneously worldwide at 08:00 Uzbekistan Time (UTC+5)!',
    streakTitle: '-Day Login Streak',
    streakSub: 'Log in daily after 08:00 UZT to earn streak bonuses!',
    every24h: 'Daily at 08:00 UZT',
    resetAt08Uzt: 'Next Reset (08:00 UZT):',
    claimed: 'Claimed',
    claim: 'Claim',
    claimAllBtn: 'Claim All',
    questTabAll: 'All Missions',
    questTabDaily: 'Daily Gold',
    questTabTrials: 'Diamond Trials',
    inProgress: 'In Progress',
    hardTrialsHeading: '💎 Hard Diamond Trials (10 / 15 / 20 Diamonds)',
    dailyQuestsHeading: '🪙 Daily Gold Quests (Rotates at 08:00 UZT)',

    victoryTitle: '1v1 GLORIOUS VICTORY!',
    victorySub: 'The rival army and their mounted commander were crushed on the meadow!',
    defeatTitle: 'DEFEAT',
    defeatSub: 'Your commander fell in battle. Rally fresh units and strike back!',
    rewardSuffix: 'REWARD',
    goldCoins: 'Gold Coins',
    totalTreasury: 'Total Treasury',
    conqueredLabel: 'Rivals Defeated:',
    absorbedLabel: 'Commander Kills:',
    newBattle: 'Fight Again',
    mainMenu: 'Main Menu',

    mpTitle: '1v1 Live Multiplayer Arena',
    mpSub: 'Challenge friends by ID! Battle launches when BOTH commanders press Ready (Honor & Rank)',
    mpRewardText: 'Friendly 1v1 Duel:',
    mpFriendlyNote: 'No gold coins awarded in friend duels (Honor & Rank only)',
    mpSearchBtn: 'Quick Match Queue',
    mpSearching: 'Waiting for Opponent...',
    mpFound: '✓ Both Commanders Ready!',
    mpOnlineCount: 'Online Commanders',
    mpEnterBattle: 'READY FOR BATTLE',
    mpReadyState: 'Ready',
    mpNotReadyState: 'Waiting',

    lbTitle: 'Global World Rankings',
    lbSub: 'Top commanders and armies across the world',
    lbTopBadge: 'TOP COMMANDER',
    lbWins: 'wins',

    accTitle: 'Commander Account & Sign In',
    accSub: 'Password login (3 tries/hour), Google Sign-In & Player ID',
    accGoogle: 'Google Account',
    accLinked: 'Linked',
    accLinkBtn: 'Sign in with Google',
    accNotLinked: 'Not linked',
    accGear: 'Equipped Arsenal',
    accSword: 'Equipped Sword:',
    accArmor: 'Equipped Armor:',

    mgTitle: 'Cannon vs Warships Mini-Game',
    mgSub: 'Aim your coastal cannon accurately at moving ships! 3 cannonballs per try.',
    mgDailyLimit: 'Daily Limit:',
    mgShotsLeft: 'Shots Left:',
    mgHitsLabel: 'Ships Hit:',
    mgFireBtn: 'Fire Cannon (SPACE)',
    mgPlayAgain: 'Play Again',
    mgLimitReached: 'Daily limit of 5 attempts reached! Resets at 08:00 UZT.',
    mgRewardTable: '3/3 hits = 5 🪙 · 2/3 hits = 3 🪙 · 1/3 hit = 1 🪙',
    mgAngleLabel: 'Angle',
    mgPowerLabel: 'Power',
    mgShipsSunk: 'Warships Sunk!',
    mgLeftLabel: 'left',
  },
  ru: {
    appTitle: 'ВОЙНЫ ИМПЕРИЙ 3D',
    appSubtitle: '3D Стратегия 1 на 1 на Лугу',
    appTagline: 'Управляйте верховым Полководцем на бескрайнем лугу, соберите отряд и побеждайте реальных соперников 1v1!',
    gold: 'Золото',
    diamonds: 'Алмазы',
    level: 'Уровень',
    commanderRank: 'Полководец',
    dailyGiftBtn: 'Задания',
    shop: 'Магазин',
    leaderboard: 'Рейтинг',
    chat: 'Чат мира',
    settings: 'Настройки',
    startBattle: 'Начать Бой 1v1',
    challengeBtn: 'Челлендж (1–150)',
    challengeTitle: 'Имперский Челлендж (Уровни 1 – 150)',
    challengeSub: 'Пошаговое прохождение 150 этапов! На каждом 10-м уровне особое испытание и награда в алмазах!',
    challengeLaunch: 'Начать Этап',
    challengeNextBtn: 'Следующий Этап',
    challengeCompletedAll: 'Поздравляем! Все 150 уровней покорены!',
    myTeamBtn: 'Моя Команда',
    multiplayerArena: '1v1 Арена',
    shopAndPacks: 'Магазин и Войска',
    cannonMiniGame: 'Мини-Игра Пушка',
    footerHint: '🎮 WASD / Стрелки: Движение · SPACE (1× Ржание · 2× Прыжок · 3× Галоп) · F (1×/2×/3× Лук) · R: Щит',

    myTeamTitle: 'Моя Команда и Тактический Строй',
    myTeamSub: 'Соберите 5 отрядов и выберите 1 из 6 боевых построений с реальными бонусами',
    formationLabel: 'Построение (6 Тактик)',
    squadSlotsLabel: 'Состав Команды (5 отрядов)',
    teamMottoLabel: 'Боевой Клич Команды',
    saveTeamBtn: 'Сохранить Команду',
    tacticalPreviewLabel: 'Схема Построения',
    commanderShort: 'Командир',
    strikeStat: 'Атака',
    totalHpStat: 'Общее HP',
    speedStat: 'Скорость',

    chooseDifficulty: 'Выберите Сложность Боя 1v1',
    chooseDifficultySub: 'Настройте силу армии противника и награду за победу',
    easyTitle: 'ЛЁГКИЙ (EASY)',
    easyDesc: 'Сбалансированный бой для новичков. Меньше вражеских волн.',
    normalTitle: 'СРЕДНИЙ (NORMAL)',
    normalDesc: 'Тактическое сражение 1v1 с умным полководцем врага.',
    hardTitle: 'ТЯЖЁЛЫЙ (HARD)',
    hardDesc: 'Агрессивная кавалерия и мощный босс. (Идёт в зачёт 20 💎)',
    impossibleTitle: 'НЕВОЗМОЖНЫЙ (IMPOSSIBLE)',
    impossibleDesc: 'Беспощадная элитная армия! Испытание для великих полководцев.',
    winReward: 'Награда за победу:',
    launchBattle: 'Вступить в Бой',
    cancel: 'Отмена',

    shopTitle: 'Имперский Арсенал и Казармы',
    shopSub: 'Тайный сундук, Мечи, Доспехи, Полководцы и Элитные Войска (1 💎 = 10 🪙)',
    backToCompartments: '← Назад к разделам',
    openPack: 'Открыть Пак',
    viewItems: 'Открыть Список',
    mysteryCompartment: '1. Тайный Сундук Сокровищ',
    mysteryDesc: 'Мифические облики, навыки, алмазные мечи и золото!',
    swordsCompartment: '2. Коллекция Мечей',
    swordsDesc: '12 легендарных клинков до 4,000 🪙 (Экскалибур, Сабля Наполеона, Зульфикар)',
    armorsCompartment: '3. Древние Доспехи',
    armorsDesc: 'Рыцарская сталь, Драконья броня и Небесный доспех (видны в 3D бою!)',
    commandersCompartment: '4. 20 Великих Полководцев',
    commandersDesc: 'Амир Темур, Наполеон Бонапарт, Чингисхан, Саладин, Ганнибал и др.',
    unitsCompartment: '5. Виды Войск (Алмазы 💎)',
    unitsDesc: 'Курс 1 💎 = 10 🪙. Булавоносцы, Копейщики, Лучники, Рыцари и Кавалерия!',
    dropRatesTitle: 'Шансы выпадения:',
    rateMythic: '1.5% — Мифический Облик / Навык',
    rateDiamondSteel: '7.5% — Алмазный и Стальной Меч',
    rateRareArmor: '14% — Редкая Броня и Оружие',
    rateGold: '78% — Сокровища Золотом',
    swordsPackBtn: 'Пак Мечей (50 🪙)',
    armorsPackBtn: 'Пак Брони (50 🪙)',
    commandersPackBtn: 'Пак Полководцев (250 🪙)',
    mysteryPackBtn: 'Открыть Тайный Пак (100 🪙)',
    equipped: 'Надето',
    equip: 'Взять',
    wear: 'Надеть',
    buy: 'Купить',
    recruit: 'Нанять',
    selectedCommander: 'Активный Лидер',
    select: 'Выбрать',
    freeStarter: 'Бесплатно',
    owned: 'Куплено',
    notEnoughGold: 'Недостаточно золота!',
    notEnoughDiamonds: 'Недостаточно алмазов (💎)!',
    exchangeTitle: 'Обмен Золота на Алмазы (10 🪙 = 1 💎)',
    exchangeSub: 'Обменяйте 10 золотых монет на 1 алмаз для найма войск!',
    exchangeBtn: 'Обменять',
    exchangeModalTitle: 'Обмен Золото ⇄ Алмазы',
    exchangeRateBadge: '10 🪙 Золота = 1 💎 Алмаз',

    yourEmpire: 'Ваша Армия',
    countriesLabel: 'Резерв',
    armyLabel: 'Бойцы',
    enemyLabel: 'Враг',
    modeLabel: 'Режим',
    weaponLabel: 'Оружие',
    armorLabel: 'Броня',
    attackHint: 'WASD / Стрелки: Движение · SPACE (1× Ржание · 2× Прыжок · 3× Галоп) · F (1×/2×/3× Лук) · R: Щит',
    hidePanel: 'Скрыть панель',
    showPanel: 'Показать панель',
    restart: 'Заново',
    slashAbility: 'Удар Мечом',
    dashAbility: 'Рывок Коня',
    bowAbility: 'Выстрел из Лука',
    stormAbility: 'Удар Бури',
    shieldAbility: 'Железный Щит',
    arrowsAbility: 'Огненные Стрелы',
    hornAbility: 'Атака Конницы',
    stanceCharge: 'Натиск',
    stanceFollow: 'За мной',
    stanceHold: 'Держать строй',
    stanceFlank: 'Фланги',
    stanceSkirmish: 'Стычка',
    stanceRally: 'Кольцо щитов',
    minimapLabel: 'Радар Боя',
    commanderHp: 'HP Командира',
    enemyCommanderHp: 'Командир Врага',
    deployUnits: 'Вызов Войск:',
    overdriveAbility: 'Гнев Императора [R]',
    weatherLabel: 'Погода',
    cameraAngleBtn: 'Камера',

    settingsTitle: 'Настройки Игры',
    settingsSub: 'Язык, 3D Камера, Звуковые эффекты и Музыка',
    languageLabel: 'Язык (6 языков)',
    zoomLabel: 'Масштаб 3D Камеры',
    zoomSub: 'Настройте обзор от широкого поля до ближнего боя.',
    zoomWide: 'Широко (0.6x)',
    zoomMed: 'Средне (1.0x)',
    zoomClose: 'Близко (1.8x)',
    soundLabel: 'Звуки и Боевые Эффекты',
    soundOn: 'Вкл',
    soundOff: 'Выкл',
    volumeLabel: 'Громкость эффектов',
    musicLabel: 'Фоновая Музыка',
    musicSub: 'Многоголосый оркестр и боевые мелодии',
    musicVolumeLabel: 'Громкость музыки',
    musicStyleLabel: 'Стиль музыки',
    musicHeroic: 'Героическая',
    musicMarch: 'Военный Марш',
    musicCalm: 'Мирный Луг',
    musicSteppe: 'Степи Турана',
    musicSiege: 'Осада Крепости',

    questsTitle: 'Задания и Алмазные Испытания',
    questsSub: 'Единое обновление по всему миру ежедневно в 08:00 по времени Узбекистана (UTC+5)!',
    streakTitle: ' дн. серия входов',
    streakSub: 'Заходите после 08:00 UZT и забирайте награду!',
    every24h: 'Ежедневно в 08:00 UZT',
    resetAt08Uzt: 'Сброс (08:00 UZT):',
    claimed: 'Получено',
    claim: 'Забрать',
    claimAllBtn: 'Забрать Всё',
    questTabAll: 'Все',
    questTabDaily: 'Ежедневные',
    questTabTrials: 'Алмазные',
    inProgress: 'В процессе',
    hardTrialsHeading: '💎 Сложные Испытания (10 / 15 / 20 Алмазов)',
    dailyQuestsHeading: '🪙 Ежедневные Задания (сброс в 08:00 UZT)',

    victoryTitle: 'ВЕЛИКАЯ ПОБЕДА 1v1!',
    victorySub: 'Вражеская армия и её полководец сокрушены на поле боя!',
    defeatTitle: 'ПОРАЖЕНИЕ',
    defeatSub: 'Ваш полководец пал в бою. Соберите новые силы и ударьте снова!',
    rewardSuffix: 'НАГРАДА',
    goldCoins: 'Золотых Монет',
    totalTreasury: 'Казна',
    conqueredLabel: 'Повержено врагов:',
    absorbedLabel: 'Удары командира:',
    newBattle: 'Новый Бой',
    mainMenu: 'Главное Меню',

    mpTitle: 'Живая 1v1 Мультиплеер Арена',
    mpSub: 'Сразитесь с другом по ID! Бой начнётся, когда ОБА нажмут ГОТОВ (Честь и Рейтинг)',
    mpRewardText: 'Дружеская Дуэль:',
    mpFriendlyNote: 'В дружеских боях золото не начисляется (только Честь и Рейтинг)',
    mpSearchBtn: 'Быстрый Поиск Боя',
    mpSearching: 'Поиск Соперника...',
    mpFound: '✓ Оба Командира Готовы!',
    mpOnlineCount: 'Командиры Онлайн',
    mpEnterBattle: 'ГОТОВ К БОЮ',
    mpReadyState: 'Готов',
    mpNotReadyState: 'Ожидание',

    lbTitle: 'Мировой Глобальный Рейтинг',
    lbSub: 'Сильнейшие полководцы и армии мира',
    lbTopBadge: 'ТОП ПОЛКОВОДЕЦ',
    lbWins: 'побед',

    accTitle: 'Аккаунт и Вход Командира',
    accSub: 'Вход по паролю (3 попытки/час), Google и ID игрока',
    accGoogle: 'Google Аккаунт',
    accLinked: 'Подключен',
    accLinkBtn: 'Войти через Google',
    accNotLinked: 'Не привязан',
    accGear: 'Экипировка',
    accSword: 'Активный Меч:',
    accArmor: 'Активная Броня:',

    mgTitle: 'Мини-Игра Пушка против Кораблей',
    mgSub: 'Наведите пушку на движущиеся корабли! 3 ядра на попытку.',
    mgDailyLimit: 'Дневной лимит:',
    mgShotsLeft: 'Осталось ядер:',
    mgHitsLabel: 'Попаданий:',
    mgFireBtn: 'Огонь! (SPACE)',
    mgPlayAgain: 'Играть Снова',
    mgLimitReached: 'Дневной лимит (5 игр) исчерпан! Обновление в 08:00 UZT.',
    mgRewardTable: '3/3 = 5 🪙 · 2/3 = 3 🪙 · 1/3 = 1 🪙',
    mgAngleLabel: 'Угол',
    mgPowerLabel: 'Сила',
    mgShipsSunk: 'Кораблей потоплено!',
    mgLeftLabel: 'осталось',
  },
  tr: {
    appTitle: 'İMPARATORLUK SAVAŞLARI',
    appSubtitle: '3D 1v1 Çayır Stratejisi',
    appTagline: 'Atlı komutanını bizzat yönet, 5 birlikli takımını kur ve gerçek oyunculara karşı 1v1 düelloda zafer kazan!',
    gold: 'Altın',
    diamonds: 'Elmas',
    level: 'Seviye',
    commanderRank: 'Komutan',
    dailyGiftBtn: 'Görevler',
    shop: 'Mağaza',
    leaderboard: 'Sıralama',
    chat: 'Dünya Sohbeti',
    settings: 'Ayarlar',
    startBattle: '1v1 Savaş Başlat',
    challengeBtn: 'Meydan Okuma (1–150)',
    challengeTitle: 'İmparatorluk Meydan Okuması (1 – 150)',
    challengeSub: 'Adım adım 150 savaş aşaması! Her 10. seviyede Özel Koşul ve Elmas ödülü!',
    challengeLaunch: 'Aşamayı Başlat',
    challengeNextBtn: 'Sonraki Aşama',
    challengeCompletedAll: 'Tebrikler! Tüm 150 seviye fethedildi!',
    myTeamBtn: 'Takımım',
    multiplayerArena: '1v1 Arena',
    shopAndPacks: 'Mağaza ve Birlik',
    cannonMiniGame: 'Top Mini Oyunu',
    footerHint: '🎮 WASD / Oklar: Hareket · SPACE (1× Kişne · 2× Sıçra · 3× Dörtnala) · F (1×/2×/3× Yay) · R: Kalkan',

    myTeamTitle: 'Takımım ve Taktik Diziliş',
    myTeamSub: '5 ön saf birliği seç ve gerçek savaş bonusu veren 6 taktik dizilişten birini belirle',
    formationLabel: 'Savaş Dizilişi (6 Taktik)',
    squadSlotsLabel: 'Takım Kadrosu (5 Birlik)',
    teamMottoLabel: 'Takım Sloganı',
    saveTeamBtn: 'Takımı Kaydet',
    tacticalPreviewLabel: 'Saha Taktik Önizlemesi',
    commanderShort: 'Komutan',
    strikeStat: 'Saldırı',
    totalHpStat: 'Toplam Can',
    speedStat: 'Hız',

    chooseDifficulty: '1v1 Savaş Zorluğunu Seç',
    chooseDifficultySub: 'Çayırdaki rakip ordunun gücünü ve zafer ödülünü seç',
    easyTitle: 'KOLAY (EASY)',
    easyDesc: 'Yeni komutanlar için dengeli 1v1 çarpışma.',
    normalTitle: 'ORTA (NORMAL)',
    normalDesc: 'Akıllı rakip komutan ve dengeli taktik savaş.',
    hardTitle: 'ZOR (HARD)',
    hardDesc: 'Güçlü şövalye dalgaları ve zorlu boss. (20 💎 görevine sayılır)',
    impossibleTitle: 'İMKANSIZ (IMPOSSIBLE)',
    impossibleDesc: 'Acımasız elit ordu! Gerçek komutanlık sınavı.',
    winReward: 'Zafer ödülü:',
    launchBattle: 'Savaşa Gir',
    cancel: 'İptal',

    shopTitle: 'İmparatorluk Cephaneliği ve Kışla',
    shopSub: 'Gizemli Kutu, Kılıçlar, Zırhlar, Komutanlar ve Elmas Birlikler (1 💎 = 10 🪙)',
    backToCompartments: '← Tüm Bölümlere Dön',
    openPack: 'Paket Aç',
    viewItems: 'Öğeleri Gör',
    mysteryCompartment: '1. Gizemli Hazine Paketi',
    mysteryDesc: 'Efsanevi görünümler, özel yetenekler, elmas kılıçlar ve altınlar!',
    swordsCompartment: '2. Kılıç Koleksiyonu',
    swordsDesc: '4.000 🪙 değerine kadar 12 tarihi kılıç (Zülfikar, Ekskalibur, Napolyon)',
    armorsCompartment: '3. Kadim Zırhlar',
    armorsDesc: 'İmparatorluk zırhları, Şövalye ve Ejderha zırhı (3D savaşta görünür!)',
    commandersCompartment: '4. 20 Büyük Komutan',
    commandersDesc: 'Emir Timur, Fatih Sultan Mehmed, Sultan Alparslan, Napolyon ve daha fazlası',
    unitsCompartment: '5. Birlik Türleri (Elmas 💎)',
    unitsDesc: '1 💎 = 10 🪙. Gürzlü Savaşçı, Mızrakçı, Okçu, Şövalye ve Süvari aç!',
    dropRatesTitle: 'Kutu Çıkma Oranları:',
    rateMythic: '%1.5 — Nadir Görünüm / Yetenek',
    rateDiamondSteel: '%7.5 — Elmas ve Çelik Kılıç',
    rateRareArmor: '%14 — Nadir Zırh ve Silah',
    rateGold: '%78 — Hazine Altını',
    swordsPackBtn: 'Kılıç Paketi (50 🪙)',
    armorsPackBtn: 'Zırh Paketi (50 🪙)',
    commandersPackBtn: 'Komutan Paketi (250 🪙)',
    mysteryPackBtn: 'Gizemli Paket Aç (100 🪙)',
    equipped: 'Kuşanıldı',
    equip: 'Kuşan',
    wear: 'Giy',
    buy: 'Satın Al',
    recruit: 'Askere Al',
    selectedCommander: 'Aktif Komutan',
    select: 'Seç',
    freeStarter: 'Ücretsiz',
    owned: 'Sahipsin',
    notEnoughGold: 'Yeterli altın yok!',
    notEnoughDiamonds: 'Yeterli Elmas (💎) yok!',
    exchangeTitle: 'Altın ⇄ Elmas Dönüşümü (10 🪙 = 1 💎)',
    exchangeSub: '10 altını 1 elmasa çevirip güçlü birlikler aç!',
    exchangeBtn: 'Dönüştür',
    exchangeModalTitle: 'Altın ⇄ Elmas Takası',
    exchangeRateBadge: '10 🪙 Altın = 1 💎 Elmas',

    yourEmpire: 'Ordunuz',
    countriesLabel: 'Yedek',
    armyLabel: 'Asker',
    enemyLabel: 'Rakip',
    modeLabel: 'Mod',
    weaponLabel: 'Silah',
    armorLabel: 'Zırh',
    attackHint: 'WASD / Oklar: Hareket · SPACE (1× Kişne · 2× Sıçra · 3× Dörtnala) · F (1×/2×/3× Yay) · R: Kalkan',
    hidePanel: 'Paneli Gizle',
    showPanel: 'Paneli Göster',
    restart: 'Yeniden Başlat',
    slashAbility: 'Kılıç Darbesi',
    dashAbility: 'Süvari Atılışı',
    bowAbility: 'Yay Atışı',
    stormAbility: 'Fırtına Darbesi',
    shieldAbility: 'Demir Kalkan',
    arrowsAbility: 'Ateşli Oklar',
    hornAbility: 'Süvari Hücumu',
    stanceCharge: 'Hücum',
    stanceFollow: 'Takip Et',
    stanceHold: 'Hattı Tut',
    stanceFlank: 'Kanat Kuşatması',
    stanceSkirmish: 'Çarpışma',
    stanceRally: 'Koruma Çemberi',
    minimapLabel: 'Savaş Radarı',
    commanderHp: 'Komutan Canı',
    enemyCommanderHp: 'Rakip Komutan',
    deployUnits: 'Birlik Çağır:',
    overdriveAbility: 'İmparator Gazabı [R]',
    weatherLabel: 'Hava Durumu',
    cameraAngleBtn: 'Kamera',

    settingsTitle: 'Oyun Ayarları',
    settingsSub: 'Dil, 3D Yakınlaştırma, Ses ve Arka Plan Müziği',
    languageLabel: 'Oyun Dili (6 Dil)',
    zoomLabel: '3D Kamera Yakınlaştırma',
    zoomSub: 'Geniş çayır görünümünden yakın çarpışmaya kadar ayarla.',
    zoomWide: 'Geniş (0.6x)',
    zoomMed: 'Orta (1.0x)',
    zoomClose: 'Yakın (1.8x)',
    soundLabel: 'Ses ve Savaş Efektleri',
    soundOn: 'Açık',
    soundOff: 'Kapalı',
    volumeLabel: 'Efekt Sesi',
    musicLabel: 'Arka Plan Müziği',
    musicSub: 'Çok sesli orkestra ve savaş ezgileri',
    musicVolumeLabel: 'Müzik Sesi',
    musicStyleLabel: 'Müzik Tarzı',
    musicHeroic: 'Kahramanlık',
    musicMarch: 'Savaş Marşı',
    musicCalm: 'Sakin Çayır',
    musicSteppe: 'Turan Bozkırı',
    musicSiege: 'Kale Kuşatması',

    questsTitle: 'Görevler ve Zor Elmas Şartları',
    questsSub: 'Dünya genelinde her gün Özbekistan saatiyle 08:00’de (UTC+5) aynı anda yenilenir!',
    streakTitle: ' Günlük Seri',
    streakSub: 'Her gün 08:00 (UZT) sonrası giriş yap ve ödülünü al!',
    every24h: 'Her gün 08:00 UZT',
    resetAt08Uzt: 'Yenilenme (08:00 UZT):',
    claimed: 'Alındı',
    claim: 'Al',
    claimAllBtn: 'Hepsini Al',
    questTabAll: 'Tümü',
    questTabDaily: 'Günlük Altın',
    questTabTrials: 'Elmas Şartları',
    inProgress: 'Devam Ediyor',
    hardTrialsHeading: '💎 Zor Elmas Görevleri (10 / 15 / 20 Elmas)',
    dailyQuestsHeading: '🪙 Günlük Altın Görevleri (08:00 UZT yenilenir)',

    victoryTitle: '1v1 BÜYÜK ZAFER!',
    victorySub: 'Rakip ordu ve komutanı çayırda bozguna uğratıldı!',
    defeatTitle: 'YENİLGİ',
    defeatSub: 'Komutanın düştü. Yeni birlikler topla ve tekrar saldır!',
    rewardSuffix: 'ÖDÜLÜ',
    goldCoins: 'Altın Sikke',
    totalTreasury: 'Toplam Hazine',
    conqueredLabel: 'Yenilen Düşman:',
    absorbedLabel: 'Komutan Vuruşu:',
    newBattle: 'Yeni Savaş',
    mainMenu: 'Ana Menü',

    mpTitle: '1v1 Canlı Çok Oyunculu Arena',
    mpSub: 'ID ile arkadaşınla savaş! İki taraf da HAZIR bastığında başlar (Onur ve Sıralama)',
    mpRewardText: 'Dostluk Düellosu:',
    mpFriendlyNote: 'Arkadaş maçlarında altın verilmez (Onur ve Sıralama)',
    mpSearchBtn: 'Hızlı Eşleşme',
    mpSearching: 'Rakip Aranıyor...',
    mpFound: '✓ İki Komutan da Hazır!',
    mpOnlineCount: 'Çevrimiçi Komutanlar',
    mpEnterBattle: 'HAZIR (Savaşı Başlat)',
    mpReadyState: 'Hazır',
    mpNotReadyState: 'Bekliyor',

    lbTitle: 'Küresel Dünya Sıralaması',
    lbSub: 'Dünyanın en güçlü komutanları ve orduları',
    lbTopBadge: 'ZİRVE KOMUTAN',
    lbWins: 'zafer',

    accTitle: 'Komutan Hesabı ve Giriş',
    accSub: 'Şifreli giriş (saatte 3 deneme), Google ve Oyuncu ID',
    accGoogle: 'Google Hesabı',
    accLinked: 'Bağlı',
    accLinkBtn: 'Google ile Giriş Yap',
    accNotLinked: 'Bağlı değil',
    accGear: 'Kuşanılan Teçhizat',
    accSword: 'Aktif Kılıç:',
    accArmor: 'Aktif Zırh:',

    mgTitle: 'Top ve Savaş Gemisi Mini Oyunu',
    mgSub: 'Kıyı topunu hareketli gemilere nişan al! Her turda 3 gülle.',
    mgDailyLimit: 'Günlük Limit:',
    mgShotsLeft: 'Kalan Gülle:',
    mgHitsLabel: 'İsabet:',
    mgFireBtn: 'Ateşle (SPACE)',
    mgPlayAgain: 'Tekrar Oyna',
    mgLimitReached: 'Bugünkü 5 deneme doldu! 08:00 UZT’de yenilenir.',
    mgRewardTable: '3/3 = 5 🪙 · 2/3 = 3 🪙 · 1/3 = 1 🪙',
    mgAngleLabel: 'Açı',
    mgPowerLabel: 'Güç',
    mgShipsSunk: 'Gemi Batırıldı!',
    mgLeftLabel: 'kaldı',
  },
  kk: {
    appTitle: 'ИМПЕРИЯ СОҒЫСТАРЫ 3D',
    appSubtitle: '3D 1v1 Жазық Стратегиясы',
    appTagline: 'Жасыл жазықта салт атты қолбасшыны басқарып, жасағыңды құр да, 1v1 шайқаста қарсыласты жең!',
    gold: 'Алтын',
    diamonds: 'Алмас',
    level: 'Деңгей',
    commanderRank: 'Қолбасшы',
    dailyGiftBtn: 'Тапсырмалар',
    shop: 'Дүкен',
    leaderboard: 'Рейтинг',
    chat: 'Жаһандық Чат',
    settings: 'Баптаулар',
    startBattle: '1v1 Шайқасты Бастау',
    challengeBtn: 'Сынақ (1–150)',
    challengeTitle: 'Империя Сынағы (1 – 150 Деңгей)',
    challengeSub: '1-ден 150-ге дейін кезең-кезеңімен шайқас! Әр 10-деңгейде ерекше шарт пен Алмас сыйлығы!',
    challengeLaunch: 'Кезеңді Бастау',
    challengeNextBtn: 'Келесі Кезең',
    challengeCompletedAll: 'Құттықтаймыз! Барлық 150 деңгей бағындырылды!',
    myTeamBtn: 'Менің Тобым',
    multiplayerArena: '1v1 Арена',
    shopAndPacks: 'Дүкен мен Әскер',
    cannonMiniGame: 'Зеңбірек Мини-Ойыны',
    footerHint: '🎮 WASD / Бағыттар: Қозғалыс · SPACE (1× Кісінеу · 2× Секіру · 3× Шабыс) · F (1×/2×/3× Садақ) · R: Қалқан',

    myTeamTitle: 'Менің Тобым және Тактикалық Сап',
    myTeamSub: 'Алдыңғы 5 жасақты таңдап, 6 түрлі жауынгерлік саптың бірін құрыңыз',
    formationLabel: 'Сап Түрі (6 Тактика)',
    squadSlotsLabel: 'Топ Құрамы (5 жасақ)',
    teamMottoLabel: 'Жауынгерлік Ұран',
    saveTeamBtn: 'Топты Сақтау',
    tacticalPreviewLabel: 'Шайқас Сабының Көрінісі',
    commanderShort: 'Қолбасшы',
    strikeStat: 'Соққы',
    totalHpStat: 'Жалпы Өмір',
    speedStat: 'Жылдамдық',

    chooseDifficulty: '1v1 Шайқас Қиындығын Таңдаңыз',
    chooseDifficultySub: 'Қарсылас әскерінің күші мен жеңіс сыйлығын таңдаңыз',
    easyTitle: 'ОҢАЙ (EASY)',
    easyDesc: 'Жаңа қолбасшыларға арналған теңгерімді шайқас.',
    normalTitle: 'ОРТАША (NORMAL)',
    normalDesc: 'Ақылды қарсыласпен тактикалық 1v1 айқас.',
    hardTitle: 'ҚИЫН (HARD)',
    hardDesc: 'Қарқынды рыцарьлар мен күшті қолбасшы. (20 💎 шартына саналады)',
    impossibleTitle: 'МҮМКІН ЕМЕС (IMPOSSIBLE)',
    impossibleDesc: 'Аяусыз элиталық армия! Нағыз сардар сынағы.',
    winReward: 'Жеңіс сыйлығы:',
    launchBattle: 'Шайқасқа Кіру',
    cancel: 'Болдырмау',

    shopTitle: 'Империя Дүкені мен Казармы',
    shopSub: 'Құпия сандық, Қылыштар, Сауыттар, Қолбасшылар және Әскер (1 💎 = 10 🪙)',
    backToCompartments: '← Бөлімдерге Қайту',
    openPack: 'Пак Ашу',
    viewItems: 'Топтаманы Көру',
    mysteryCompartment: '1. Құпия Қазына Пакі',
    mysteryDesc: 'Аңызға айналған заттар, алмас қылыштар және алтын тиындар!',
    swordsCompartment: '2. Қылыштар Топтамасы',
    swordsDesc: '4,000 🪙 дейінгі 12 тарихи қылыш (Зүлфіқар, Экскалибур, Наполеон)',
    armorsCompartment: '3. Көне Сауыттар',
    armorsDesc: 'Рыцарь болаты, Айдаһар және Аспан сауыттары (3D шайқаста көрінеді!)',
    commandersCompartment: '4. 20 Ұлы Қолбасшы',
    commandersDesc: 'Әмір Темір, Шыңғыс хан, Жалаладдин, Наполеон және т.б.',
    unitsCompartment: '5. Әскер Түрлері (Алмас 💎)',
    unitsDesc: '1 💎 = 10 🪙. Шоқпаршы, Найзагер, Садақшы, Рыцарь және Атты әскер!',
    dropRatesTitle: 'Сандықтан Түсу Мүмкіндігі:',
    rateMythic: '1.5% — Аңызға Айналған Зат',
    rateDiamondSteel: '7.5% — Алмас және Болат Қылыш',
    rateRareArmor: '14% — Сирек Сауыт пен Қару',
    rateGold: '78% — Алтын Қазына',
    swordsPackBtn: 'Қылыштар Пакі (50 🪙)',
    armorsPackBtn: 'Сауыттар Пакі (50 🪙)',
    commandersPackBtn: 'Қолбасшы Пакі (250 🪙)',
    mysteryPackBtn: 'Құпия Пак Ашу (100 🪙)',
    equipped: 'Тағылған',
    equip: 'Тағу',
    wear: 'Кию',
    buy: 'Сатып Алу',
    recruit: 'Жалдау',
    selectedCommander: 'Бас Қолбасшы',
    select: 'Таңдау',
    freeStarter: 'Тегін',
    owned: 'Бар',
    notEnoughGold: 'Алтын жеткіліксіз!',
    notEnoughDiamonds: 'Алмас (💎) жеткіліксіз!',
    exchangeTitle: 'Алтын ⇄ Алмас Айырбастау (10 🪙 = 1 💎)',
    exchangeSub: '10 алтын тиынды 1 алмасқа айналдырып мықты әскер ашыңыз!',
    exchangeBtn: 'Айырбастау',
    exchangeModalTitle: 'Алтын ⇄ Алмас Айырбасы',
    exchangeRateBadge: '10 🪙 Алтын = 1 💎 Алмас',

    yourEmpire: 'Сіздің Әскеріңіз',
    countriesLabel: 'Қор',
    armyLabel: 'Жауынгер',
    enemyLabel: 'Қарсылас',
    modeLabel: 'Режим',
    weaponLabel: 'Қару',
    armorLabel: 'Сауыт',
    attackHint: 'WASD / Бағыттар · SPACE (1× Кісінеу · 2× Секіру · 3× Шабыс) · F (1×/2×/3× Садақ) · R: Қалқан',
    hidePanel: 'Жасыру',
    showPanel: 'Панельді Көрсету',
    restart: 'Қайта Бастау',
    slashAbility: 'Қылыш Соққысы',
    dashAbility: 'Ат Серпілісі',
    bowAbility: 'Садақ Ату',
    stormAbility: 'Дауыл Соққысы',
    shieldAbility: 'Темір Қалқан',
    arrowsAbility: 'Отты Жебелер',
    hornAbility: 'Атты Шабуыл',
    stanceCharge: 'Шабуыл',
    stanceFollow: 'Еру',
    stanceHold: 'Қорғаныс',
    stanceFlank: 'Қанат Қоршауы',
    stanceSkirmish: 'Алдау Шабуылы',
    stanceRally: 'Қалқан Шеңбер',
    minimapLabel: 'Шайқас Радары',
    commanderHp: 'Қолбасшы Өмірі',
    enemyCommanderHp: 'Қарсылас Қолбасшы',
    deployUnits: 'Әскер Шақыру:',
    overdriveAbility: 'Император Қаһары [R]',
    weatherLabel: 'Ауа райы',
    cameraAngleBtn: 'Камера',

    settingsTitle: 'Ойын Баптаулары',
    settingsSub: 'Тіл, 3D Камера, Дыбыс және Фондық Музыка',
    languageLabel: 'Тіл (6 тіл)',
    zoomLabel: '3D Камера Масштабы',
    zoomSub: 'Кең жазықтан жақын жекпе-жекке дейін реттеңіз.',
    zoomWide: 'Кең (0.6x)',
    zoomMed: 'Орташа (1.0x)',
    zoomClose: 'Жақын (1.8x)',
    soundLabel: 'Дыбыс және Әсерлер',
    soundOn: 'Қосулы',
    soundOff: 'Өшірулі',
    volumeLabel: 'Әсер дыбысы',
    musicLabel: 'Фондық Музыка',
    musicSub: 'Көп дауысты оркестр мен жауынгерлік әуендер',
    musicVolumeLabel: 'Музыка деңгейі',
    musicStyleLabel: 'Музыка стилі',
    musicHeroic: 'Қаһармандық',
    musicMarch: 'Әскери Марш',
    musicCalm: 'Тыныш Дала',
    musicSteppe: 'Тұран Даласы',
    musicSiege: 'Қамал Қоршауы',

    questsTitle: 'Тапсырмалар мен Алмас Шарттары',
    questsSub: 'Бүкіл әлемде күн сайын Өзбекстан уақытымен 08:00-де (UTC+5) бір уақытта жаңарады!',
    streakTitle: ' күндік тізбек',
    streakSub: 'Күн сайын 08:00 (UZT) кейін кіріп, сыйлық алыңыз!',
    every24h: 'Күнде 08:00 UZT',
    resetAt08Uzt: 'Жаңару (08:00 UZT):',
    claimed: 'Алынды',
    claim: 'Алу',
    claimAllBtn: 'Бәрін Алу',
    questTabAll: 'Барлығы',
    questTabDaily: 'Күнделікті',
    questTabTrials: 'Алмас Шарттары',
    inProgress: 'Орындалуда',
    hardTrialsHeading: '💎 Қиын Алмас Шарттары (10 / 15 / 20 Алмас)',
    dailyQuestsHeading: '🪙 Күнделікті Тапсырмалар (08:00 UZT жаңарады)',

    victoryTitle: '1v1 ҰЛЫ ЖЕҢІС!',
    victorySub: 'Қарсылас әскері мен қолбасшысы талқандалды!',
    defeatTitle: 'ЖЕҢІЛІС',
    defeatSub: 'Қолбасшыңыз құлады. Жаңа күш жинап, қайта шайқасыңыз!',
    rewardSuffix: 'СЫЙЛЫҒЫ',
    goldCoins: 'Алтын Тиын',
    totalTreasury: 'Жалпы Қазына',
    conqueredLabel: 'Жеңілген Жау:',
    absorbedLabel: 'Қолбасшы Соққысы:',
    newBattle: 'Жаңа Шайқас',
    mainMenu: 'Басты Мәзір',

    mpTitle: '1v1 Тікелей Мультиплеер Арена',
    mpSub: 'ID арқылы досыңызбен шайқасыңыз! Екі жақ та ДАЙЫН басқанда басталады',
    mpRewardText: 'Достық Дуэль:',
    mpFriendlyNote: 'Достар арасында алтын берілмейді (Абырой және Рейтинг)',
    mpSearchBtn: 'Жылдам Қарсылас Іздеу',
    mpSearching: 'Қарсылас Күтілуде...',
    mpFound: '✓ Екі Қолбасшы да Дайын!',
    mpOnlineCount: 'Онлайн Қолбасшылар',
    mpEnterBattle: 'ДАЙЫН (Шайқасты Бастау)',
    mpReadyState: 'Дайын',
    mpNotReadyState: 'Күтуде',

    lbTitle: 'Әлемдік Жаһандық Рейтинг',
    lbSub: 'Әлемдегі ең мықты қолбасшылар мен әскерлер',
    lbTopBadge: 'ҮЗДІК САРДАР',
    lbWins: 'жеңіс',

    accTitle: 'Қолбасшы Тіркелгісі және Кіру',
    accSub: 'Құпиясөзбен кіру (сағатына 3 әрекет), Google және ID',
    accGoogle: 'Google Тіркелгісі',
    accLinked: 'Қосылған',
    accLinkBtn: 'Google арқылы кіру',
    accNotLinked: 'Қосылмаған',
    accGear: 'Жауынгерлік Жабдық',
    accSword: 'Тағылған Қылыш:',
    accArmor: 'Тағылған Сауыт:',

    mgTitle: 'Зеңбірек және Кеме Мини-Ойыны',
    mgSub: 'Кемелерге дәлдеп атыңыз! Әр айналымда 3 оқ.',
    mgDailyLimit: 'Күндік Шек:',
    mgShotsLeft: 'Қалған Оқ:',
    mgHitsLabel: 'Тигені:',
    mgFireBtn: 'Ату (SPACE)',
    mgPlayAgain: 'Қайта Ойнау',
    mgLimitReached: 'Бүгінгі 5 мүмкіндік бітті! 08:00 UZT-де жаңарады.',
    mgRewardTable: '3/3 = 5 🪙 · 2/3 = 3 🪙 · 1/3 = 1 🪙',
    mgAngleLabel: 'Бұрыш',
    mgPowerLabel: 'Күш',
    mgShipsSunk: 'Кеме Батырылды!',
    mgLeftLabel: 'қалды',
  },
  ar: {
    appTitle: 'حروب الإمبراطورية 3D',
    appSubtitle: 'استراتيجية الميدان 1 ضد 1',
    appTagline: 'تحكم بقائدك الفارس مباشرة في المرج الأخضر، كوّن فريقك وانتصر في مبارزات حية 1 ضد 1!',
    gold: 'ذهب',
    diamonds: 'ألماس',
    level: 'المستوى',
    commanderRank: 'القائد',
    dailyGiftBtn: 'المهام',
    shop: 'المتجر',
    leaderboard: 'التصنيف',
    chat: 'الدردشة',
    settings: 'الإعدادات',
    startBattle: 'ابدأ معركة 1 ضد 1',
    challengeBtn: 'التحدي (1–150)',
    challengeTitle: 'تحدي الإمبراطورية (1 – 150)',
    challengeSub: 'تقدم مرحلة بمرحلة! كل 10 مستويات تحتوي على شرط خاص ومكافأة ألماس!',
    challengeLaunch: 'ابدأ المرحلة',
    challengeNextBtn: 'المرحلة التالية',
    challengeCompletedAll: 'مبارك! تم فتح جميع الـ 150 مرحلة!',
    myTeamBtn: 'فريقي',
    multiplayerArena: 'ساحة 1v1',
    shopAndPacks: 'المتجر والجنود',
    cannonMiniGame: 'لعبة المدفع',
    footerHint: '🎮 WASD / الأسهم: حركة · SPACE (1× صهيل · 2× قفز · 3× اندفاع) · F (1×/2×/3× قوس) · R: درع',

    myTeamTitle: 'فريقي والتشكيلة التكتيكية',
    myTeamSub: 'اختر 5 فرق مقاتلة وتشكيلة من بين 6 خطط قتالية بمزايا حقيقية',
    formationLabel: 'تشكيلة القتال (6 خطط)',
    squadSlotsLabel: 'تشكيلة الفريق (5 فرق)',
    teamMottoLabel: 'شعار الفريق',
    saveTeamBtn: 'حفظ الفريق',
    tacticalPreviewLabel: 'معاينة الميدان',
    commanderShort: 'القائد',
    strikeStat: 'الهجوم',
    totalHpStat: 'الصحة',
    speedStat: 'السرعة',

    chooseDifficulty: 'اختر صعوبة معركة 1 ضد 1',
    chooseDifficultySub: 'حدد قوة جيش الخصم ومكافأة النصر',
    easyTitle: 'سهل (EASY)',
    easyDesc: 'معركة متوازنة للقادة الجدد.',
    normalTitle: 'متوسط (NORMAL)',
    normalDesc: 'مواجهة تكتيكية متكافئة 1 ضد 1.',
    hardTitle: 'صعب (HARD)',
    hardDesc: 'فرسان شرسون وزعيم قوي. (يحتسب لمهمة 20 💎)',
    impossibleTitle: 'مستحيل (IMPOSSIBLE)',
    impossibleDesc: 'جيش نخبة لا يرحم! اختبار القادة العظام.',
    winReward: 'مكافأة الفوز:',
    launchBattle: 'ادخل المعركة',
    cancel: 'إلغاء',

    shopTitle: 'ترسانة الإمبراطورية والثكنات',
    shopSub: 'صندوق الغموض، السيوف، الدروع، القادة والجنود (1 💎 = 10 🪙)',
    backToCompartments: '← العودة للأقسام',
    openPack: 'افتح الحزمة',
    viewItems: 'عرض العناصر',
    mysteryCompartment: '1. صندوق الكنز الغامض',
    mysteryDesc: 'مظاهر أسطورية، قدرات خاصة، سيوف وذهب!',
    swordsCompartment: '2. مجموعة السيوف',
    swordsDesc: '12 سيفاً تاريخياً وأسطورياً حتى 4,000 🪙',
    armorsCompartment: '3. الدروع القديمة',
    armorsDesc: 'دروع الإمبراطور والفارس والتنين (تظهر في المعركة 3D!)',
    commandersCompartment: '4. 20 قائداً عظيماً',
    commandersDesc: 'صلاح الدين الأيوبي، الأمير تيمور، نابليون، خالد بن الوليد والمزيد',
    unitsCompartment: '5. أنواع الجنود (ألماس 💎)',
    unitsDesc: '1 💎 = 10 🪙. افتح الرماحين، الرماة، الفرسان والمدرعين!',
    dropRatesTitle: 'نسب الحظ:',
    rateMythic: '1.5% — عنصر أسطوري',
    rateDiamondSteel: '7.5% — سيف ألماس وفولاذ',
    rateRareArmor: '14% — درع وسلاح نادر',
    rateGold: '78% — عملات ذهبية',
    swordsPackBtn: 'حزمة السيوف (50 🪙)',
    armorsPackBtn: 'حزمة الدروع (50 🪙)',
    commandersPackBtn: 'حزمة القادة (250 🪙)',
    mysteryPackBtn: 'افتح الحزمة الغامضة (100 🪙)',
    equipped: 'مجهز',
    equip: 'تجهيز',
    wear: 'ارتداء',
    buy: 'شراء',
    recruit: 'تجنيد',
    selectedCommander: 'القائد النشط',
    select: 'اختر',
    freeStarter: 'مجاني',
    owned: 'مملوك',
    notEnoughGold: 'الذهب غير كافٍ!',
    notEnoughDiamonds: 'الألماس (💎) غير كافٍ!',
    exchangeTitle: 'تحويل الذهب إلى ألماس (10 🪙 = 1 💎)',
    exchangeSub: 'حوّل 10 عملات ذهبية إلى ألماسة واحدة لفتح الجنود!',
    exchangeBtn: 'تحويل',
    exchangeModalTitle: 'صراف الذهب ⇄ الألماس',
    exchangeRateBadge: '10 🪙 ذهب = 1 💎 ألماس',

    yourEmpire: 'جيشك',
    countriesLabel: 'الاحتياطي',
    armyLabel: 'جندي',
    enemyLabel: 'الخصم',
    modeLabel: 'الوضع',
    weaponLabel: 'السلاح',
    armorLabel: 'الدرع',
    attackHint: 'WASD / الأسهم للحركة · SPACE (1× صهيل · 2× قفز · 3× اندفاع) · F (1×/2×/3× قوس) · R: درع',
    hidePanel: 'إخفاء اللوحة',
    showPanel: 'إظهار اللوحة',
    restart: 'إعادة',
    slashAbility: 'ضربة سيف',
    dashAbility: 'اندفاع الفارس',
    bowAbility: 'رمية قوس',
    stormAbility: 'ضربة العاصفة',
    shieldAbility: 'الدرع الحديدي',
    arrowsAbility: 'أسهم نارية',
    hornAbility: 'هجوم الفرسان',
    stanceCharge: 'هجوم',
    stanceFollow: 'اتبعني',
    stanceHold: 'ثبات',
    stanceFlank: 'التفاف',
    stanceSkirmish: 'مناوشة',
    stanceRally: 'حماية القائد',
    minimapLabel: 'رادار المعركة',
    commanderHp: 'صحة القائد',
    enemyCommanderHp: 'قائد الخصم',
    deployUnits: 'نشر الجنود:',
    overdriveAbility: 'غضب الإمبراطور [R]',
    weatherLabel: 'الطقس',
    cameraAngleBtn: 'الكاميرا',

    settingsTitle: 'إعدادات اللعبة',
    settingsSub: 'اللغة، تكبير 3D، الصوت والموسيقى',
    languageLabel: 'اللغة (6 لغات)',
    zoomLabel: 'تقريب الكاميرا 3D',
    zoomSub: 'اضبط زاوية الرؤية من المرج الواسع إلى القتال القريب.',
    zoomWide: 'واسع (0.6x)',
    zoomMed: 'متوسط (1.0x)',
    zoomClose: 'قريب (1.8x)',
    soundLabel: 'المؤثرات الصوتية',
    soundOn: 'مفعّل',
    soundOff: 'مكتوم',
    volumeLabel: 'مستوى الصوت',
    musicLabel: 'موسيقى الخلفية',
    musicSub: 'ألحان أوركسترالية متعددة الطبقات',
    musicVolumeLabel: 'مستوى الموسيقى',
    musicStyleLabel: 'نمط الموسيقى',
    musicHeroic: 'ملحمي',
    musicMarch: 'زحف حربي',
    musicCalm: 'مرج هادئ',
    musicSteppe: 'سهوب توران',
    musicSiege: 'حصار القلعة',

    questsTitle: 'المهام وتحديات الألماس الصعبة',
    questsSub: 'تتجدد يومياً في تمام 08:00 صباحاً بتوقيت أوزبكستان (UTC+5) في كل العالم!',
    streakTitle: ' أيام متتالية',
    streakSub: 'سجّل الدخول يومياً بعد 08:00 بتوقيت أوزبكستان!',
    every24h: 'يومياً 08:00 UZT',
    resetAt08Uzt: 'التحديث (08:00 UZT):',
    claimed: 'تم الاستلام',
    claim: 'استلام',
    claimAllBtn: 'استلام الكل',
    questTabAll: 'الكل',
    questTabDaily: 'اليومية',
    questTabTrials: 'تحديات الألماس',
    inProgress: 'قيد التنفيذ',
    hardTrialsHeading: '💎 تحديات الألماس الصعبة (10 / 15 / 20 ألماس)',
    dailyQuestsHeading: '🪙 المهام اليومية (تتجدد 08:00 UZT)',

    victoryTitle: 'نصر عظيم 1 ضد 1!',
    victorySub: 'تم سحق جيش الخصم وقائده في الميدان!',
    defeatTitle: 'هزيمة',
    defeatSub: 'سقط قائدك في المعركة. اجمع قواتك واضرب من جديد!',
    rewardSuffix: 'مكافأة',
    goldCoins: 'عملة ذهبية',
    totalTreasury: 'إجمالي الخزينة',
    conqueredLabel: 'الأعداء المهزومون:',
    absorbedLabel: 'ضربات القائد:',
    newBattle: 'معركة جديدة',
    mainMenu: 'القائمة الرئيسية',

    mpTitle: 'ساحة 1 ضد 1 الحية',
    mpSub: 'تحدَّ أصدقاءك بالمعرف! تبدأ المعركة عند ضغط الطرفين على جاهز',
    mpRewardText: 'مبارزة ودية:',
    mpFriendlyNote: 'لا يُمنح ذهب في مباريات الأصدقاء (للشرف والتصنيف)',
    mpSearchBtn: 'بحث سريع',
    mpSearching: 'جاري البحث عن خصم...',
    mpFound: '✓ كلا القائدين جاهزان!',
    mpOnlineCount: 'القادة المتصلون',
    mpEnterBattle: 'جاهز للمعركة',
    mpReadyState: 'جاهز',
    mpNotReadyState: 'في الانتظار',

    lbTitle: 'التصنيف العالمي',
    lbSub: 'أقوى القادة والجيوش حول العالم',
    lbTopBadge: 'أفضل قائد',
    lbWins: 'انتصار',

    accTitle: 'حساب القائد وتسجيل الدخول',
    accSub: 'كلمة المرور (3 محاولات/ساعة)، جوجل ومعرف اللاعب',
    accGoogle: 'حساب جوجل',
    accLinked: 'مرتبط',
    accLinkBtn: 'الدخول عبر جوجل',
    accNotLinked: 'غير مرتبط',
    accGear: 'العتاد المجهز',
    accSword: 'السيف:',
    accArmor: 'الدرع:',

    mgTitle: 'لعبة المدفع والسفن الحربية',
    mgSub: 'صوّب المدفع نحو السفن المتحركة! 3 قذائف في كل جولة.',
    mgDailyLimit: 'الحد اليومي:',
    mgShotsLeft: 'القذائف المتبقية:',
    mgHitsLabel: 'الإصابات:',
    mgFireBtn: 'إطلاق النار (SPACE)',
    mgPlayAgain: 'العب مجدداً',
    mgLimitReached: 'انتهت محاولات اليوم (5)! تتجدد عند 08:00 UZT.',
    mgRewardTable: '3/3 = 5 🪙 · 2/3 = 3 🪙 · 1/3 = 1 🪙',
    mgAngleLabel: 'الزاوية',
    mgPowerLabel: 'القوة',
    mgShipsSunk: 'سفينة غرقت!',
    mgLeftLabel: 'متبقي',
  },
};

export function getT(lang: Language): TranslationDict {
  return TRANSLATIONS[lang] || TRANSLATIONS.uz;
}

export type LocalizedTuple = {
  uz: string;
  en: string;
  ru?: string;
  tr?: string;
  kk?: string;
  ar?: string;
};

/**
 * Resolves localized text cleanly across all 6 languages, falling back to English (not Uzbek)
 * for international languages when a specialized term is optional.
 */
export function L(lang: Language, map: LocalizedTuple): string {
  return map[lang] || (lang === 'uz' ? map.uz : map.en || map.uz);
}

const SWORD_LOC_NAMES: Record<string, Partial<Record<Language, string>>> = {
  sword_wood: { ru: 'Деревянный меч', tr: 'Tahta Kılıç', kk: 'Ағаш қылыш', ar: 'سيف خشبي' },
  sword_copper: { ru: 'Медный меч', tr: 'Bakır Kılıç', kk: 'Мыс қылыш', ar: 'سيف نحاسي' },
  sword_iron: { ru: 'Стальной меч', tr: 'Çelik Kılıç', kk: 'Темір қылыш', ar: 'سيف حديدي' },
  sword_diamond: { ru: 'Алмазный меч', tr: 'Elmas Kılıç', kk: 'Алмас қылыш', ar: 'سيف ألماسي' },
  sword_gladius: { ru: 'Римский Гладиус', tr: 'Roma Gladiusu', kk: 'Рим Гладиусы', ar: 'سيف روماني' },
  sword_temur: { ru: 'Дамасский клинок Темура', tr: 'Emir Timur Şam Kılıcı', kk: 'Әмір Темір Дамаск қылышы', ar: 'نصل الأمير تيمور الدمشقي' },
  sword_napoleon: { ru: 'Сабля Наполеона', tr: 'Napolyon Süvari Kılıcı', kk: 'Наполеон қылышы', ar: 'سيف نابليون' },
  sword_sparta: { ru: 'Копьё и меч Спарты', tr: 'Sparta Kılıcı', kk: 'Спарта қылышы', ar: 'سيف إسبرطة' },
  sword_katana: { ru: 'Катана Масамунэ', tr: 'Masamune Katanası', kk: 'Масамунэ Катанасы', ar: 'كاتانا ماساموني' },
  sword_salahaddin: { ru: 'Шамшир Саладина', tr: 'Selahaddin Şemşiri', kk: 'Саладин Шәмшірі', ar: 'شمشير صلاح الدين' },
  sword_excalibur: { ru: 'Королевский Экскалибур', tr: 'Kraliyet Ekskalibur', kk: 'Экскалибур Қылышы', ar: 'سيف إكسكاليبور' },
  sword_zulfiqor: { ru: 'Легендарный Зульфикар', tr: 'Efsanevi Zülfikar', kk: 'Аңыз Зүлфіқар', ar: 'ذو الفقار الأسطوري' },
};

const ARMOR_LOC_NAMES: Record<string, Partial<Record<Language, string>>> = {
  armor_leather: { ru: 'Кожаная броня', tr: 'Deri Zırh', kk: 'Былғары сауыт', ar: 'درع جلدي' },
  armor_bronze: { ru: 'Бронзовая кираса', tr: 'Bronz Zırh', kk: 'Қола сауыт', ar: 'درع برونزي' },
  armor_knight: { ru: 'Рыцарская сталь', tr: 'Çelik Şövalye Zırhı', kk: 'Рыцарь болат сауыты', ar: 'درع الفارس الفولاذي' },
  armor_dragon: { ru: 'Броня Дыхания Дракона', tr: 'Ejderha Nefesi Zırhı', kk: 'Айдаһар тынысы сауыты', ar: 'درع نفس التنين' },
  armor_celestial: { ru: 'Небесная Броня Победы', tr: 'Göksel Zafer Zırhı', kk: 'Аспан жеңіс сауыты', ar: 'الدرع السماوي الخالد' },
};

const UNIT_LOC_NAMES: Record<string, Partial<Record<Language, string>>> = {
  swordsman: { ru: 'Пехотинец', tr: 'Kılıçlı Piyade', kk: 'Жаяу қылышкер', ar: 'مبارز مشاة' },
  mace: { ru: 'Булавоносец', tr: 'Gürzlü Savaşçı', kk: 'Шоқпаршы батыр', ar: 'حامل الصولجان' },
  pikeman: { ru: 'Тяжёлый копейщик', tr: 'Ağır Mızrakçı', kk: 'Ауыр найзагер', ar: 'حامل الرمح' },
  archer: { ru: 'Королевский лучник', tr: 'Kraliyet Okçusu', kk: 'Патша садақшысы', ar: 'رامي سهام ملكي' },
  knight: { ru: 'Железный рыцарь', tr: 'Demir Zırhlı Şövalye', kk: 'Темір сауытты рыцарь', ar: 'فارس مدرع' },
  cavalry: { ru: 'Элитная конница', tr: 'Seçkin Süvari', kk: 'Таңдаулы атты әскер', ar: 'فرسان النخبة' },
};

export function getLocalizedSwordName(lang: Language, id: string, uzName: string, enName: string): string {
  if (lang === 'uz') return uzName;
  return SWORD_LOC_NAMES[id]?.[lang] || enName;
}

export function getLocalizedArmorName(lang: Language, id: string, uzName: string, enName: string): string {
  if (lang === 'uz') return uzName;
  return ARMOR_LOC_NAMES[id]?.[lang] || enName;
}

export function getLocalizedUnitName(lang: Language, id: string, uzName: string, enName: string): string {
  if (lang === 'uz') return uzName;
  return UNIT_LOC_NAMES[id]?.[lang] || enName;
}
