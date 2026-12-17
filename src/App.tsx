/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BattleSnapshot,
  ChatChannel,
  ChatMessage,
  DifficultyMode,
  DIFFICULTY_REWARDS,
  DuelPlayerInfo,
  DuelRoomState,
  FormationStance,
  getChallengeLevelDef,
  MAX_CHALLENGE_LEVEL,
  OnlinePlayerSummary,
  TroopUnitType,
  UserProfile,
  GameSettings,
  DailyQuest,
  LeaderboardEntry,
  INITIAL_SWORDS,
  INITIAL_ARMORS,
  INITIAL_COMMANDERS,
} from './types/game';
import {
  applyXpGain,
  getTodayDateStr,
  getUztCycleKey,
  loadProfile,
  saveProfile,
  loadSettings,
  saveSettings,
  loadQuests,
  saveQuests,
  loadChat,
  saveChat,
  syncServerClockOffset,
  toDuelPlayerInfo,
  INITIAL_LEADERBOARD,
} from './utils/storage';
import { Language, L } from './utils/i18n';
import { PvpSyncPacket, TacticalWarWorld } from './game/threeScene';
import { sound } from './utils/audio';
import { realtimeClient } from './utils/realtimeClient';

import { TitleScreen } from './components/TitleScreen';
import { DifficultyModal } from './components/DifficultyModal';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { ShopModal } from './components/ShopModal';
import { PackOpeningOverlay, PackReward } from './components/PackOpeningOverlay';
import { MultiplayerModal } from './components/MultiplayerModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { ChatDrawer } from './components/ChatDrawer';
import { QuestsModal } from './components/QuestsModal';
import { SettingsModal } from './components/SettingsModal';
import { AccountModal } from './components/AccountModal';
import { BattleResultModal } from './components/BattleResultModal';
import { MiniGameModal } from './components/MiniGameModal';
import { ExchangeModal } from './components/ExchangeModal';
import { MyTeamModal } from './components/MyTeamModal';
import { ChallengeModal } from './components/ChallengeModal';

const DAILY_MINI_GAME_LIMIT = 5;

