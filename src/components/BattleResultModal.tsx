import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { DifficultyMode, UserProfile } from '../types/game';
import { Language, getT, L } from '../utils/i18n';
import { sound } from '../utils/audio';
import { ShoppingBag, RotateCcw, Home, Award, Trophy, Skull, Coins, Gem } from 'lucide-react';

interface BattleResultModalProps {
  isVictory: boolean;
  mode: DifficultyMode;
  challengeLevel?: number;
  language: Language;
  rewardGold: number;
  rewardDiamonds?: number;
  conqueredCount: number;
  absorbedPopulation: number;
  profile: UserProfile;
  onNextBattle: () => void;
  onOpenShop: () => void;
  onReturnHome: () => void;
}

export const BattleResultModal: React.FC<BattleResultModalProps> = ({
  isVictory,
  mode,
  challengeLevel,
  language,
  rewardGold,
  rewardDiamonds = 0,
  conqueredCount,
  absorbedPopulation,
  profile,
  onNextBattle,
  onOpenShop,
  onReturnHome,
}) => {
  const t = getT(language);

  useEffect(() => {
    if (isVictory) {
      sound.playVictory();
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
      });
    } else {
      sound.playDefeat();
    }
  }, [isVictory]);

  const modeTitle =
    mode === 'easy'
      ? t.easyTitle
      : mode === 'normal'
      ? t.normalTitle
      : mode === 'hard'
      ? t.hardTitle
      : mode === 'impossible'
      ? t.impossibleTitle
      : mode.toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col items-center text-center p-6 text-slate-100 overflow-hidden">
        <div
          className={`absolute -top-24 inset-x-0 h-44 rounded-full blur-3xl pointer-events-none ${
            isVictory ? 'bg-amber-500/25' : 'bg-red-500/20'
          }`}
        />

        <div className="relative my-2">
          {isVictory ? (
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-600 via-yellow-400 to-amber-500 flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.45)] text-slate-950">
              <Trophy className="w-12 h-12" />
            </div>
          ) : (
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-red-800 to-slate-900 border border-red-500/40 flex items-center justify-center text-rose-300">
              <Skull className="w-12 h-12" />
            </div>
          )}
        </div>

        <h2 className="text-3xl font-black font-['Cinzel'] tracking-wider text-white mt-3">
          {isVictory ? t.victoryTitle : t.defeatTitle}
        </h2>
        <p className="text-xs text-slate-300 mt-1 max-w-xs">
          {isVictory ? t.victorySub : t.defeatSub}
        </p>

        {isVictory && mode !== 'multiplayer' && rewardGold > 0 && (
          <div className="w-full my-5 p-4 rounded-2xl bg-gradient-to-r from-amber-950/60 to-yellow-950/40 border border-amber-500/50 shadow-inner flex items-center justify-between">
            <div className="flex items-center gap-3 text-left">
              <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-amber-200">
                  {mode === 'challenge' && challengeLevel
                    ? L(language, {
                        uz: `${challengeLevel}-BOSQICH ${t.rewardSuffix}`,
                        en: `STAGE ${challengeLevel} ${t.rewardSuffix}`,
                        ru: `ЭТАП ${challengeLevel} ${t.rewardSuffix}`,
                        tr: `AŞAMA ${challengeLevel} ${t.rewardSuffix}`,
                        kk: `${challengeLevel}-КЕЗЕҢ ${t.rewardSuffix}`,
                        ar: `المرحلة ${challengeLevel} ${t.rewardSuffix}`,
                      })
                    : `${modeTitle} ${t.rewardSuffix}`}
                </span>
                <div className="text-xl font-black font-mono text-amber-400 flex items-center gap-2 tabular-nums">
                  <span>
                    +{rewardGold} {t.goldCoins}
                  </span>
                  {rewardDiamonds > 0 && (
                    <span className="text-sky-300 inline-flex items-center gap-1">
                      +{rewardDiamonds}
                      <Gem className="w-4 h-4 text-sky-400" />
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">{t.totalTreasury}</span>
              <span className="font-mono font-bold text-white text-sm inline-flex items-center gap-1 tabular-nums">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {profile.gold.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {isVictory && mode === 'multiplayer' && (
          <div className="w-full my-5 p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 to-indigo-950/40 border border-purple-500/50 shadow-inner flex items-center justify-between">
            <div className="flex items-center gap-3 text-left">
              <div className="p-2.5 rounded-xl bg-purple-500/20 border border-purple-500/50 text-purple-300">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-purple-200">
                  {L(language, {
                    uz: "DO'STONA 1v1 G'ALABA",
                    en: 'FRIENDLY 1v1 VICTORY',
                    ru: 'ДРУЖЕСКАЯ ПОБЕДА 1v1',
                    tr: 'DOSTLUK 1v1 ZAFERİ',
                    kk: 'ДОСТЫҚ 1v1 ЖЕҢІСІ',
                    ar: 'انتصار ودي 1 ضد 1',
                  })}
                </span>
                <div className="text-base font-black font-mono text-purple-300">
                  {L(language, {
                    uz: 'Shon-sharaf & Reyting',
                    en: 'Honor & Leaderboard Rank',
                    ru: 'Честь и Рейтинг',
                    tr: 'Onur ve Sıralama',
                    kk: 'Даңқ және Рейтинг',
                    ar: 'الشرف والتصنيف',
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 w-full text-left mb-6 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-400 text-[11px]">{t.conqueredLabel}</span>
            <div className="text-base font-bold font-mono text-cyan-300 mt-0.5 tabular-nums">
              {conqueredCount} {t.armyLabel}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-400 text-[11px]">{t.absorbedLabel}</span>
            <div className="text-base font-bold font-mono text-emerald-400 mt-0.5 tabular-nums">
              {absorbedPopulation.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 w-full">
          <button
            onClick={() => {
              sound.playClick();
              onNextBattle();
            }}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              {mode === 'challenge' && isVictory && challengeLevel && challengeLevel < 150
                ? `${t.challengeNextBtn} (${challengeLevel + 1})`
                : t.newBattle}
            </span>
          </button>

          <div className="flex items-center gap-2.5 w-full">
            <button
              onClick={() => {
                sound.playClick();
                onOpenShop();
              }}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.shop}</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onReturnHome();
              }}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>{t.mainMenu}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
