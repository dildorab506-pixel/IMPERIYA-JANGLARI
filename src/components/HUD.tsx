import React, { useState } from 'react';
import {
  BattleSnapshot,
  BowMode,
  COMMANDER_SKIN_IMAGE,
  DifficultyMode,
  FormationStance,
  GameSettings,
  HorseJumpLevel,
  HorsePace,
  TROOP_UNITS,
  TroopUnitType,
  UserProfile,
  getLocalizedChallengeSpecial,
} from '../types/game';
import {
  Language,
  L,
  getT,
  getLocalizedUnitName,
} from '../utils/i18n';
import { sound } from '../utils/audio';
import { TroopUnitIcon } from './GameIcons';
import {
  ChevronDown,
  ChevronUp,
  ZoomIn,
  ZoomOut,
  Volume2,
  VolumeX,
  RotateCcw,
  Home,
  Sparkles,
  Shield,
  Sword,
  Swords,
  Zap,
  Clock,
  Flame,
  Lock,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Crosshair,
  Sun,
  CloudRain,
  Sunset,
  Camera,
  Crown,
  SlidersHorizontal,
  X,
} from 'lucide-react';

interface HUDProps {
  profile: UserProfile;
  battleSnapshot: BattleSnapshot;
  mode: DifficultyMode;
  language: Language;
  settings: GameSettings;
  onUpdateSettings: React.Dispatch<React.SetStateAction<GameSettings>>;
  zoom: number;
  onSetZoom: (zoom: number) => void;
  isSoundMuted: boolean;
  onToggleSound: () => void;
  isCinematicCam: boolean;
  onCycleWeather: () => void;
  onToggleCameraAngle: () => void;
  onReturnToTitle: () => void;
  onRestartBattle: () => void;
  horseCooldown: number;
  bowCooldown: number;
  shieldCooldown: number;
  spaceStage: 0 | 1 | 2 | 3;
  bowStage: 0 | 1 | 2 | 3;
  onSpaceAction: () => void;
  onBowAction: (explicitTier?: 1 | 2 | 3) => void;
  onDefenseAction: () => void;
  onSetStance: (stance: FormationStance) => void;
  onDeployUnit: (unitType: TroopUnitType) => void;
  onJoystickMove: (dx: number, dz: number) => void;
  notification: string | null;
}