const INITIAL_SNAPSHOT: BattleSnapshot = {
  playerCommanderHp: 450,
  playerCommanderMaxHp: 450,
  enemyCommanderHp: 450,
  enemyCommanderMaxHp: 450,
  playerActiveUnits: 5,
  enemyActiveUnits: 5,
  playerReserves: 16,
  enemyReserves: 18,
  playerKills: 0,
  commanderKills: 0,
  enemyWave: 1,
  enemyTotalWaves: 3,
  moraleEnergy: 100,
  rageEnergy: 0,
  overdriveActive: false,
  weather: 'sunny',
  relicPos: null,
  challengeLevel: undefined,
  challengeTimeLeft: null,
  challengeSpecial: 'none',
  warHornActive: false,
  stance: 'charge',
  comboCount: 0,
  minimapData: {
    playerCmd: [-11.5, 0],
    enemyCmd: [11.5, 0],
    playerUnits: [],
    enemyUnits: [],
  },
};

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  const [quests, setQuests] = useState<DailyQuest[]>(loadQuests);
  const [chat, setChat] = useState<ChatMessage[]>(loadChat);
  const [leaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);
  const [authToken, setAuthToken] = useState<string | null>(null);

  const [gameState, setGameState] = useState<'title' | 'playing' | 'result'>('title');
  const [selectedMode, setSelectedMode] = useState<DifficultyMode>('normal');
  const [selectedChallengeLevel, setSelectedChallengeLevel] = useState<number>(1);
  const [battleSnapshot, setBattleSnapshot] = useState<BattleSnapshot>(INITIAL_SNAPSHOT);
  const [notification, setNotification] = useState<string | null>(null);

  // Real-Time Multiplayer & Chat WebSocket State
  const [wsConnected, setWsConnected] = useState(false);
  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayerSummary[]>([]);
  const [roomState, setRoomState] = useState<DuelRoomState | null>(null);
  const [queueWaiting, setQueueWaiting] = useState(false);
  const [duelError, setDuelError] = useState<string | null>(null);
  const [duelInvite, setDuelInvite] = useState<{ roomId: string; from: DuelPlayerInfo } | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
  const [activePvpOpponent, setActivePvpOpponent] = useState<DuelPlayerInfo | null>(null);

  // Simplified Unified Multi-Tap Cooldowns & Stage Feedback
  const [horseCooldown, setHorseCooldown] = useState<number>(0);
  const [bowCooldown, setBowCooldown] = useState<number>(0);
  const [shieldCooldown, setShieldCooldown] = useState<number>(0);
  const [spaceStage, setSpaceStage] = useState<0 | 1 | 2 | 3>(0);
  const [bowStage, setBowStage] = useState<0 | 1 | 2 | 3>(0);
  const spaceResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bowResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isCinematicCam, setIsCinematicCam] = useState<boolean>(false);

  // Result metrics
  const [isVictory, setIsVictory] = useState<boolean>(true);
  const [lastPlayerKills, setLastPlayerKills] = useState<number>(0);
  const [lastCommanderKills, setLastCommanderKills] = useState<number>(0);
  const [lastRewardGold, setLastRewardGold] = useState<number>(0);
  const [lastRewardDiamonds, setLastRewardDiamonds] = useState<number>(0);

  // Modals
  const [showDifficultyModal, setShowDifficultyModal] = useState<boolean>(false);
  const [showChallengeModal, setShowChallengeModal] = useState<boolean>(false);
  const [showMyTeam, setShowMyTeam] = useState<boolean>(false);
  const [showShop, setShowShop] = useState<boolean>(false);
  const [showExchange, setShowExchange] = useState<boolean>(false);
  const [showQuests, setShowQuests] = useState<boolean>(false);
  const [showMiniGame, setShowMiniGame] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showChat, setShowChat] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showAccount, setShowAccount] = useState<boolean>(false);
  const [showMultiplayer, setShowMultiplayer] = useState<boolean>(false);
  const [packReward, setPackReward] = useState<PackReward | null>(null);

  const worldRef = useRef<TacticalWarWorld | null>(null);
  const lang: Language = settings.language || 'uz';
  const [currentCycleKey, setCurrentCycleKey] = useState<string>(getUztCycleKey);
  const cycleKeyRef = useRef<string>(currentCycleKey);
  cycleKeyRef.current = currentCycleKey;

  const equippedSword = INITIAL_SWORDS.find((s) => s.id === profile.equippedSwordId) || INITIAL_SWORDS[0];
  const equippedArmor = INITIAL_ARMORS.find((a) => a.id === profile.equippedArmorId) || INITIAL_ARMORS[0];
  const equippedCommander = INITIAL_COMMANDERS.find((c) => c.id === profile.equippedCommanderId) || INITIAL_COMMANDERS[0];

  const showToast = useCallback((text: string) => {
    setNotification(text);
    setTimeout(() => {
      setNotification((prev) => (prev === text ? null : prev));
    }, 3200);
  }, []);

  // Persistence sync
  useEffect(() => {
    saveProfile(profile);
    realtimeClient.updatePlayerInfo(toDuelPlayerInfo(profile, false, lang));
  }, [profile, lang]);

  useEffect(() => {
    saveSettings(settings);
    sound.setVolume(settings.volume);
    sound.setMuted(!settings.soundEnabled);
    sound.setMusicEnabled(settings.musicEnabled);
    sound.setMusicVolume(settings.musicVolume ?? 0.45);
    sound.setMusicStyle(settings.musicStyle || 'heroic');
  }, [settings]);

  // Unlock background music on first user gesture
  useEffect(() => {
    const unlock = () => {
      sound.unlockAndStartMusic();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    saveQuests(quests);
  }, [quests]);

  useEffect(() => {
    saveChat(chat);
  }, [chat]);

  const startBattle = useCallback(
    (mode: DifficultyMode, pvpOpp: DuelPlayerInfo | null = null, challengeLvl?: number) => {
      const targetLvl = mode === 'challenge' ? challengeLvl ?? profile.challengeLevel ?? 1 : 0;
      setHorseCooldown(0);
      setBowCooldown(0);
      setShieldCooldown(0);
      setSpaceStage(0);
      setBowStage(0);
      setSelectedMode(mode);
      if (mode === 'challenge') {
        setSelectedChallengeLevel(targetLvl);
      }
      setActivePvpOpponent(pvpOpp);
      setShowDifficultyModal(false);
      setShowChallengeModal(false);
      setShowMultiplayer(false);
      setGameState('playing');

      if (worldRef.current) {
        worldRef.current.startMeadowBattle({
          mode,
          challengeLevel: mode === 'challenge' ? targetLvl : undefined,
          playerSwordDamage: equippedSword.damage,
          playerArmorDefense: equippedArmor.defense,
          commanderSpeedBonus: equippedCommander.speedBonus,
          commanderAttackBonus: equippedCommander.attackBonus,
          armyName: profile.armyName,
          teamRoster: profile.teamRoster,
          teamFormation: profile.teamFormation,
          pvpOpponent: pvpOpp,
          visual: {
            armorId: equippedArmor.id,
            armorColor: equippedArmor.color,
            swordColor: equippedSword.color,
            commanderId: equippedCommander.id,
          },
        });
      }

      sound.playMarch();
      if (mode === 'challenge') {
        const cDef = getChallengeLevelDef(targetLvl);
        showToast(
          cDef.isMilestone
            ? `${targetLvl}-bosqich · ${L(lang, { uz: cDef.specialTitleUz, en: cDef.specialTitleEn })}`
            : `${targetLvl}/150-bosqich · ${cDef.enemyName}`
        );
      } else if (pvpOpp) {
        showToast(`1v1 · ${pvpOpp.name}`);
      }
    },
    [
      lang,
      profile.armyName,
      profile.challengeLevel,
      profile.teamRoster,
      profile.teamFormation,
      equippedSword.damage,
      equippedSword.color,
      equippedArmor.id,
      equippedArmor.defense,
      equippedArmor.color,
      equippedCommander.id,
      equippedCommander.speedBonus,
      equippedCommander.attackBonus,
      showToast,
    ]
  );

  // Keep ref to latest startBattle & profileCode for WS callbacks
  const startBattleRef = useRef(startBattle);
  startBattleRef.current = startBattle;
  const playerCodeRef = useRef(profile.playerCode);
  playerCodeRef.current = profile.playerCode;

  // WebSocket Real-Time Multiplayer & Chat Subscription
  useEffect(() => {
    realtimeClient.connect(toDuelPlayerInfo(profile, false, lang));
    const unsub = realtimeClient.subscribe((type, payload) => {
      if (type === 'ws:status') {
        setWsConnected(Boolean(payload?.connected));
      } else if (type === 'presence:update') {
        setOnlinePlayers(Array.isArray(payload) ? payload : []);
      } else if (type === 'chat:history') {
        if (Array.isArray(payload)) {
          setChat(payload);
        }
      } else if (type === 'chat:message') {
        setChat((prev) => [...prev.slice(-120), payload as ChatMessage]);
      } else if (type === 'chat:reaction_update') {
        const { messageId, reactions } = payload || {};
        setChat((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, reactions } : m))
        );
      } else if (type === 'chat:typing') {
        const { playerCode, name, isTyping } = payload || {};
        if (!playerCode || playerCode === playerCodeRef.current) return;
        setTypingUsers((prev) => {
          const next = { ...prev };
          if (isTyping) next[playerCode] = name;
          else delete next[playerCode];
          return next;
        });
      } else if (type === 'duel:queue_waiting') {
        setQueueWaiting(true);
      } else if (type === 'duel:room_state') {
        setQueueWaiting(false);
        setDuelError(null);
        setRoomState(payload as DuelRoomState);
      } else if (type === 'duel:invite_received') {
        setDuelInvite(payload);
        sound.playCoin();
      } else if (type === 'duel:launch') {
        const st = payload?.state as DuelRoomState | undefined;
        if (!st) return;
        const amHost = st.host.playerCode === playerCodeRef.current;
        const opponent = amHost ? st.guest : st.host;
        setRoomState(st);
        setDuelInvite(null);
        startBattleRef.current('multiplayer', opponent || null);
      } else if (type === 'duel:sync') {
        worldRef.current?.applyPvpPacket(payload as PvpSyncPacket);
      } else if (type === 'duel:room_closed') {
        setRoomState(null);
        setQueueWaiting(false);
      } else if (type === 'duel:error') {
        const code = payload?.code;
        setDuelError(
          code === 'PLAYER_OFFLINE'
            ? L(lang, {
                uz: `${payload.targetCode} hozir onlayn emas.`,
                en: `Player ${payload.targetCode} is currently offline.`,
                ru: `Игрок ${payload.targetCode} сейчас не в сети.`,
                tr: `${payload.targetCode} şu anda çevrimdışı.`,
                kk: `${payload.targetCode} қазір онлайн емес.`,
                ar: `اللاعب ${payload.targetCode} غير متصل حالياً.`,
              })
            : code === 'ROOM_NOT_FOUND'
            ? L(lang, {
                uz: `"${payload.roomId}" xonasi yoki o'yinchi ID topilmadi.`,
                en: `Room or Player ID "${payload.roomId}" was not found online.`,
                ru: `Комната или ID игрока "${payload.roomId}" не найдены в сети.`,
                tr: `"${payload.roomId}" odası veya oyuncu ID bulunamadı.`,
                kk: `"${payload.roomId}" бөлмесі немесе ойыншы ID табылмады.`,
                ar: `لم يتم العثور على الغرفة أو معرف اللاعب "${payload.roomId}".`,
              })
            : code === 'ROOM_FULL'
            ? L(lang, {
                uz: 'Bu duel xonasi allaqachon to‘lgan.',
                en: 'This duel room is already full.',
                ru: 'Эта комната дуэли уже заполнена.',
                tr: 'Bu düello odası zaten dolu.',
                kk: 'Бұл дуэль бөлмесі толып қалған.',
                ar: 'غرفة المبارزة ممتلئة بالفعل.',
              })
            : L(lang, {
                uz: "Noto'g'ri raqib ID kiritildi.",
                en: 'Invalid opponent ID.',
                ru: 'Неверный ID соперника.',
                tr: 'Geçersiz rakip ID.',
                kk: 'Қате қарсылас ID.',
                ar: 'معرف الخصم غير صالح.',
              })
        );
      }
    });
    return unsub;
  }, [lang]);

  // Cooldown tick
  useEffect(() => {
    if (gameState !== 'playing') return;
    const cdTimer = setInterval(() => {
      setHorseCooldown((c) => Math.max(0, c - 1));
      setBowCooldown((c) => Math.max(0, c - 1));
      setShieldCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(cdTimer);
  }, [gameState]);

  // Server clock sync & simultaneous global 08:00 UZT (03:00 UTC) daily rollover
  useEffect(() => {
    const handleRolloverIfNeeded = () => {
      const nextKey = getUztCycleKey();
      if (nextKey !== cycleKeyRef.current) {
        cycleKeyRef.current = nextKey;
        setCurrentCycleKey(nextKey);
        setQuests(loadQuests());
        setProfile((p) => ({
          ...p,
          dailyMiniGameDate: nextKey,
          dailyMiniGamePlays: 0,
        }));
        sound.playCoin();
        showToast(
          L(lang, {
            uz: '🌅 Soat 08:00 (UZT)! Bugungi yangi vazifalar va 5 ta zambarak urinishi yangilandi!',
            en: '🌅 08:00 UZT Reset! Daily quests and 5 cannon plays refreshed worldwide!',
            ru: '🌅 08:00 UZT! Ежедневные задания и 5 попыток пушки обновлены!',
            tr: '🌅 08:00 UZT Yenilemesi! Günlük görevler ve 5 top hakkı yenilendi!',
            kk: '🌅 08:00 UZT! Күнделікті тапсырмалар мен 5 зеңбірек кезегі жаңартылды!',
            ar: '🌅 تحديث 08:00 بتوقيت أوزبكستان! تم تجديد المهام اليومية ومحاولات المدفع!',
          })
        );
      }
    };

    const syncClock = async () => {
      try {
        const resp = await fetch('/api/time');
        if (resp.ok) {
          const data = await resp.json();
          if (typeof data?.now === 'number') {
            syncServerClockOffset(data.now);
          }
        }
      } catch {
        // fallback to local UTC clock seamlessly
      }
      handleRolloverIfNeeded();
    };

    syncClock();
    const tickId = setInterval(handleRolloverIfNeeded, 15000);
    const onFocusOrVisible = () => {
      if (!document.hidden) syncClock();
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      clearInterval(tickId);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [lang, showToast]);

  const advanceQuest = useCallback(
    (questId: string, amount: number = 1, setExact?: number) => {
      setQuests((prev) =>
        prev.map((q) => {
          if (q.id !== questId || q.isClaimed) return q;
          const nextProgress =
            setExact !== undefined ? Math.min(q.target, setExact) : Math.min(q.target, q.progress + amount);
          const newlyCompleted = !q.isCompleted && nextProgress >= q.target;
          if (newlyCompleted) {
            sound.playCoin();
            const qName = q.locTitles?.[lang] || L(lang, { uz: q.title, en: q.enTitle || q.title });
            const rewardText = q.rewardDiamonds ? `+${q.rewardDiamonds} 💎` : `+${q.rewardGold} 🪙`;
            showToast(
              L(lang, {
                uz: `🎯 Vazifa bajarildi: ${qName} (${rewardText})!`,
                en: `🎯 Trial Complete: ${qName} (${rewardText})!`,
                ru: `🎯 Задание выполнено: ${qName} (${rewardText})!`,
                tr: `🎯 Görev Tamamlandı: ${qName} (${rewardText})!`,
                kk: `🎯 Тапсырма орындалды: ${qName} (${rewardText})!`,
                ar: `🎯 اكتملت المهمة: ${qName} (${rewardText})!`,
              })
            );
          }
          return {
            ...q,
            progress: nextProgress,
            isCompleted: nextProgress >= q.target,
          };
        })
      );
    },
    [lang, showToast]
  );

  const claimableQuestsCount = quests.filter((q) => q.isCompleted && !q.isClaimed).length;
  const miniGameUsedToday = profile.dailyMiniGameDate === currentCycleKey ? profile.dailyMiniGamePlays : 0;
  const miniGameRemaining = Math.max(0, DAILY_MINI_GAME_LIMIT - miniGameUsedToday);

  const handleToggleLanguage = useCallback((nextLang: Language) => {
    setSettings((prev) => ({ ...prev, language: nextLang }));
  }, []);

  const handleZoomWheel = useCallback((delta: number) => {
    setSettings((prev) => ({
      ...prev,
      zoom: Math.max(0.5, Math.min(2.0, Number((prev.zoom + delta).toFixed(2)))),
    }));
  }, []);

  // Simplified Multi-Tap Tactical Actions (SPACE: Horse & Strike, F: Bow Tiers, R: Shield & Overdrive)
  const handleSpaceAction = useCallback(() => {
    if (horseCooldown > 0 || !worldRef.current) return;
    const nextStage = ((spaceStage % 3) + 1) as 1 | 2 | 3;
    setSpaceStage(nextStage);
    if (spaceResetRef.current) clearTimeout(spaceResetRef.current);

    if (nextStage === 1) {
      worldRef.current.triggerCommanderSlash(true);
      showToast(
        L(lang, {
          uz: '🐎 1× Ot Kishnashi & Zarba',
          en: '🐎 1× Horse Neigh & Strike',
          ru: '🐎 1× Ржание и удар',
          tr: '🐎 1× At Kişnemesi & Darbe',
          kk: '🐎 1× Ат кісінеуі & Соққы',
          ar: '🐎 1× صهيل وضربة',
        })
      );
      spaceResetRef.current = setTimeout(() => setSpaceStage(0), 1150);
    } else if (nextStage === 2) {
      worldRef.current.triggerHorseJump();
      advanceQuest('q_skill_cast', 1);
      showToast(
        L(lang, {
          uz: '🏇 2× Ot Sakrashi!',
          en: '🏇 2× Warhorse Leap!',
          ru: '🏇 2× Прыжок коня!',
          tr: '🏇 2× At Sıçrayışı!',
          kk: '🏇 2× Ат секірісі!',
          ar: '🏇 2× قفزة الحصان!',
        })
      );
      spaceResetRef.current = setTimeout(() => setSpaceStage(0), 1150);
    } else {
      worldRef.current.triggerHorseGallopCharge();
      advanceQuest('q_skill_cast', 1);
      setHorseCooldown(3);
      showToast(
        L(lang, {
          uz: '⚡ 3× Otliq Galopi (+40% Tezlik)',
          en: '⚡ 3× Cavalry Gallop (+40% Speed)',
          ru: '⚡ 3× Кавалерийский галоп (+40%)',
          tr: '⚡ 3× Süvari Dörtnala (+40% Hız)',
          kk: '⚡ 3× Атты шабыс (+40% Жылд.)',
          ar: '⚡ 3× اندفاع الفرسان (+40%)',
        })
      );
      spaceResetRef.current = setTimeout(() => setSpaceStage(0), 850);
    }
  }, [horseCooldown, spaceStage, lang, showToast, advanceQuest]);

  const handleBowAction = useCallback(
    (explicitTier?: 1 | 2 | 3) => {
      if (bowCooldown > 0 || !worldRef.current) return;
      const baseTier = settings.defaultBowMode || 1;
      const nextTier = explicitTier ?? (bowStage === 0 ? baseTier : (((bowStage % 3) + 1) as 1 | 2 | 3));
      setBowStage(nextTier);
      if (bowResetRef.current) clearTimeout(bowResetRef.current);

      worldRef.current.triggerBowShot(nextTier);
      advanceQuest('q_skill_cast', 1);

      if (nextTier === 1) {
        showToast(
          L(lang, {
            uz: "🏹 1× Tezkor Uch O'q",
            en: '🏹 1× Triple Precision Bow',
            ru: '🏹 1× Тройной выстрел',
            tr: '🏹 1× Üçlü Ok Atışı',
            kk: '🏹 1× Үштік жебе',
            ar: '🏹 1× رمية ثلاثية',
          })
        );
        bowResetRef.current = setTimeout(() => setBowStage(0), 1200);
      } else if (nextTier === 2) {
        showToast(
          L(lang, {
            uz: "🔥 2× Olovli O'q Yomg'iri!",
            en: '🔥 2× Flaming Arrow Rain!',
            ru: '🔥 2× Огненный дождь стрел!',
            tr: '🔥 2× Alevli Ok Yağmuru!',
            kk: '🔥 2× Отты жебе жауыны!',
            ar: '🔥 2× مطر السهام المشتعلة!',
          })
        );
        bowResetRef.current = setTimeout(() => setBowStage(0), 1200);
      } else {
        setBowCooldown(4);
        showToast(
          L(lang, {
            uz: "⚡ 3× Bo'ron Kamoni!",
            en: '⚡ 3× Storm Arrow Volley!',
            ru: '⚡ 3× Грозовой залп стрел!',
            tr: '⚡ 3× Fırtına Ok Salvosu!',
            kk: '⚡ 3× Дауыл жебесі!',
            ar: '⚡ 3× وابل سهام العاصفة!',
          })
        );
        bowResetRef.current = setTimeout(() => setBowStage(0), 900);
      }
    },
    [bowCooldown, bowStage, settings.defaultBowMode, lang, showToast, advanceQuest]
  );

  const handleSetStance = useCallback((stance: FormationStance) => {
    if (!worldRef.current) return;
    worldRef.current.setFormationStance(stance);
  }, []);

  const handleDefenseOrOverdrive = useCallback(() => {
    if (!worldRef.current) return;
    if (battleSnapshot.rageEnergy >= 100 && !battleSnapshot.overdriveActive) {
      const triggered = worldRef.current.triggerOverdrive();
      if (triggered) {
        showToast(
          L(lang, {
            uz: "👑 IMPERATOR G'AZABI! +180 jon va Otliqlar!",
            en: '👑 SOVEREIGN OVERDRIVE! +180 HP & Royal Cavalry!',
            ru: '👑 ГНЕВ ИМПЕРАТОРА! +180 HP и кавалерия!',
            tr: '👑 İMPARATOR ÖFKESİ! +180 HP ve Süvariler!',
            kk: '👑 ИМПЕРАТОР ҚАҺАРЫ! +180 HP!',
            ar: '👑 غضب الإمبراطور! +180 صحة!',
          })
        );
        return;
      }
    }
    if (shieldCooldown > 0 || battleSnapshot.challengeSpecial === 'pure_steel') return;
    setShieldCooldown(9);
    worldRef.current.triggerIronShield();
    advanceQuest('q_skill_cast', 1);
    showToast(
      L(lang, {
        uz: '🛡️ Temir Qalqon! +130 Jon & Himoya',
        en: '🛡️ Iron Shield! +130 HP & Armor',
        ru: '🛡️ Железный щит! +130 HP',
        tr: '🛡️ Demir Kalkan! +130 HP',
        kk: '🛡️ Темір қалқан! +130 HP',
        ar: '🛡️ الدرع الحديدي! +130 صحة',
      })
    );
  }, [battleSnapshot.rageEnergy, battleSnapshot.overdriveActive, battleSnapshot.challengeSpecial, shieldCooldown, lang, showToast, advanceQuest]);

  const handleCycleWeather = useCallback(() => {
    if (!worldRef.current) return;
    const next = worldRef.current.cycleWeather();
    const label =
      next === 'rain'
        ? L(lang, {
            uz: "🌧️ Yomg'irli Jala",
            en: '🌧️ Storm Rain',
            ru: '🌧️ Ливень',
            tr: '🌧️ Fırtına Yağmuru',
            kk: '🌧️ Нөсер жаңбыр',
            ar: '🌧️ أمطار عاصفة',
          })
        : next === 'sunset'
        ? L(lang, {
            uz: '🌅 Oltin Shom',
            en: '🌅 Golden Sunset',
            ru: '🌅 Золотой закат',
            tr: '🌅 Altın Günbatımı',
            kk: '🌅 Алтын шапақ',
            ar: '🌅 غروب ذهبي',
          })
        : L(lang, {
            uz: '☀️ Quyoshli Oʻtloq',
            en: '☀️ Clear Meadow',
            ru: '☀️ Ясный луг',
            tr: '☀️ Açık Çayır',
            kk: '☀️ Ашық жазық',
            ar: '☀️ مرج مشمس',
          });
    showToast(label);
  }, [lang, showToast]);

  const handleToggleCameraAngle = useCallback(() => {
    if (!worldRef.current) return;
    const cine = worldRef.current.toggleCameraPreset();
    setIsCinematicCam(cine);
    showToast(
      cine
        ? L(lang, {
            uz: '🎥 Kinematografik Pastki Kamera',
            en: '🎥 Cinematic Ground Charge Camera',
            ru: '🎥 Кинематографическая камера',
            tr: '🎥 Sinematik Yakın Kamera',
            kk: '🎥 Кинематографиялық камера',
            ar: '🎥 كاميرا سينمائية قريبة',
          })
        : L(lang, {
            uz: '🗺️ Taktik Yuqori Kamera',
            en: '🗺️ Tactical Overhead Camera',
            ru: '🗺️ Тактическая обзорная камера',
            tr: '🗺️ Taktiksel Üst Kamera',
            kk: '🗺️ Тактикалық жоғарғы камера',
            ar: '🗺️ كاميرا تكتيكية علوية',
          })
    );
  }, [lang, showToast]);

  const handleDeployUnit = useCallback(
    (unitType: TroopUnitType) => {
      if (!worldRef.current) return;
      const deployed = worldRef.current.deployPlayerSquad(unitType);
      if (!deployed) {
        showToast(
          L(lang, {
            uz: "⚡ Jangovar ruh to'lishini kuting...",
            en: '⚡ Morale energy recharging...',
            ru: '⚡ Восстановление боевого духа...',
            tr: '⚡ Moral enerjisi doluyor...',
            kk: '⚡ Жауынгерлік рух толуда...',
            ar: '⚡ طاقة المعنويات قيد الشحن...',
          })
        );
      }
    },
    [lang, showToast]
  );

  const handleCommanderKill = useCallback(() => {
    if (selectedMode !== 'multiplayer') {
      advanceQuest('q_diamond_15', 1);
    }
  }, [advanceQuest, selectedMode]);

  const handleUnitKill = useCallback(() => {
    if (selectedMode !== 'multiplayer') {
      advanceQuest('q_solo_slayer', 1);
    }
  }, [advanceQuest, selectedMode]);

  const handleRelicCaptured = useCallback(
    (byPlayer: boolean) => {
      if (byPlayer) {
        showToast(
          L(lang, {
            uz: "📦 Oltin Sandiq Olindi! +100 Jon, +35% Ruh va G'azab!",
            en: '📦 Golden Relic Captured! +100 HP, +35% Morale & Rage!',
            ru: '📦 Сундук захвачен! +100 HP, +35% Дух и Ярость!',
            tr: '📦 Altın Sandık Alındı! +100 HP, +35% Moral ve Öfke!',
            kk: '📦 Алтын сандық алынды! +100 HP, +35% Рух пен Ашу!',
            ar: '📦 تم الاستيلاء على الصندوق الذهبي! +100 صحة و+35% معنويات وغضب!',
          })
        );
      } else {
        showToast(
          L(lang, {
            uz: '⚠️ Raqib Qoʻmondon Oltin Sandiqni oldi!',
            en: '⚠️ Rival Commander claimed the Supply Chest!',
            ru: '⚠️ Вражеский полководец забрал сундук!',
            tr: '⚠️ Rakip Komutan Hazine Sandığını aldı!',
            kk: '⚠️ Қарсылас қолбасшы сандықты иеленді!',
            ar: '⚠️ استولى القائد المنافس على صندوق الإمداد!',
          })
        );
      }
    },
    [lang, showToast]
  );

  const handleBattleEnd = useCallback(
    (victory: boolean, playerKills: number, commanderKills: number) => {
      setIsVictory(victory);
      setLastPlayerKills(playerKills);
      setLastCommanderKills(commanderKills);
      setGameState('result');

      if (selectedMode === 'multiplayer' && activePvpOpponent) {
        realtimeClient.sendPvpFinish({ victory, playerKills, commanderKills });
      }

      if (victory) {
        const isFriendlyPvp = selectedMode === 'multiplayer';
        const isChallenge = selectedMode === 'challenge';
        const chalDef = isChallenge ? getChallengeLevelDef(selectedChallengeLevel) : null;
        const reward = isFriendlyPvp ? 0 : chalDef ? chalDef.rewardGold : DIFFICULTY_REWARDS[selectedMode];
        const diamondBonus = chalDef ? chalDef.rewardDiamonds : 0;

        setLastRewardGold(reward);
        setLastRewardDiamonds(diamondBonus);

        if (!isFriendlyPvp) {
          advanceQuest('q_win_easy', 1);
          if (isChallenge) {
            advanceQuest('q_challenge_clear', 1);
          }
          if (selectedMode === 'hard' || selectedMode === 'impossible' || (isChallenge && selectedChallengeLevel >= 30)) {
            advanceQuest('q_diamond_20', 1);
          }
          const nextStreak = profile.winStreak + 1;
          advanceQuest('q_diamond_10', 1, nextStreak);
        }

        const gainedXp = isFriendlyPvp ? Math.max(25, playerKills * 12) : reward * 25;
        setProfile((p) => {
          const xpUpdate = applyXpGain(p, gainedXp);
          return {
            ...p,
            gold: p.gold + reward,
            diamonds: p.diamonds + diamondBonus,
            totalWins: p.totalWins + 1,
            winStreak: isFriendlyPvp ? p.winStreak : p.winStreak + 1,
            multiplayerWins: isFriendlyPvp ? p.multiplayerWins + 1 : p.multiplayerWins,
            totalConquests: p.totalConquests + playerKills,
            xp: xpUpdate.xp,
            level: xpUpdate.level,
            challengeBestCleared: isChallenge
              ? Math.max(p.challengeBestCleared, selectedChallengeLevel)
              : p.challengeBestCleared,
            challengeLevel: isChallenge
              ? Math.min(MAX_CHALLENGE_LEVEL, Math.max(p.challengeLevel, selectedChallengeLevel + 1))
              : p.challengeLevel,
          };
        });
      } else {
        setLastRewardGold(0);
        setLastRewardDiamonds(0);
        if (selectedMode !== 'multiplayer') {
          setProfile((p) => ({ ...p, winStreak: 0 }));
          setQuests((prev) =>
            prev.map((q) => (q.id === 'q_diamond_10' && !q.isCompleted ? { ...q, progress: 0 } : q))
          );
        }
      }
    },
    [selectedMode, selectedChallengeLevel, activePvpOpponent, profile.winStreak, advanceQuest]
  );

  const handleCompleteMiniGameRound = useCallback(
    (hits: number, earnedGold: number) => {
      const today = getTodayDateStr();
      if (hits > 0) {
        advanceQuest('q_cannon_hits', hits);
      }
      setProfile((p) => {
        const prevPlays = p.dailyMiniGameDate === today ? p.dailyMiniGamePlays : 0;
        const xpUpdate = applyXpGain(p, hits * 15);
        return {
          ...p,
          dailyMiniGameDate: today,
          dailyMiniGamePlays: Math.min(DAILY_MINI_GAME_LIMIT, prevPlays + 1),
          gold: p.gold + earnedGold,
          xp: xpUpdate.xp,
          level: xpUpdate.level,
        };
      });
    },
    [advanceQuest]
  );

  const handleJoinOrChallenge = useCallback((targetId: string) => {
    setDuelError(null);
    if (targetId.startsWith('DUEL-')) {
      realtimeClient.joinDuelRoom(targetId);
    } else if (targetId.startsWith('EMP-')) {
      realtimeClient.joinDuelRoom(targetId);
    } else {
      realtimeClient.joinDuelRoom(targetId);
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const anyModalOpen =
      showDifficultyModal ||
      showChallengeModal ||
      showMyTeam ||
      showShop ||
      showExchange ||
      showMiniGame ||
      showSettings ||
      showQuests ||
      showLeaderboard ||
      showChat ||
      showAccount ||
      showMultiplayer ||
      Boolean(packReward);

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Enter' && gameState === 'title' && !anyModalOpen) {
        setShowDifficultyModal(true);
      } else if (e.key === 'Escape') {
        setShowDifficultyModal(false);
        setShowChallengeModal(false);
        setShowMyTeam(false);
        setShowShop(false);
        setShowExchange(false);
        setShowSettings(false);
        setShowQuests(false);
        setShowMiniGame(false);
        setShowLeaderboard(false);
        setShowChat(false);
        setShowAccount(false);
        setShowMultiplayer(false);
      } else if (gameState === 'playing' && !anyModalOpen) {
        if (e.code === 'Space') {
          e.preventDefault();
          handleSpaceAction();
        } else if (e.code === 'KeyF' || e.key.toLowerCase() === 'f') {
          e.preventDefault();
          handleBowAction();
        } else if (e.code === 'KeyR' || e.key.toLowerCase() === 'r') {
          e.preventDefault();
          handleDefenseOrOverdrive();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    showDifficultyModal,
    showChallengeModal,
    showMyTeam,
    showShop,
    showExchange,
    showMiniGame,
    showSettings,
    showQuests,
    showLeaderboard,
    showChat,
    showAccount,
    showMultiplayer,
    packReward,
    handleSpaceAction,
    handleBowAction,
    handleDefenseOrOverdrive,
  ]);

  const typingNames = Object.values(typingUsers);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-['Plus_Jakarta_Sans',sans-serif]">
      {/* 3D 1v1 Meadow Battlefield Canvas */}
      <GameCanvas
        zoom={settings.zoom}
        language={lang}
        autoOrbit={gameState === 'title'}
        equipmentVisual={{
          armorId: equippedArmor.id,
          armorColor: equippedArmor.color,
          swordColor: equippedSword.color,
          commanderId: equippedCommander.id,
        }}
        horseSettings={{
          pace: settings.horsePace || 'standard',
          jump: settings.horseJump || 'normal',
          autoGallop: Boolean(settings.horseAutoGallop),
        }}
        onZoomWheel={handleZoomWheel}
        onSnapshot={setBattleSnapshot}
        onCommanderKill={handleCommanderKill}
        onUnitKill={handleUnitKill}
        onRelicCaptured={handleRelicCaptured}
        onBattleEnd={handleBattleEnd}
        onPvpEmit={(pkt) => {
          if (selectedMode === 'multiplayer' && activePvpOpponent) {
            realtimeClient.sendPvpSync(pkt);
          }
        }}
        worldRef={worldRef}
      />

      {/* Incoming Real-Time 1v1 Challenge Notification */}
      {duelInvite && (
        <div className="fixed top-20 right-4 z-50 w-80 p-4 rounded-2xl bg-slate-900 border-2 border-purple-400 shadow-2xl text-slate-100 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-purple-300">
            ⚔️ {L(lang, {
              uz: '1v1 Jangga Chorlov!',
              en: '1v1 Duel Challenge!',
              ru: 'Вызов на дуэль 1v1!',
              tr: '1v1 Düello Daveti!',
              kk: '1v1 Дуэльге шақыру!',
              ar: 'تحدي مبارزة 1 ضد 1!',
            })}
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{duelInvite.from.commanderAvatar}</span>
            <div className="min-w-0">
              <div className="font-bold text-sm text-white truncate">
                {duelInvite.from.armyBanner} {duelInvite.from.name}
              </div>
              <div className="text-[11px] font-mono text-amber-300">
                {duelInvite.from.playerCode} · {duelInvite.roomId}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                sound.playClick();
                realtimeClient.joinDuelRoom(duelInvite.roomId);
                setDuelInvite(null);
                setShowMultiplayer(true);
              }}
              className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
            >
              {L(lang, {
                uz: 'Qabul Qilish',
                en: 'Accept',
                ru: 'Принять',
                tr: 'Kabul Et',
                kk: 'Қабылдау',
                ar: 'قبول',
              })}
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setDuelInvite(null);
              }}
              className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              {L(lang, {
                uz: 'Rad Etish',
                en: 'Decline',
                ru: 'Отклонить',
                tr: 'Reddet',
                kk: 'Бас тарту',
                ar: 'رفض',
              })}
            </button>
          </div>
        </div>
      )}

      {/* Screen States */}
      {gameState === 'title' && (
        <TitleScreen
          profile={profile}
          language={lang}
          claimableQuestsCount={claimableQuestsCount}
          miniGameRemaining={miniGameRemaining}
          onlineCount={onlinePlayers.length}
          onToggleLanguage={handleToggleLanguage}
          onClickStartBattle={() => setShowDifficultyModal(true)}
          onOpenChallenge={() => setShowChallengeModal(true)}
          onOpenMyTeam={() => setShowMyTeam(true)}
          onOpenShop={() => setShowShop(true)}
          onOpenExchange={() => setShowExchange(true)}
          onOpenQuests={() => setShowQuests(true)}
          onOpenMiniGame={() => setShowMiniGame(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenChat={() => setShowChat(true)}
          onOpenAccount={() => setShowAccount(true)}
          onOpenMultiplayer={() => setShowMultiplayer(true)}
        />
      )}

      {gameState === 'playing' && (
        <HUD
          profile={profile}
          battleSnapshot={battleSnapshot}
          mode={selectedMode}
          language={lang}
          settings={settings}
          onUpdateSettings={setSettings}
          zoom={settings.zoom}
          onSetZoom={(z) => setSettings((s) => ({ ...s, zoom: z }))}
          isSoundMuted={!settings.soundEnabled}
          onToggleSound={() => setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))}
          isCinematicCam={isCinematicCam}
          onCycleWeather={handleCycleWeather}
          onToggleCameraAngle={handleToggleCameraAngle}
          onReturnToTitle={() => {
            sound.playClick();
            realtimeClient.leaveRoom();
            setRoomState(null);
            setActivePvpOpponent(null);
            worldRef.current?.setPreviewMode();
            setGameState('title');
          }}
          onRestartBattle={() =>
            startBattle(selectedMode, activePvpOpponent, selectedMode === 'challenge' ? selectedChallengeLevel : undefined)
          }
          horseCooldown={horseCooldown}
          bowCooldown={bowCooldown}
          shieldCooldown={shieldCooldown}
          spaceStage={spaceStage}
          bowStage={bowStage}
          onSpaceAction={handleSpaceAction}
          onBowAction={handleBowAction}
          onDefenseAction={handleDefenseOrOverdrive}
          onSetStance={handleSetStance}
          onDeployUnit={handleDeployUnit}
          onJoystickMove={(dx, dz) => worldRef.current?.setJoystickInput(dx, dz)}
          notification={notification}
        />
      )}

      {gameState === 'result' && (
        <BattleResultModal
          isVictory={isVictory}
          mode={selectedMode}
          challengeLevel={selectedMode === 'challenge' ? selectedChallengeLevel : undefined}
          language={lang}
          rewardGold={lastRewardGold}
          rewardDiamonds={lastRewardDiamonds}
          conqueredCount={lastPlayerKills}
          absorbedPopulation={lastCommanderKills}
          profile={profile}
          onNextBattle={() => {
            if (selectedMode === 'multiplayer') {
              setShowMultiplayer(true);
              setGameState('title');
              worldRef.current?.setPreviewMode();
            } else if (selectedMode === 'challenge') {
              const nextLvl = isVictory ? Math.min(150, selectedChallengeLevel + 1) : selectedChallengeLevel;
              startBattle('challenge', null, nextLvl);
            } else {
              startBattle(selectedMode, null);
            }
          }}
          onOpenShop={() => setShowShop(true)}
          onReturnHome={() => {
            realtimeClient.leaveRoom();
            setRoomState(null);
            setActivePvpOpponent(null);
            worldRef.current?.setPreviewMode();
            setGameState('title');
          }}
        />
      )}

      {/* Modals & Overlays */}
      {showDifficultyModal && (
        <DifficultyModal
          language={lang}
          onSelectDifficulty={(mode) => startBattle(mode, null)}
          onClose={() => setShowDifficultyModal(false)}
        />
      )}

      {showChallengeModal && (
        <ChallengeModal
          unlockedLevel={profile.challengeLevel}
          bestCleared={profile.challengeBestCleared}
          language={lang}
          onStartChallengeLevel={(lvl) => startBattle('challenge', null, lvl)}
          onClose={() => setShowChallengeModal(false)}
        />
      )}

      {showMyTeam && (
        <MyTeamModal
          profile={profile}
          language={lang}
          onUpdateProfile={setProfile}
          onOpenShop={() => setShowShop(true)}
          onClose={() => setShowMyTeam(false)}
        />
      )}

      {showMiniGame && (
        <MiniGameModal
          dailyPlaysUsed={miniGameUsedToday}
          dailyLimit={DAILY_MINI_GAME_LIMIT}
          language={lang}
          onCompleteRound={handleCompleteMiniGameRound}
          onClose={() => setShowMiniGame(false)}
        />
      )}

      {showShop && (
        <ShopModal
          profile={profile}
          language={lang}
          onUpdateProfile={setProfile}
          onOpenPackReward={(reward) => {
            advanceQuest('q_open_pack', 1);
            setPackReward(reward);
          }}
          onExchangeDiamonds={(qty) => advanceQuest('q_exchange_diamond', qty)}
          onClose={() => setShowShop(false)}
        />
      )}

      {showExchange && (
        <ExchangeModal
          profile={profile}
          language={lang}
          onUpdateProfile={setProfile}
          onExchangeDiamonds={(qty) => advanceQuest('q_exchange_diamond', qty)}
          onClose={() => setShowExchange(false)}
        />
      )}

      {packReward && (
        <PackOpeningOverlay
          reward={packReward}
          language={lang}
          onClose={() => setPackReward(null)}
        />
      )}

      {showQuests && (
        <QuestsModal
          profile={profile}
          quests={quests}
          language={lang}
          onUpdateProfile={setProfile}
          onUpdateQuests={setQuests}
          onClose={() => setShowQuests(false)}
        />
      )}

      {showMultiplayer && (
        <MultiplayerModal
          profile={profile}
          language={lang}
          wsConnected={wsConnected}
          roomState={roomState}
          onlinePlayers={onlinePlayers}
          queueWaiting={queueWaiting}
          errorMsg={duelError}
          onCreateRoom={() => {
            setDuelError(null);
            realtimeClient.createDuelRoom();
          }}
          onJoinOrChallengeId={handleJoinOrChallenge}
          onJoinQueue={() => {
            setDuelError(null);
            realtimeClient.joinQueue();
          }}
          onLeaveQueue={() => {
            realtimeClient.leaveQueue();
            setQueueWaiting(false);
          }}
          onToggleReady={(ready) => realtimeClient.toggleReady(ready)}
          onLeaveRoom={() => {
            realtimeClient.leaveRoom();
            setRoomState(null);
          }}
          onClose={() => setShowMultiplayer(false)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          entries={leaderboard}
          profile={profile}
          language={lang}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {showChat && (
        <ChatDrawer
          messages={chat}
          profile={profile}
          language={lang}
          wsConnected={wsConnected}
          onlinePlayers={onlinePlayers}
          typingNames={typingNames}
          onSendMessage={(text: string, ch: ChatChannel, replyTo?: ChatMessage['replyTo'], duelRoomId?: string) => {
            realtimeClient.sendChatMessage(text, ch, replyTo, duelRoomId);
          }}
          onReact={(msgId, emoji) => realtimeClient.reactToMessage(msgId, emoji)}
          onTyping={(isTyping) => realtimeClient.sendTyping(isTyping)}
          onChallengeById={(targetCode) => {
            setShowChat(false);
            setShowMultiplayer(true);
            handleJoinOrChallenge(targetIdOrCode(targetCode));
          }}
          onJoinDuelFromChat={(roomId) => {
            setShowChat(false);
            setShowMultiplayer(true);
            handleJoinOrChallenge(roomId);
          }}
          onClose={() => setShowChat(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={setSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showAccount && (
        <AccountModal
          profile={profile}
          authToken={authToken}
          language={lang}
          onSetAuthToken={setAuthToken}
          onUpdateProfile={setProfile}
          onClose={() => setShowAccount(false)}
        />
      )}
    </div>
  );
}

function targetIdOrCode(code: string) {
  return code.trim().toUpperCase();
}
