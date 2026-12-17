import React, { useState } from 'react';
import {
  getChallengeLevelDef,
  getLocalizedChallengeChapter,
  getLocalizedChallengeSpecial,
  MAX_CHALLENGE_LEVEL,
} from '../types/game';
import { Language, getT, L } from '../utils/i18n';
import { sound } from '../utils/audio';
import { X, Trophy, Lock, CheckCircle2, Swords, Shield, Clock, ShieldOff, Crown, Play, Coins, Gem, Check } from 'lucide-react';

interface ChallengeModalProps {
  unlockedLevel: number;
  bestCleared: number;
  language: Language;
  onStartChallengeLevel: (level: number) => void;
  onClose: () => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({
  unlockedLevel,
  bestCleared,
  language,
  onStartChallengeLevel,
  onClose,
}) => {
  const t = getT(language);
  const clampedUnlocked = Math.max(1, Math.min(MAX_CHALLENGE_LEVEL, unlockedLevel));
  const initialChapter = Math.ceil(clampedUnlocked / 10);

  const [selectedChapter, setSelectedChapter] = useState<number>(initialChapter);
  const [selectedLevel, setSelectedLevel] = useState<number>(clampedUnlocked);

  const chapterStart = (selectedChapter - 1) * 10 + 1;
  const levelsInChapter = Array.from({ length: 10 }, (_, idx) => chapterStart + idx);
  const selectedDef = getChallengeLevelDef(selectedLevel);
  const specialLoc = getLocalizedChallengeSpecial(language, selectedDef.specialCondition);
  const isSelectedUnlocked = selectedLevel <= clampedUnlocked;
  const isSelectedCleared = selectedLevel <= bestCleared;

  const progressPct = Math.round((bestCleared / MAX_CHALLENGE_LEVEL) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 md:p-6 select-none animate-in fade-in">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-slate-900 border border-amber-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-800 bg-slate-950/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-400">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black font-['Cinzel'] text-white">{t.challengeTitle}</h2>
              <p className="text-xs text-slate-400">{t.challengeSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playClick();
                setSelectedChapter(initialChapter);
                setSelectedLevel(clampedUnlocked);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-bold text-xs cursor-pointer transition-colors"
            >
              {L(language, {
                uz: `Hozirgi Bosqich: ${clampedUnlocked}`,
                en: `Jump to Lv.${clampedUnlocked}`,
                ru: `Текущий этап: ${clampedUnlocked}`,
                tr: `Mevcut Aşama: ${clampedUnlocked}`,
                kk: `Ағымдағы кезең: ${clampedUnlocked}`,
                ar: `الانتقال إلى المستوى ${clampedUnlocked}`,
              })}
            </button>
            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="px-6 py-3 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[220px]">
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="text-slate-300">
                {L(language, {
                  uz: 'Bosqichlar Jarayoni',
                  en: 'Campaign Progress',
                  ru: 'Прогресс Кампании',
                  tr: 'Sefer İlerlemesi',
                  kk: 'Науқан Барысы',
                  ar: 'تقدم الحملة',
                })}
              </span>
              <span className="font-mono text-amber-300 tabular-nums">
                {bestCleared} / {MAX_CHALLENGE_LEVEL} ({progressPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="text-xs font-semibold text-amber-200 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl inline-flex items-center gap-2 tabular-nums">
            <Crown className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {L(language, {
                uz: 'Har bosqich: 3 oltin · 10-liklar: 10 · 50: 50 · 100: 75 · 150: 100',
                en: 'Stage: 3 Gold · Every 10th: 10 · Lv.50: 50 · Lv.100: 75 · Lv.150: 100',
                ru: 'Этап: 3 золота · Кажд. 10-й: 10 · 50: 50 · 100: 75 · 150: 100',
                tr: 'Her Aşama: 3 Altın · 10. Seviye: 10 · 50: 50 · 100: 75 · 150: 100',
                kk: 'Әр кезең: 3 алтын · 10-дық: 10 · 50: 50 · 100: 75 · 150: 100',
                ar: 'المرحلة: 3 ذهب · كل 10: 10 · 50: 50 · 100: 75 · 150: 100',
              })}
            </span>
          </div>
        </div>

        {/* 15 Chapter Tabs (10 levels per chapter) */}
        <div className="px-6 py-2.5 border-b border-slate-800 bg-slate-950/40 flex items-center gap-1.5 overflow-x-auto">
          {Array.from({ length: 15 }, (_, idx) => {
            const ch = idx + 1;
            const start = idx * 10 + 1;
            const end = ch * 10;
            const chUnlocked = clampedUnlocked >= start;
            const chCleared = bestCleared >= end;
            const active = selectedChapter === ch;

            return (
              <button
                key={ch}
                onClick={() => {
                  sound.playClick();
                  setSelectedChapter(ch);
                  setSelectedLevel(Math.min(end, Math.max(start, clampedUnlocked >= start ? Math.min(clampedUnlocked, end) : start)));
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold shrink-0 border transition-all cursor-pointer inline-flex items-center gap-1 tabular-nums ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg'
                    : chCleared
                    ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/70'
                    : chUnlocked
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-amber-400/60'
                    : 'bg-slate-950 border-slate-800/80 text-slate-500 hover:text-slate-300'
                }`}
              >
                {chCleared ? <Check className="w-3 h-3" /> : !chUnlocked ? <Lock className="w-3 h-3" /> : null}
                <span>
                  {start}–{end}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Content: 10 Step-by-Step Level Nodes + Selected Details */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest font-bold text-amber-400">
                {L(language, {
                  uz: `${selectedChapter}-Bob / 15`,
                  en: `Chapter ${selectedChapter} of 15`,
                  ru: `Глава ${selectedChapter} из 15`,
                  tr: `Bölüm ${selectedChapter} / 15`,
                  kk: `${selectedChapter}-тарау / 15`,
                  ar: `الفصل ${selectedChapter} من 15`,
                })}
              </div>
              <h3 className="text-lg font-black font-['Cinzel'] text-white">
                {getLocalizedChallengeChapter(language, selectedChapter)}
              </h3>
            </div>
            <div className="text-xs font-mono text-slate-400 tabular-nums">
              {chapterStart} → {chapterStart + 9}
            </div>
          </div>

          {/* 10 Step Nodes Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {levelsInChapter.map((lvl) => {
              const def = getChallengeLevelDef(lvl);
              const unlocked = lvl <= clampedUnlocked;
              const cleared = lvl <= bestCleared;
              const isSelected = lvl === selectedLevel;

              return (
                <button
                  key={lvl}
                  onClick={() => {
                    sound.playClick();
                    setSelectedLevel(lvl);
                  }}
                  className={`relative p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? def.isMilestone
                        ? 'bg-gradient-to-br from-rose-900/90 to-amber-900/80 border-amber-300 ring-2 ring-amber-400 shadow-xl'
                        : 'bg-sky-950/90 border-sky-400 ring-2 ring-sky-400/80 shadow-xl'
                      : def.isMilestone
                      ? unlocked
                        ? 'bg-rose-950/60 hover:bg-rose-900/60 border-rose-500/60'
                        : 'bg-slate-950/80 border-rose-900/50 opacity-75'
                      : cleared
                      ? 'bg-emerald-950/45 hover:bg-emerald-900/50 border-emerald-500/40'
                      : unlocked
                      ? 'bg-slate-800/80 hover:bg-slate-800 border-slate-700'
                      : 'bg-slate-950/80 border-slate-800/70 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-sm text-white tabular-nums">#{lvl}</span>
                    {cleared ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : !unlocked ? (
                      <Lock className="w-4 h-4 text-slate-500" />
                    ) : def.isMilestone ? (
                      <Crown className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Swords className="w-4 h-4 text-sky-400" />
                    )}
                  </div>

                  <div>
                    <div className="text-[11px] font-bold text-slate-200 truncate">
                      {def.isMilestone
                        ? L(language, {
                            uz: 'MAXSUS SHART',
                            en: 'BOSS TRIAL',
                            ru: 'БОСС ЭТАП',
                            tr: 'BOSS AŞAMASI',
                            kk: 'ЕРЕКШЕ ШАРТ',
                            ar: 'اختبار الزعيم',
                          })
                        : L(language, {
                            uz: `${lvl}-Bosqich`,
                            en: `Stage ${lvl}`,
                            ru: `Этап ${lvl}`,
                            tr: `Aşama ${lvl}`,
                            kk: `${lvl}-кезең`,
                            ar: `مرحلة ${lvl}`,
                          })}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono mt-0.5 tabular-nums">
                      <span className="text-amber-300 inline-flex items-center gap-0.5">
                        +{def.rewardGold}
                        <Coins className="w-3 h-3 text-amber-400" />
                      </span>
                      {def.rewardDiamonds > 0 && (
                        <span className="text-sky-300 inline-flex items-center gap-0.5">
                          +{def.rewardDiamonds}
                          <Gem className="w-3 h-3 text-sky-400" />
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Level Briefing Card */}
          <div
            className={`p-5 rounded-2xl border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5 ${
              selectedDef.isMilestone
                ? 'bg-gradient-to-r from-rose-950/80 via-slate-900 to-amber-950/70 border-amber-500/60'
                : 'bg-slate-950/85 border-slate-800'
            }`}
          >
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-500 text-slate-950 font-mono font-black text-xs tabular-nums">
                  {L(language, {
                    uz: `${selectedDef.level} / 150-BOSQICH`,
                    en: `STAGE ${selectedDef.level} / 150`,
                    ru: `ЭТАП ${selectedDef.level} / 150`,
                    tr: `AŞAMA ${selectedDef.level} / 150`,
                    kk: `${selectedDef.level} / 150-КЕЗЕҢ`,
                    ar: `المرحلة ${selectedDef.level} / 150`,
                  })}
                </span>
                <span className="text-sm font-black text-white">
                  {selectedDef.enemyName.replace(/^👑\s*/, '')}
                </span>
                {isSelectedCleared && (
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold inline-flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    {L(language, {
                      uz: 'Yutilgan',
                      en: 'Cleared',
                      ru: 'Пройдено',
                      tr: 'Geçildi',
                      kk: 'Аяқталды',
                      ar: 'مكتمل',
                    })}
                  </span>
                )}
              </div>

              {selectedDef.isMilestone && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/50 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-black text-amber-300">
                    {selectedDef.specialCondition === 'time_blitz' ? (
                      <Clock className="w-4 h-4 text-rose-300" />
                    ) : selectedDef.specialCondition === 'pure_steel' ? (
                      <ShieldOff className="w-4 h-4 text-rose-300" />
                    ) : (
                      <Crown className="w-4 h-4 text-amber-300" />
                    )}
                    <span>{specialLoc.title}</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{specialLoc.desc}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-300 pt-1 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Swords className="w-3.5 h-3.5 text-rose-400" />
                  {L(language, {
                    uz: 'Raqib Kuchi:',
                    en: 'Enemy Power:',
                    ru: 'Сила врага:',
                    tr: 'Düşman Gücü:',
                    kk: 'Қарсылас күші:',
                    ar: 'قوة الخصم:',
                  })}{' '}
                  <strong className="text-rose-300">{selectedDef.enemyMult}x</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-sky-400" />
                  {t.countriesLabel}: <strong className="text-slate-100">{selectedDef.enemyReserves}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  {t.winReward}{' '}
                  <strong className="text-amber-300 inline-flex items-center gap-0.5">
                    +{selectedDef.rewardGold}
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                  </strong>
                  {selectedDef.rewardDiamonds > 0 && (
                    <strong className="text-sky-300 inline-flex items-center gap-0.5 ml-1">
                      +{selectedDef.rewardDiamonds}
                      <Gem className="w-3.5 h-3.5 text-sky-400" />
                    </strong>
                  )}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-center shrink-0 min-w-[200px]">
              {isSelectedUnlocked ? (
                <button
                  onClick={() => {
                    sound.playClick();
                    onStartChallengeLevel(selectedDef.level);
                  }}
                  className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>
                    {t.challengeLaunch} ({selectedDef.level})
                  </span>
                </button>
              ) : (
                <div className="px-4 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-400 font-semibold flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4 text-slate-500" />
                  <span>
                    {L(language, {
                      uz: `Avval ${selectedDef.level - 1}-bosqichni yuting`,
                      en: `Clear Level ${selectedDef.level - 1} first`,
                      ru: `Сначала пройдите этап ${selectedDef.level - 1}`,
                      tr: `Önce Seviye ${selectedDef.level - 1}’i geç`,
                      kk: `Алдымен ${selectedDef.level - 1}-кезеңді өт`,
                      ar: `أكمل المستوى ${selectedDef.level - 1} أولاً`,
                    })}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