export const HUD: React.FC<HUDProps> = ({
  profile,
  battleSnapshot,
  mode,
  language,
  settings,
  onUpdateSettings,
  zoom,
  onSetZoom,
  isSoundMuted,
  onToggleSound,
  isCinematicCam,
  onCycleWeather,
  onToggleCameraAngle,
  onReturnToTitle,
  onRestartBattle,
  horseCooldown,
  bowCooldown,
  shieldCooldown,
  spaceStage,
  bowStage,
  onSpaceAction,
  onBowAction,
  onDefenseAction,
  onSetStance,
  onDeployUnit,
  onJoystickMove,
  notification,
}) => {
  const t = getT(language);
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const [showHorseSettings, setShowHorseSettings] = useState(false);

  const blurBtn = (e: React.SyntheticEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
  };

  const toMapPos = (wx: number, wz: number) => ({
    left: `${Math.max(4, Math.min(96, ((wx + 18) / 36) * 100))}%`,
    top: `${Math.max(6, Math.min(94, ((wz + 10) / 20) * 100))}%`,
  });

  const playerHpPct = Math.max(
    0,
    Math.min(100, (battleSnapshot.playerCommanderHp / Math.max(1, battleSnapshot.playerCommanderMaxHp)) * 100)
  );
  const enemyHpPct = Math.max(
    0,
    Math.min(100, (battleSnapshot.enemyCommanderHp / Math.max(1, battleSnapshot.enemyCommanderMaxHp)) * 100)
  );

  const unlockedUnits = TROOP_UNITS.filter((unit) => profile.unlockedUnits.includes(unit.id));
  const horsePace: HorsePace = settings.horsePace || 'standard';
  const horseJump: HorseJumpLevel = settings.horseJump || 'normal';
  const horseAutoGallop = Boolean(settings.horseAutoGallop);
  const defaultBowMode: BowMode = settings.defaultBowMode || 1;
  const activeBowTier: BowMode = (bowStage || defaultBowMode) as BowMode;
  const isOverdriveReady = battleSnapshot.rageEnergy >= 100 && !battleSnapshot.overdriveActive;
  const isPureSteel = battleSnapshot.challengeSpecial === 'pure_steel';

  const spaceActionLabel =
    horseCooldown > 0
      ? `${horseCooldown}s`
      : spaceStage === 1
      ? L(language, {
          uz: '2× Sakrash',
          en: '2× Leap',
          ru: '2× Прыжок',
          tr: '2× Sıçra',
          kk: '2× Секіру',
          ar: '2× قفز',
        })
      : spaceStage === 2
      ? L(language, {
          uz: '3× Galop',
          en: '3× Gallop',
          ru: '3× Галоп',
          tr: '3× Dörtnala',
          kk: '3× Шабыс',
          ar: '3× اندفاع',
        })
      : L(language, {
          uz: 'Ot & Zarba',
          en: 'Horse & Hit',
          ru: 'Конь и Удар',
          tr: 'At & Darbe',
          kk: 'Ат & Соққы',
          ar: 'حصان وضربة',
        });

  const bowActionLabel =
    bowCooldown > 0
      ? `${bowCooldown}s`
      : activeBowTier === 2
      ? L(language, {
          uz: "2× Olov O'q",
          en: '2× Fire Rain',
          ru: '2× Огонь',
          tr: '2× Alev Oku',
          kk: '2× От Жебе',
          ar: '2× نار',
        })
      : activeBowTier === 3
      ? L(language, {
          uz: "3× Bo'ron",
          en: '3× Storm',
          ru: '3× Буря',
          tr: '3× Fırtına',
          kk: '3× Дауыл',
          ar: '3× عاصفة',
        })
      : L(language, {
          uz: "Kamon O'qi",
          en: 'Triple Bow',
          ru: 'Тройной Лук',
          tr: 'Üçlü Yay',
          kk: 'Садақ',
          ar: 'قوس',
        });

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-20">
      {/* Compact Action Toast */}
      {notification && (
        <div className="absolute top-[74px] left-1/2 -translate-x-1/2 pointer-events-none px-4 py-1.5 rounded-lg bg-slate-950/92 border border-amber-400/70 text-amber-300 font-bold text-xs tracking-wide shadow-2xl flex items-center gap-1.5 whitespace-nowrap">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* TOP ARCHITECTURAL BATTLE HEADER */}
      <div className="absolute top-2.5 inset-x-3 md:inset-x-5 flex flex-wrap items-start justify-between gap-2">
        {/* Left: Player Commander & Army */}
        <div className="pointer-events-auto flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700/75 shadow-xl min-w-[205px] max-w-[255px]">
          <div className="w-9 h-9 rounded-lg bg-sky-600/25 border border-amber-400/70 overflow-hidden shrink-0">
            <img
              src={COMMANDER_SKIN_IMAGE}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white truncate">{profile.armyName}</span>
              <span className="font-mono font-bold text-sky-300 tabular-nums shrink-0">
                {battleSnapshot.playerCommanderHp}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mt-1">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-150"
                style={{ width: `${playerHpPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-1.5 text-[10px] font-mono text-slate-300 mt-1 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Swords className="w-3 h-3 text-sky-400" />
                {battleSnapshot.playerActiveUnits} (+{battleSnapshot.playerReserves})
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-amber-300 font-semibold inline-flex items-center gap-0.5">
                <Zap className="w-3 h-3 text-amber-400" />
                {battleSnapshot.moraleEnergy}%
              </span>
            </div>
          </div>
        </div>

        {/* Center: Wave Progress & Enemy Commander */}
        <div className="pointer-events-auto flex flex-col px-3.5 py-2 rounded-xl bg-slate-950/90 border border-rose-500/45 shadow-xl min-w-[215px] max-w-[300px]">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-rose-300 truncate">{t.enemyCommanderHp}</span>
            <span className="font-mono font-bold text-rose-300 tabular-nums shrink-0">
              {battleSnapshot.enemyCommanderHp}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mt-1">
            <div
              className="h-full bg-gradient-to-r from-rose-600 to-orange-400 transition-all duration-150"
              style={{ width: `${enemyHpPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-300 mt-1 tabular-nums">
            <span className="text-amber-300 font-bold">
              {L(language, {
                uz: `To'lqin ${battleSnapshot.enemyWave}/${battleSnapshot.enemyTotalWaves}`,
                en: `Wave ${battleSnapshot.enemyWave}/${battleSnapshot.enemyTotalWaves}`,
                ru: `Волна ${battleSnapshot.enemyWave}/${battleSnapshot.enemyTotalWaves}`,
                tr: `Dalga ${battleSnapshot.enemyWave}/${battleSnapshot.enemyTotalWaves}`,
                kk: `Толқын ${battleSnapshot.enemyWave}/${battleSnapshot.enemyTotalWaves}`,
                ar: `الموجة ${battleSnapshot.enemyWave}/${battleSnapshot.enemyTotalWaves}`,
              })}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-400 truncate">
              {battleSnapshot.challengeLevel
                ? L(language, {
                    uz: `${battleSnapshot.challengeLevel}/150-bosqich`,
                    en: `Lv.${battleSnapshot.challengeLevel}/150`,
                    ru: `Ур.${battleSnapshot.challengeLevel}/150`,
                    tr: `Sv.${battleSnapshot.challengeLevel}/150`,
                    kk: `${battleSnapshot.challengeLevel}/150`,
                    ar: `${battleSnapshot.challengeLevel}/150`,
                  })
                : mode === 'easy'
                ? t.easyTitle
                : mode === 'normal'
                ? t.normalTitle
                : mode === 'hard'
                ? t.hardTitle
                : mode === 'impossible'
                ? t.impossibleTitle
                : t.multiplayerArena}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            {battleSnapshot.challengeTimeLeft !== null && battleSnapshot.challengeTimeLeft !== undefined ? (
              <span className="text-rose-400 font-bold inline-flex items-center gap-0.5">
                <Clock className="w-3 h-3" />
                {battleSnapshot.challengeTimeLeft}s
              </span>
            ) : (
              <span className="text-rose-200 inline-flex items-center gap-1">
                <Swords className="w-3 h-3 text-rose-400" />
                {battleSnapshot.enemyActiveUnits} (+{battleSnapshot.enemyReserves})
              </span>
            )}
          </div>
          {battleSnapshot.challengeSpecial && battleSnapshot.challengeSpecial !== 'none' && (
            <div className="mt-1 text-[10px] font-semibold text-rose-300 text-center truncate">
              {getLocalizedChallengeSpecial(language, battleSnapshot.challengeSpecial).title}
            </div>
          )}
        </div>

        {/* Right: 4 Focused Combat Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            onClick={(e) => {
              blurBtn(e);
              sound.playClick();
              onCycleWeather();
            }}
            className="p-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/80 text-amber-300 cursor-pointer shadow-xl"
            title={t.weatherLabel}
          >
            {battleSnapshot.weather === 'rain' ? (
              <CloudRain className="w-4 h-4 text-sky-400" />
            ) : battleSnapshot.weather === 'sunset' ? (
              <Sunset className="w-4 h-4 text-orange-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-300" />
            )}
          </button>

          <button
            onClick={(e) => {
              blurBtn(e);
              sound.playClick();
              onToggleCameraAngle();
            }}
            className={`p-2 rounded-xl border cursor-pointer shadow-xl ${
              isCinematicCam
                ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                : 'bg-slate-950/90 hover:bg-slate-900 border-slate-700/80 text-slate-300'
            }`}
            title={t.cameraAngleBtn}
          >
            <Camera className="w-4 h-4" />
          </button>

          <button
            onClick={(e) => {
              blurBtn(e);
              sound.playClick();
              onToggleSound();
            }}
            className="p-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/80 text-slate-300 cursor-pointer shadow-xl"
          >
            {isSoundMuted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          </button>

          <button
            onClick={(e) => {
              blurBtn(e);
              sound.playClick();
              onReturnToTitle();
            }}
            className="p-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-white cursor-pointer shadow-xl"
            title={t.mainMenu}
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Kill Streak Counter */}
      {battleSnapshot.comboCount >= 3 && (
        <div className="absolute top-[74px] right-4 md:right-44 pointer-events-none px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-black text-xs tracking-wider shadow-lg tabular-nums inline-flex items-center gap-1">
          <Flame className="w-3.5 h-3.5" />
          <span>{battleSnapshot.comboCount}×</span>
        </div>
      )}

      {/* Compact Live Battlefield Minimap */}
      <div className="hidden md:flex flex-col gap-1 absolute top-16 right-4 md:right-5 pointer-events-none p-1.5 rounded-xl bg-slate-950/90 border border-slate-700/75 shadow-xl w-36">
        <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wider px-0.5 tabular-nums">
          <span>{t.minimapLabel}</span>
          <span className="text-emerald-400">{battleSnapshot.enemyWave}/{battleSnapshot.enemyTotalWaves}</span>
        </div>
        <div className="relative w-full h-14 rounded-lg bg-emerald-950/75 border border-emerald-700/40 overflow-hidden">
          <div className="absolute inset-y-0 left-1/2 w-px bg-emerald-400/20" />
          {battleSnapshot.minimapData.playerUnits.map(([ux, uz], idx) => (
            <span
              key={`pu_${idx}`}
              style={toMapPos(ux, uz)}
              className="absolute w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400"
            />
          ))}
          {battleSnapshot.minimapData.enemyUnits.map(([ux, uz], idx) => (
            <span
              key={`eu_${idx}`}
              style={toMapPos(ux, uz)}
              className="absolute w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-400"
            />
          ))}
          {battleSnapshot.relicPos && (
            <span
              style={toMapPos(battleSnapshot.relicPos[0], battleSnapshot.relicPos[1])}
              className="absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-amber-400 ring-1 ring-yellow-200"
            />
          )}
          <span
            style={toMapPos(battleSnapshot.minimapData.playerCmd[0], battleSnapshot.minimapData.playerCmd[1])}
            className="absolute w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300 ring-2 ring-sky-400"
          />
          {battleSnapshot.enemyCommanderHp > 0 && (
            <span
              style={toMapPos(battleSnapshot.minimapData.enemyCmd[0], battleSnapshot.minimapData.enemyCmd[1])}
              className="absolute w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500 ring-2 ring-orange-300"
            />
          )}
        </div>
      </div>

      {/* Directional Steering Pad + Center Horse Strike */}
      <div className="absolute bottom-32 left-3 sm:left-4 pointer-events-auto grid grid-cols-3 gap-1 w-[88px] sm:w-24 p-1.5 rounded-xl bg-slate-950/90 border border-slate-700/75 shadow-xl">
        <div />
        <button
          onPointerDown={(e) => {
            blurBtn(e);
            onJoystickMove(0, -1);
          }}
          onPointerUp={() => onJoystickMove(0, 0)}
          onPointerLeave={() => onJoystickMove(0, 0)}
          className="h-6 sm:h-7 rounded-lg bg-slate-800 hover:bg-sky-600 text-white flex items-center justify-center cursor-pointer"
          title="W / ↑"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <div />
        <button
          onPointerDown={(e) => {
            blurBtn(e);
            onJoystickMove(-1, 0);
          }}
          onPointerUp={() => onJoystickMove(0, 0)}
          onPointerLeave={() => onJoystickMove(0, 0)}
          className="h-6 sm:h-7 rounded-lg bg-slate-800 hover:bg-sky-600 text-white flex items-center justify-center cursor-pointer"
          title="A / ←"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            blurBtn(e);
            onSpaceAction();
          }}
          className="h-6 sm:h-7 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center cursor-pointer"
          title="SPACE (1× / 2× / 3×)"
        >
          <Sword className="w-3.5 h-3.5" />
        </button>
        <button
          onPointerDown={(e) => {
            blurBtn(e);
            onJoystickMove(1, 0);
          }}
          onPointerUp={() => onJoystickMove(0, 0)}
          onPointerLeave={() => onJoystickMove(0, 0)}
          className="h-6 sm:h-7 rounded-lg bg-slate-800 hover:bg-sky-600 text-white flex items-center justify-center cursor-pointer"
          title="D / →"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <div />
        <button
          onPointerDown={(e) => {
            blurBtn(e);
            onJoystickMove(0, 1);
          }}
          onPointerUp={() => onJoystickMove(0, 0)}
          onPointerLeave={() => onJoystickMove(0, 0)}
          className="h-6 sm:h-7 rounded-lg bg-slate-800 hover:bg-sky-600 text-white flex items-center justify-center cursor-pointer"
          title="S / ↓"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <div />
      </div>

      {/* SLIM COLLAPSIBLE BOTTOM COMMAND DOCK */}
      <div
        className={`absolute bottom-2.5 left-1/2 -translate-x-1/2 pointer-events-auto flex flex-col items-center transition-transform duration-300 w-[96%] max-w-[850px] ${
          isDockCollapsed ? 'translate-y-[calc(100%-24px)]' : 'translate-y-0'
        }`}
      >
        {/* Anchored Horse & Bow Quick Settings Popover (directly tied to SPACE button) */}
        {showHorseSettings && !isDockCollapsed && (
          <div className="mb-2 w-full max-w-[460px] self-start p-3 rounded-xl bg-slate-950/95 border border-amber-400/50 shadow-2xl text-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
                {L(language, {
                  uz: 'Ot va Kamon Sozlamalari',
                  en: 'Warhorse & Bow Settings',
                  ru: 'Настройки Коня и Лука',
                  tr: 'At ve Yay Ayarları',
                  kk: 'Ат және Садақ Баптауы',
                  ar: 'إعدادات الحصان والقوس',
                })}
              </span>
              <button
                onClick={(e) => {
                  blurBtn(e);
                  sound.playClick();
                  setShowHorseSettings(false);
                }}
                className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Horse Pace */}
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  {L(language, {
                    uz: 'Ot Tezligi',
                    en: 'Horse Pace',
                    ru: 'Скорость Коня',
                    tr: 'At Hızı',
                    kk: 'Ат Жылдамдығы',
                    ar: 'سرعة الحصان',
                  })}
                </div>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
                  {(['steady', 'standard', 'gallop'] as HorsePace[]).map((p) => (
                    <button
                      key={p}
                      onClick={(e) => {
                        blurBtn(e);
                        sound.playClick();
                        onUpdateSettings((prev) => ({ ...prev, horsePace: p }));
                      }}
                      className={`py-1 rounded-md text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                        horsePace === p ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {p === 'steady'
                        ? L(language, { uz: 'Tinch', en: 'Steady', ru: 'Шаг', tr: 'Yavaş', kk: 'Баяу', ar: 'هادئ' })
                        : p === 'standard'
                        ? L(language, { uz: 'Oʻrta', en: 'Std', ru: 'Норм', tr: 'Orta', kk: 'Орта', ar: 'عادي' })
                        : L(language, { uz: 'Tez', en: 'Fast', ru: 'Рысь', tr: 'Hızlı', kk: 'Шапшаң', ar: 'سريع' })}
                    </button>
                  ))}
                </div>
              </div>

              {/* Horse Jump Height */}
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  {L(language, {
                    uz: 'Sakrash Balandligi',
                    en: 'Jump Height',
                    ru: 'Высота Прыжка',
                    tr: 'Sıçrama Yüksekliği',
                    kk: 'Секіру Биіктігі',
                    ar: 'ارتفاع القفز',
                  })}
                </div>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
                  {(['normal', 'high'] as HorseJumpLevel[]).map((j) => (
                    <button
                      key={j}
                      onClick={(e) => {
                        blurBtn(e);
                        sound.playClick();
                        onUpdateSettings((prev) => ({ ...prev, horseJump: j }));
                      }}
                      className={`py-1 rounded-md text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                        horseJump === j ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {j === 'normal'
                        ? L(language, { uz: 'Oddiy', en: 'Normal', ru: 'Обычный', tr: 'Normal', kk: 'Қалыпты', ar: 'عادي' })
                        : L(language, { uz: 'Baland', en: 'High', ru: 'Высокий', tr: 'Yüksek', kk: 'Биік', ar: 'عالي' })}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 items-center">
              {/* Auto Gallop Toggle */}
              <button
                onClick={(e) => {
                  blurBtn(e);
                  sound.playClick();
                  onUpdateSettings((prev) => ({ ...prev, horseAutoGallop: !horseAutoGallop }));
                }}
                className={`py-1.5 px-2.5 rounded-lg border text-[11px] font-bold flex items-center justify-between cursor-pointer ${
                  horseAutoGallop
                    ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <span>
                  {L(language, {
                    uz: 'Avto-Galop',
                    en: 'Auto-Gallop',
                    ru: 'Авто-Галоп',
                    tr: 'Oto-Dörtnala',
                    kk: 'Авто-Шабыс',
                    ar: 'اندفاع تلقائي',
                  })}
                </span>
                <span className="font-mono text-[10px]">
                  {horseAutoGallop
                    ? L(language, { uz: 'Yoqilgan', en: 'ON', ru: 'Вкл', tr: 'Açık', kk: 'Қосулы', ar: 'مفعّل' })
                    : L(language, { uz: "O'chiq", en: 'OFF', ru: 'Выкл', tr: 'Kapalı', kk: 'Өшік', ar: 'مطفأ' })}
                </span>
              </button>

              {/* Default Bow Tier */}
              <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
                {([1, 2, 3] as BowMode[]).map((tier) => (
                  <button
                    key={tier}
                    onClick={(e) => {
                      blurBtn(e);
                      sound.playClick();
                      onUpdateSettings((prev) => ({ ...prev, defaultBowMode: tier }));
                    }}
                    className={`py-1 rounded-md text-[10px] font-bold cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1 ${
                      defaultBowMode === tier ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Default F Bow Tier"
                  >
                    <span>{tier}×</span>
                    {tier === 1 ? (
                      <Crosshair className="w-3 h-3" />
                    ) : tier === 2 ? (
                      <Flame className="w-3 h-3" />
                    ) : (
                      <Zap className="w-3 h-3" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[10px] font-mono text-slate-400 border-t border-slate-800/80 pt-1.5 flex flex-wrap gap-x-2 gap-y-0.5">
              <span>SPACE:</span>
              <span className="text-amber-300">
                {L(language, {
                  uz: '1× Kishnash · 2× Sakrash · 3× Galop',
                  en: '1× Neigh · 2× Jump · 3× Gallop',
                  ru: '1× Ржание · 2× Прыжок · 3× Галоп',
                  tr: '1× Kişne · 2× Sıçra · 3× Dörtnala',
                  kk: '1× Кісінеу · 2× Секіру · 3× Шабыс',
                  ar: '1× صهيل · 2× قفز · 3× اندفاع',
                })}
              </span>
            </div>
          </div>
        )}

        {/* Collapse Handle */}
        <button
          onClick={(e) => {
            blurBtn(e);
            sound.playClick();
            setIsDockCollapsed(!isDockCollapsed);
          }}
          className="px-3.5 py-0.5 rounded-t-xl bg-slate-950/92 border-t border-x border-slate-700/80 text-[10px] font-bold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer shadow-lg"
        >
          {isDockCollapsed ? (
            <>
              <ChevronUp className="w-3 h-3 text-amber-400" />
              <span>{t.showPanel}</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3 text-slate-400" />
              <span>{t.hidePanel}</span>
            </>
          )}
        </button>

        <div className="w-full px-3 py-2 rounded-2xl bg-slate-950/92 border border-slate-700/80 shadow-2xl flex flex-col gap-1.5 text-xs">
          {/* Row 1: 3 Master Tactical Controls + Essential Stances + Zoom & Restart */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* 1. SPACE: Unified Warhorse Action + Settings Split Button */}
              <div className="inline-flex items-stretch rounded-xl overflow-hidden border border-amber-400/55 shadow-md">
                <button
                  onClick={(e) => {
                    blurBtn(e);
                    onSpaceAction();
                  }}
                  disabled={horseCooldown > 0}
                  title="SPACE: 1× Kishnash · 2× Sakrash · 3× Galop"
                  className={`px-2.5 py-1.5 font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 text-[11px] tabular-nums ${
                    horseCooldown > 0
                      ? 'bg-slate-900 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 hover:brightness-110 active:scale-[0.98]'
                  }`}
                >
                  <Sword className="w-3.5 h-3.5 shrink-0" />
                  <span>{spaceActionLabel}</span>
                  {/* 3 Multi-Tap Stage Indicators */}
                  <span className="flex items-center gap-0.5 ml-0.5" aria-hidden="true">
                    {[1, 2, 3].map((dot) => (
                      <span
                        key={dot}
                        className={`w-1.5 h-2 rounded-[2px] ${
                          horseCooldown > 0
                            ? 'bg-slate-700'
                            : spaceStage >= dot
                            ? 'bg-slate-950'
                            : 'bg-slate-950/30'
                        }`}
                      />
                    ))}
                  </span>
                  <kbd className="px-1 py-0.2 rounded bg-slate-950/20 text-[9px] font-mono font-black">
                    SPACE
                  </kbd>
                </button>
                <button
                  onClick={(e) => {
                    blurBtn(e);
                    sound.playClick();
                    setShowHorseSettings((v) => !v);
                  }}
                  title={L(language, {
                    uz: 'Ot va Kamon Sozlamalari',
                    en: 'Horse & Bow Settings',
                    ru: 'Настройки Коня и Лука',
                    tr: 'At ve Yay Ayarları',
                    kk: 'Ат Баптауы',
                    ar: 'إعدادات الحصان',
                  })}
                  className={`px-2 flex items-center justify-center border-l cursor-pointer shrink-0 transition-colors ${
                    showHorseSettings
                      ? 'bg-amber-300 text-slate-950 border-amber-500'
                      : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border-slate-700'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 2. F: Unified 3-Tier Bow Action + Direct Tier Selector */}
              <div className="inline-flex items-stretch rounded-xl overflow-hidden border border-rose-500/55 shadow-md">
                <button
                  onClick={(e) => {
                    blurBtn(e);
                    onBowAction();
                  }}
                  disabled={bowCooldown > 0}
                  title="F: 1× Uch O'q · 2× Olov Yomg'iri · 3× Bo'ron"
                  className={`px-2.5 py-1.5 font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 text-[11px] tabular-nums ${
                    bowCooldown > 0
                      ? 'bg-slate-900 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-rose-600 to-orange-500 text-white hover:brightness-110 active:scale-[0.98]'
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5 shrink-0" />
                  <span>{bowActionLabel}</span>
                  <kbd className="px-1 py-0.2 rounded bg-black/30 text-[9px] font-mono font-black">F</kbd>
                </button>
                <div className="flex items-stretch bg-slate-900 border-l border-slate-700/80">
                  {([1, 2, 3] as BowMode[]).map((tier) => (
                    <button
                      key={tier}
                      onClick={(e) => {
                        blurBtn(e);
                        onBowAction(tier);
                      }}
                      disabled={bowCooldown > 0}
                      className={`px-1.5 text-[10px] font-mono font-black cursor-pointer transition-colors ${
                        bowCooldown > 0
                          ? 'text-slate-600 cursor-not-allowed'
                          : activeBowTier === tier
                          ? 'bg-rose-500/35 text-amber-200'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                      title={
                        tier === 1
                          ? "1× Uch O'q"
                          : tier === 2
                          ? "2× Olovli O'q"
                          : "3× Bo'ron Kamoni"
                      }
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. R: Unified Shield / Sovereign Overdrive Button */}
              <button
                onClick={(e) => {
                  blurBtn(e);
                  onDefenseAction();
                }}
                disabled={!isOverdriveReady && (shieldCooldown > 0 || isPureSteel) && !battleSnapshot.overdriveActive}
                title="R: Temir Qalqon / Imperator G'azabi"
                className={`relative overflow-hidden px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border text-[11px] tabular-nums ${
                  battleSnapshot.overdriveActive
                    ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-sky-400 text-slate-950 border-white shadow-lg'
                    : isOverdriveReady
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white border-amber-300 shadow-lg hover:brightness-110 active:scale-[0.98]'
                    : isPureSteel || shieldCooldown > 0
                    ? 'bg-slate-900 border-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400/60 text-white active:scale-[0.98]'
                }`}
              >
                {!battleSnapshot.overdriveActive && !isOverdriveReady && (
                  <span
                    className="absolute inset-y-0 left-0 bg-amber-400/20 pointer-events-none transition-all duration-150"
                    style={{ width: `${battleSnapshot.rageEnergy}%` }}
                  />
                )}
                {isOverdriveReady || battleSnapshot.overdriveActive ? (
                  <Crown className="w-3.5 h-3.5 relative z-10 shrink-0" />
                ) : (
                  <Shield className="w-3.5 h-3.5 relative z-10 shrink-0" />
                )}
                <span className="relative z-10 inline-flex items-center gap-1">
                  {battleSnapshot.overdriveActive ? (
                    L(language, { uz: "TO'LIQ", en: 'MAX', ru: 'МАКС', tr: 'MAKS', kk: 'ТОЛЫҚ', ar: 'أقصى' })
                  ) : isOverdriveReady ? (
                    t.overdriveAbility
                  ) : isPureSteel ? (
                    <>
                      <Lock className="w-3 h-3" />
                      <span>{battleSnapshot.rageEnergy}%</span>
                    </>
                  ) : shieldCooldown > 0 ? (
                    `${shieldCooldown}s · ${battleSnapshot.rageEnergy}%`
                  ) : (
                    t.shieldAbility
                  )}
                </span>
                <kbd className="relative z-10 px-1 py-0.2 rounded bg-black/25 text-[9px] font-mono font-black">
                  R
                </kbd>
              </button>
            </div>

            {/* Right Controls: 4 Essential Single-Line Stances + Zoom + Restart */}
            <div className="flex items-center gap-1.5">
              <div className="flex items-center p-0.5 rounded-xl bg-slate-900 border border-slate-800 gap-0.5">
                {(['charge', 'follow', 'hold', 'flank'] as FormationStance[]).map((st) => {
                  const active = battleSnapshot.stance === st;
                  const label =
                    st === 'charge'
                      ? t.stanceCharge
                      : st === 'follow'
                      ? t.stanceFollow
                      : st === 'hold'
                      ? t.stanceHold
                      : t.stanceFlank;
                  return (
                    <button
                      key={st}
                      onClick={(e) => {
                        blurBtn(e);
                        sound.playClick();
                        onSetStance(st);
                      }}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={(e) => {
                  blurBtn(e);
                  sound.playClick();
                  onSetZoom(Math.max(0.5, zoom - 0.2));
                }}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer shrink-0"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  blurBtn(e);
                  sound.playClick();
                  onSetZoom(Math.min(2.0, zoom + 0.2));
                }}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer shrink-0"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  blurBtn(e);
                  sound.playClick();
                  onRestartBattle();
                }}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white cursor-pointer shrink-0"
                title={t.restart}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Row 2: Unlocked Troops Quick Deploy Strip */}
          <div className="flex items-center gap-1.5 pt-1 border-t border-slate-800/80 overflow-x-auto">
            {unlockedUnits.map((unit) => {
              const moraleCost = unit.moraleCost;
              const canAfford = battleSnapshot.moraleEnergy >= moraleCost;

              return (
                <button
                  key={unit.id}
                  onClick={(e) => {
                    blurBtn(e);
                    onDeployUnit(unit.id);
                  }}
                  disabled={!canAfford}
                  className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-all cursor-pointer tabular-nums ${
                    canAfford
                      ? 'bg-slate-900 hover:bg-sky-950/60 border-sky-500/45 text-white active:scale-95'
                      : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <TroopUnitIcon unitId={unit.id} className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="font-bold text-[11px]">
                    {getLocalizedUnitName(language, unit.id, unit.uzName, unit.name)}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-sky-300 inline-flex items-center gap-0.5">
                    {moraleCost}
                    <Zap className="w-3 h-3 text-amber-400" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
