import React, { useMemo } from 'react';
import {
  UserProfile,
  INITIAL_SWORDS,
  INITIAL_ARMORS,
  INITIAL_COMMANDERS,
  getTeamFormationMeta,
  computeArmyCombatPower,
} from '../types/game';
import {
  Language,
  LANGUAGE_OPTIONS,
  getT,
  L,
  getLocalizedSwordName,
  getLocalizedArmorName,
} from '../utils/i18n';
import { sound } from '../utils/audio';
import { ProfileAvatar } from './ProfileAvatar';
import {
  Play,
  Swords,
  Trophy,
  ShoppingBag,
  Gift,
  Settings,
  MessageSquare,
  Users,
  Globe,
  Edit3,
  Crosshair,
  ArrowRightLeft,
  Shield,
  Coins,
  Gem,
  Zap,
} from 'lucide-react';

interface TitleScreenProps {
  profile: UserProfile;
  language: Language;
  claimableQuestsCount: number;
  miniGameRemaining: number;
  onlineCount: number;
  onToggleLanguage: (lang: Language) => void;
  onClickStartBattle: () => void;
  onOpenChallenge: () => void;
  onOpenMyTeam: () => void;
  onOpenShop: () => void;
  onOpenExchange: () => void;
  onOpenQuests: () => void;
  onOpenMiniGame: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onOpenChat: () => void;
  onOpenAccount: () => void;
  onOpenMultiplayer: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  profile,
  language,
  claimableQuestsCount,
  miniGameRemaining,
  onlineCount,
  onToggleLanguage,
  onClickStartBattle,
  onOpenChallenge,
  onOpenMyTeam,
  onOpenShop,
  onOpenExchange,
  onOpenQuests,
  onOpenMiniGame,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenChat,
  onOpenAccount,
  onOpenMultiplayer,
}) => {
  const t = getT(language);
  const equippedSword = INITIAL_SWORDS.find((s) => s.id === profile.equippedSwordId) || INITIAL_SWORDS[0];
  const equippedArmor = INITIAL_ARMORS.find((a) => a.id === profile.equippedArmorId) || INITIAL_ARMORS[0];
  const equippedCommander = INITIAL_COMMANDERS.find((c) => c.id === profile.equippedCommanderId) || INITIAL_COMMANDERS[0];
  const combatPower = useMemo(() => computeArmyCombatPower(profile), [profile]);

  return (
    <div className="relative w-full h-full min-h-screen flex flex-col justify-between overflow-hidden bg-slate-950/60 text-slate-100 select-none z-10">
      {/* Subtle atmospheric gradient so live 3D battlefield skirmish stays clear and readable */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/80" />
      </div>

      {/* Top Navigation & Status Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 md:px-8 py-5 max-w-7xl mx-auto w-full">
        {/* Account, Player ID & Army Identity */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenAccount();
          }}
          className="flex items-center gap-3 p-1.5 pr-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 transition-all cursor-pointer group shadow-xl max-w-[290px] sm:max-w-[350px] overflow-hidden"
        >
          <ProfileAvatar
            avatar={profile.avatar}
            name={profile.name}
            className="w-11 h-11 rounded-lg border border-slate-600/80"
            iconClassName="w-6 h-6 text-slate-300"
          />
          <div className="text-left min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                {profile.name}
              </span>
              <span className="text-xs text-amber-300 font-semibold truncate">
                · {profile.armyName}
              </span>
              <Edit3 className="w-3 h-3 text-slate-500 group-hover:text-cyan-300 shrink-0" />
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
              <span>
                {L(language, { uz: `${profile.level}-daraja`, en: `Lv.${profile.level}`, ru: `Ур.${profile.level}`, tr: `Sv.${profile.level}`, kk: `Дәреже ${profile.level}`, ar: `م.${profile.level}` })}
              </span>
              <span className="text-purple-300 font-bold">· {profile.playerCode}</span>
            </div>
          </div>
        </button>

        {/* Currency (Gold & Diamonds), Language & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2 md:gap-2.5">
          <div className="flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-700 shadow-lg gap-0.5">
            <Globe className="w-3.5 h-3.5 text-cyan-400 ml-1.5 mr-1 shrink-0" />
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  sound.playClick();
                  onToggleLanguage(opt.id);
                }}
                title={opt.label}
                className={`px-2 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  language === opt.id ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onOpenExchange();
            }}
            className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-sky-500/40 font-mono font-bold text-sm shadow-lg tabular-nums cursor-pointer transition-colors"
            title={t.exchangeModalTitle}
          >
            <span className="text-amber-300 inline-flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              {profile.gold.toLocaleString()}
            </span>
            <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-sky-300 inline-flex items-center gap-1">
              <Gem className="w-3.5 h-3.5 text-sky-400" />
              {profile.diamonds.toLocaleString()}
            </span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenQuests();
            }}
            className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg transition-transform active:scale-95 cursor-pointer"
          >
            <Gift className="w-4 h-4" />
            <span className="hidden sm:inline">{t.dailyGiftBtn}</span>
            {claimableQuestsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-md bg-rose-600 text-white text-[10px] font-mono font-black tabular-nums">
                {claimableQuestsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenLeaderboard();
            }}
            className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-yellow-400 transition-colors cursor-pointer"
            title={t.leaderboard}
          >
            <Trophy className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenChat();
            }}
            className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-blue-400 transition-colors cursor-pointer"
            title={t.chat}
          >
            <MessageSquare className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenSettings();
            }}
            className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors cursor-pointer"
            title={t.settings}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Center */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-4xl mx-auto w-full py-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-emerald-300 mb-2">
          <Swords className="w-4 h-4 text-emerald-400" />
          <span>{t.appSubtitle}</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-7xl font-black font-['Cinzel'] tracking-wider [text-wrap:balance] text-transparent bg-clip-text bg-gradient-to-b from-white via-amber-100 to-amber-400 drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)]">
          {t.appTitle}
        </h1>

        <p className="text-sm md:text-base text-slate-200 mt-3 max-w-xl font-medium leading-relaxed drop-shadow">
          {t.appTagline}
        </p>

        {/* Clean Unboxed Loadout + Real Combat Power Metadata */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenAccount();
          }}
          className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-200 hover:text-white cursor-pointer transition-colors px-3 py-1 rounded-xl bg-slate-950/65 border border-slate-800/80"
        >
          <span className="text-amber-300 font-bold">{profile.armyName}</span>
          <span aria-hidden="true">·</span>
          <span>{equippedCommander.name}</span>
          <span aria-hidden="true">·</span>
          <span className="text-red-300 font-semibold">
            {getLocalizedSwordName(language, equippedSword.id, equippedSword.uzName, equippedSword.name)} (+{equippedSword.damage})
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-sky-300 font-semibold">
            {getLocalizedArmorName(language, equippedArmor.id, equippedArmor.uzName, equippedArmor.name)} (+{equippedArmor.defense})
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-300 font-mono font-bold inline-flex items-center gap-1 tabular-nums">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            {L(language, { uz: 'Kuch:', en: 'Power:', ru: 'Мощь:', tr: 'Güç:', kk: 'Қуат:', ar: 'القوة:' })}{' '}
            {combatPower.totalPower.toLocaleString()}
          </span>
        </button>

        {/* Primary & Secondary CTAs */}
        <div className="mt-7 flex flex-col items-center gap-3 w-full max-w-3xl">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
            <button
              onClick={() => {
                sound.playClick();
                onClickStartBattle();
              }}
              className="sm:col-span-2 py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-base sm:text-xl font-['Cinzel'] tracking-wider uppercase shadow-[0_0_40px_rgba(245,158,11,0.5)] hover:brightness-110 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-3 overflow-hidden"
            >
              <Play className="w-6 h-6 fill-current shrink-0" />
              <span className="truncate">{t.startBattle}</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onOpenChallenge();
              }}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-br from-rose-600 via-orange-600 to-amber-600 border border-amber-300/60 text-white font-black text-sm tracking-wide uppercase shadow-[0_0_28px_rgba(225,29,72,0.45)] hover:brightness-110 active:scale-98 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 overflow-hidden"
            >
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-200 shrink-0" />
                <span className="font-['Cinzel']">{t.challengeBtn}</span>
              </div>
              <span className="text-[10px] font-mono text-amber-100 tabular-nums">
                {L(language, {
                  uz: `${profile.challengeLevel} / 150-bosqich`,
                  en: `Lv. ${profile.challengeLevel} / 150`,
                  ru: `Этап ${profile.challengeLevel} / 150`,
                  tr: `Aşama ${profile.challengeLevel} / 150`,
                  kk: `${profile.challengeLevel} / 150-кезең`,
                  ar: `المرحلة ${profile.challengeLevel} / 150`,
                })}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
            <button
              onClick={() => {
                sound.playClick();
                onOpenMyTeam();
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-400/45 text-emerald-100 font-bold text-xs transition-all cursor-pointer flex flex-col items-center justify-center gap-1 shadow-lg min-w-0 overflow-hidden text-center"
            >
              <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="leading-tight line-clamp-1 w-full">{t.myTeamBtn}</span>
              <span className="text-[10px] font-mono text-emerald-300 truncate max-w-full">
                {L(language, getTeamFormationMeta(profile.teamFormation).title)}
              </span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onOpenMiniGame();
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-sky-400/45 text-sky-100 font-bold text-xs transition-all cursor-pointer flex flex-col items-center justify-center gap-1 shadow-lg min-w-0 overflow-hidden text-center"
            >
              <Crosshair className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="leading-tight line-clamp-1 w-full">{t.cannonMiniGame}</span>
              <span className="text-[10px] font-mono text-sky-300 tabular-nums">{miniGameRemaining}/5</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onOpenMultiplayer();
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-purple-500/45 text-purple-100 font-bold text-xs transition-all cursor-pointer flex flex-col items-center justify-center gap-1 shadow-lg min-w-0 overflow-hidden text-center"
            >
              <Users className="w-4 h-4 text-purple-400 shrink-0" />
              <span className="leading-tight line-clamp-1 w-full">{t.multiplayerArena}</span>
              <span className="text-[10px] font-mono text-purple-300 tabular-nums">
                {L(language, {
                  uz: `${onlineCount} raqib onlayn`,
                  en: `${onlineCount} online`,
                  ru: `${onlineCount} онлайн`,
                  tr: `${onlineCount} çevrimiçi`,
                  kk: `${onlineCount} онлайн`,
                  ar: `${onlineCount} متصل`,
                })}
              </span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onOpenShop();
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-amber-500/45 text-amber-200 font-bold text-xs transition-all cursor-pointer flex flex-col items-center justify-center gap-1 shadow-lg min-w-0 overflow-hidden text-center"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="leading-tight line-clamp-1 w-full">{t.shopAndPacks}</span>
              <span className="text-[10px] font-mono text-amber-300">
                {L(language, {
                  uz: "5 Bo'lim",
                  en: '5 Sections',
                  ru: '5 Разделов',
                  tr: '5 Bölüm',
                  kk: '5 Бөлім',
                  ar: '5 أقسام',
                })}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Control Hint Footer */}
      <div className="relative z-10 py-3.5 px-4 text-center text-xs text-slate-300 font-mono tracking-wider border-t border-slate-800/80 bg-slate-950/90">
        {t.footerHint}
      </div>
    </div>
  );
};
