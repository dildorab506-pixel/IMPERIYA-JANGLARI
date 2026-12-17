import React, { useEffect, useState } from 'react';
import { DailyQuest, UserProfile } from '../types/game';
import { Language, getT, L } from '../utils/i18n';
import {
  applyXpGain,
  getNextUztResetCountdownStr,
  getSyncedNowMs,
  getUztCycleInfo,
} from '../utils/storage';
import { sound } from '../utils/audio';
import { X, Gift, CheckCircle2, Circle, Sparkles, Gem, Flame, CheckCheck, Clock, Coins } from 'lucide-react';

interface QuestsModalProps {
  profile: UserProfile;
  quests: DailyQuest[];
  language: Language;
  onUpdateProfile: (updated: UserProfile) => void;
  onUpdateQuests: (quests: DailyQuest[]) => void;
  onClose: () => void;
}

type QuestTab = 'all' | 'daily' | 'trials';

export const QuestsModal: React.FC<QuestsModalProps> = ({
  profile,
  quests,
  language,
  onUpdateProfile,
  onUpdateQuests,
  onClose,
}) => {
  const t = getT(language);
  const [activeTab, setActiveTab] = useState<QuestTab>('all');
  const [countdownStr, setCountdownStr] = useState<string>(() => getNextUztResetCountdownStr());

  useEffect(() => {
    const id = setInterval(() => {
      setCountdownStr(getNextUztResetCountdownStr());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const claimableQuests = quests.filter((q) => q.isCompleted && !q.isClaimed);
  const totalClaimableGold = claimableQuests.reduce((acc, q) => acc + q.rewardGold, 0);
  const totalClaimableDiamonds = claimableQuests.reduce((acc, q) => acc + (q.rewardDiamonds || 0), 0);

  const computeNextDailyStreak = (claimingDailyLogin: boolean) => {
    if (!claimingDailyLogin) {
      return {
        dailyStreak: profile.dailyStreak,
        lastDailyClaimTime: profile.lastDailyClaimTime,
        lastDailyClaimCycle: profile.lastDailyClaimCycle,
      };
    }
    const { cycleIndex } = getUztCycleInfo();
    const prevCycle = profile.lastDailyClaimCycle ?? -1;
    const nextStreak =
      prevCycle === cycleIndex
        ? Math.max(1, profile.dailyStreak || 1)
        : prevCycle === cycleIndex - 1
        ? (profile.dailyStreak || 0) + 1
        : 1;
    return {
      dailyStreak: nextStreak,
      lastDailyClaimTime: getSyncedNowMs(),
      lastDailyClaimCycle: cycleIndex,
    };
  };

  const handleClaimQuest = (quest: DailyQuest) => {
    if (!quest.isCompleted || quest.isClaimed) return;

    sound.playCoin();
    const updatedQuests = quests.map((q) => (q.id === quest.id ? { ...q, isClaimed: true } : q));
    onUpdateQuests(updatedQuests);

    const { xp, level } = applyXpGain(profile, quest.rewardDiamonds ? 150 : 60);
    const streakPatch = computeNextDailyStreak(quest.id === 'q_daily_login');

    onUpdateProfile({
      ...profile,
      gold: profile.gold + quest.rewardGold,
      diamonds: profile.diamonds + (quest.rewardDiamonds || 0),
      xp,
      level,
      ...streakPatch,
    });
  };

  const handleClaimAll = () => {
    if (claimableQuests.length === 0) return;
    sound.playVictory();

    let addedXp = 0;
    let claimedDaily = false;
    const updatedQuests = quests.map((q) => {
      if (q.isCompleted && !q.isClaimed) {
        addedXp += q.rewardDiamonds ? 150 : 60;
        if (q.id === 'q_daily_login') claimedDaily = true;
        return { ...q, isClaimed: true };
      }
      return q;
    });

    const { xp, level } = applyXpGain(profile, addedXp);
    const streakPatch = computeNextDailyStreak(claimedDaily);

    onUpdateQuests(updatedQuests);
    onUpdateProfile({
      ...profile,
      gold: profile.gold + totalClaimableGold,
      diamonds: profile.diamonds + totalClaimableDiamonds,
      xp,
      level,
      ...streakPatch,
    });
  };

  const dailyQuests = quests.filter((q) => !q.rewardDiamonds);
  const diamondQuests = quests.filter((q) => (q.rewardDiamonds || 0) > 0);
  const completedCount = quests.filter((q) => q.isCompleted).length;

  const renderQuestRow = (quest: DailyQuest, isDiamondTrial: boolean) => {
    const displayTitle =
      quest.locTitles?.[language] || L(language, { uz: quest.title, en: quest.enTitle || quest.title });
    const pct = Math.min(100, (quest.progress / quest.target) * 100);

    return (
      <div
        key={quest.id}
        className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
          quest.isClaimed
            ? 'bg-slate-950/40 border-slate-800/60 opacity-60'
            : quest.isCompleted
            ? isDiamondTrial
              ? 'bg-cyan-950/40 border-cyan-400/65 shadow-md shadow-cyan-500/10'
              : 'bg-amber-950/35 border-amber-400/60 shadow-md shadow-amber-500/10'
            : isDiamondTrial
            ? 'bg-slate-950/75 border-cyan-900/50'
            : 'bg-slate-950/65 border-slate-800'
        }`}
      >
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="mt-0.5 shrink-0">
            {quest.isClaimed ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : quest.isCompleted ? (
              <Sparkles className={`w-5 h-5 ${isDiamondTrial ? 'text-cyan-400' : 'text-amber-400'}`} />
            ) : (
              <Circle className="w-5 h-5 text-slate-600" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm text-white leading-snug">{displayTitle}</h4>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 max-w-[160px] h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isDiamondTrial
                      ? 'bg-gradient-to-r from-cyan-400 to-sky-500'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-400'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                {quest.progress}/{quest.target}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`px-2.5 py-1 rounded-lg border text-xs font-black font-mono flex items-center gap-1 ${
              isDiamondTrial
                ? 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300'
                : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
            }`}
          >
            {isDiamondTrial ? (
              <>
                <span>+{quest.rewardDiamonds}</span>
                <Gem className="w-3.5 h-3.5 text-cyan-400" />
              </>
            ) : (
              <>
                <span>+{quest.rewardGold}</span>
                <Coins className="w-3.5 h-3.5 text-amber-400" />
              </>
            )}
          </div>

          <button
            onClick={() => handleClaimQuest(quest)}
            disabled={!quest.isCompleted || quest.isClaimed}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              quest.isClaimed
                ? 'bg-slate-800 text-slate-500 cursor-default'
                : quest.isCompleted
                ? isDiamondTrial
                  ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 font-black shadow-md hover:brightness-110 active:scale-95'
                  : 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black shadow-md hover:brightness-110 active:scale-95'
                : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
            }`}
          >
            {quest.isClaimed ? t.claimed : quest.isCompleted ? t.claim : t.inProgress}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4 select-none">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/15 border border-amber-500/35 rounded-xl text-amber-400">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Cinzel'] text-white">{t.questsTitle}</h2>
              <p className="text-xs text-amber-300 font-semibold">{t.questsSub}</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Streak + Synchronized 08:00 UZT Countdown + Claim All Banner */}
        <div className="px-6 py-3.5 bg-gradient-to-r from-amber-950/55 via-slate-950 to-cyan-950/45 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40">
              <Flame className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-black text-amber-200 font-mono">
                {profile.dailyStreak} {t.streakTitle}
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-500/35">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-[11px] text-sky-200 font-semibold">{t.resetAt08Uzt}</span>
              <span className="text-xs font-mono font-black text-white tabular-nums">{countdownStr}</span>
            </div>

            <div className="text-xs text-slate-300 font-mono">
              {completedCount}/{quests.length}{' '}
              <span className="text-slate-400">
                {L(language, {
                  uz: 'bajarildi',
                  en: 'completed',
                  ru: 'выполнено',
                  tr: 'tamamlandı',
                  kk: 'орындалды',
                  ar: 'مكتمل',
                })}
              </span>
            </div>
          </div>

          {claimableQuests.length > 0 && (
            <button
              onClick={handleClaimAll}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <CheckCheck className="w-4 h-4" />
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <span>{t.claimAllBtn}</span>
                {totalClaimableGold > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    +{totalClaimableGold}
                    <Coins className="w-3.5 h-3.5" />
                  </span>
                )}
                {totalClaimableDiamonds > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    +{totalClaimableDiamonds}
                    <Gem className="w-3.5 h-3.5" />
                  </span>
                )}
              </span>
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="px-6 pt-3 pb-2 bg-slate-950/50 border-b border-slate-800/80 flex items-center gap-2">
          {(
            [
              { id: 'all', label: t.questTabAll, count: quests.length },
              { id: 'daily', label: t.questTabDaily, count: dailyQuests.length },
              { id: 'trials', label: t.questTabTrials, count: diamondQuests.length },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                sound.playClick();
                setActiveTab(tab.id);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? tab.id === 'trials'
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono ${
                  activeTab === tab.id ? 'bg-black/20 text-slate-950' : 'bg-slate-900 text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Missions List */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {(activeTab === 'all' || activeTab === 'trials') && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 uppercase tracking-wider">
                <Gem className="w-4 h-4 text-cyan-400" />
                <span>{t.hardTrialsHeading}</span>
              </div>
              {diamondQuests.map((q) => renderQuestRow(q, true))}
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'daily') && (
            <div className={`space-y-2.5 ${activeTab === 'all' ? 'pt-3 border-t border-slate-800' : ''}`}>
              <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                {t.dailyQuestsHeading}
              </div>
              {dailyQuests.map((q) => renderQuestRow(q, false))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
