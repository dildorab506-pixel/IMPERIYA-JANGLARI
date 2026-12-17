import React from 'react';
import { DifficultyMode, DIFFICULTY_REWARDS } from '../types/game';
import { Language, getT } from '../utils/i18n';
import { sound } from '../utils/audio';
import { X, Swords, Shield, Flame, Skull, Sparkles, Coins } from 'lucide-react';

interface DifficultyModalProps {
  language: Language;
  onSelectDifficulty: (mode: DifficultyMode) => void;
  onClose: () => void;
}

export const DifficultyModal: React.FC<DifficultyModalProps> = ({
  language,
  onSelectDifficulty,
  onClose,
}) => {
  const t = getT(language);

  const modes: {
    id: DifficultyMode;
    title: string;
    desc: string;
    reward: number;
    icon: React.ReactNode;
    gradient: string;
    border: string;
    badgeBg: string;
  }[] = [
    {
      id: 'easy',
      title: t.easyTitle,
      desc: t.easyDesc,
      reward: DIFFICULTY_REWARDS.easy,
      icon: <Shield className="w-7 h-7 text-emerald-300" />,
      gradient: 'from-emerald-950/90 via-slate-900 to-slate-950',
      border: 'border-emerald-500/50 hover:border-emerald-400',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    },
    {
      id: 'normal',
      title: t.normalTitle,
      desc: t.normalDesc,
      reward: DIFFICULTY_REWARDS.normal,
      icon: <Swords className="w-7 h-7 text-cyan-300" />,
      gradient: 'from-cyan-950/90 via-slate-900 to-slate-950',
      border: 'border-cyan-500/50 hover:border-cyan-400',
      badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    },
    {
      id: 'hard',
      title: t.hardTitle,
      desc: t.hardDesc,
      reward: DIFFICULTY_REWARDS.hard,
      icon: <Flame className="w-7 h-7 text-amber-300" />,
      gradient: 'from-amber-950/90 via-slate-900 to-slate-950',
      border: 'border-amber-500/50 hover:border-amber-400',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    },
    {
      id: 'impossible',
      title: t.impossibleTitle,
      desc: t.impossibleDesc,
      reward: DIFFICULTY_REWARDS.impossible,
      icon: <Skull className="w-7 h-7 text-rose-400" />,
      gradient: 'from-rose-950/90 via-slate-900 to-slate-950',
      border: 'border-rose-500/60 hover:border-rose-400',
      badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/50',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 animate-in fade-in duration-200 select-none">
      <div className="relative w-full max-w-3xl bg-slate-950 border border-amber-500/40 rounded-3xl shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden text-slate-100">
        {/* Epic Ancient Battle Art Banner */}
        <div className="relative h-36 sm:h-44 w-full overflow-hidden">
          <img
            src="/assets/aistudio/image_496a729d.png"
            alt="Ancient Empire Battle"
            className="w-full h-full object-cover object-center brightness-75 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/60 hover:bg-black/80 border border-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-widest mb-1">
                <Sparkles className="w-3 h-3" />
                <span>{t.appSubtitle}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black font-['Cinzel'] text-white drop-shadow-lg">
                {t.chooseDifficulty}
              </h2>
              <p className="text-xs text-slate-300">{t.chooseDifficultySub}</p>
            </div>
          </div>
        </div>

        {/* 4 Difficulty Cards */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                sound.playSwordClash();
                onSelectDifficulty(m.id);
              }}
              className={`group p-5 rounded-2xl bg-gradient-to-br ${m.gradient} border-2 ${m.border} text-left flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl cursor-pointer`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 group-hover:scale-110 transition-transform">
                    {m.icon}
                  </div>
                  <div>
                    <h3 className="font-black font-['Cinzel'] text-lg text-white tracking-wide">
                      {m.title}
                    </h3>
                    <span className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-lg border text-xs font-mono font-bold tabular-nums ${m.badgeBg}`}>
                      +{m.reward}
                      <Coins className="w-3.5 h-3.5" />
                      {t.gold}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{m.desc}</p>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-black uppercase tracking-wider text-amber-300 group-hover:text-amber-200">
                <span>{t.launchBattle}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
