import React, { useMemo } from 'react';
import { LeaderboardEntry, UserProfile, computeArmyCombatPower } from '../types/game';
import { Language, L, getT } from '../utils/i18n';
import { buildDynamicLeaderboard } from '../utils/storage';
import { sound } from '../utils/audio';
import { X, Trophy, Sword, Shield, Zap, Crown, Bot } from 'lucide-react';
import { ProfileAvatar } from './ProfileAvatar';

interface LeaderboardModalProps {
  entries?: LeaderboardEntry[];
  profile: UserProfile;
  language: Language;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  profile,
  language,
  onClose,
}) => {
  const t = getT(language);

  const { entries, playerRank, playerScore } = useMemo(
    () => buildDynamicLeaderboard(profile, language),
    [profile, language]
  );

  const power = useMemo(() => computeArmyCombatPower(profile), [profile]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 max-h-[85vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Cinzel'] text-white">{t.lbTitle}</h2>
              <p className="text-xs text-slate-400">
                {L(language, {
                  uz: "Shaxsiy g'alabalar, chellenj bosqichlari va qo'shin kuchingiz asosida jonli reyting",
                  en: 'Live ranking computed from your wins, Challenge clears, and army Combat Power',
                  ru: 'Живой рейтинг на основе побед, этапов челленджа и боевой мощи армии',
                  tr: 'Zaferleriniz, aşamalarınız ve ordu gücünüze göre canlı sıralama',
                  kk: 'Жеңістер, сынақ кезеңдері және әскер қуаты бойынша тікелей рейтинг',
                  ar: 'تصنيف مباشر محسوب من انتصاراتك ومراحل التحدي وقوة جيشك',
                })}
              </p>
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

        {/* Real Player Dynamic Summary Card */}
        <div className="mx-6 my-4 p-4 rounded-xl bg-gradient-to-r from-cyan-950/70 to-blue-950/50 border border-cyan-500/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ProfileAvatar
              avatar={profile.avatar}
              name={profile.name}
              className="w-11 h-11 rounded-full border border-cyan-400 shrink-0"
              iconClassName="w-5 h-5 text-cyan-200"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm text-white truncate">{profile.name}</span>
                <span className="text-xs text-amber-300 font-semibold truncate">
                  {profile.armyName} · {profile.playerCode}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500 text-slate-950">
                  #{playerRank}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs text-slate-300 tabular-nums">
                <span>
                  {profile.totalWins} {t.lbWins}
                </span>
                <span className="text-slate-600">·</span>
                <span>
                  {L(language, {
                    uz: `Chellenj: ${profile.challengeBestCleared}/150`,
                    en: `Challenge: ${profile.challengeBestCleared}/150`,
                    ru: `Челлендж: ${profile.challengeBestCleared}/150`,
                    tr: `Aşama: ${profile.challengeBestCleared}/150`,
                    kk: `Сынақ: ${profile.challengeBestCleared}/150`,
                    ar: `التحدي: ${profile.challengeBestCleared}/150`,
                  })}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-amber-300 inline-flex items-center gap-1 font-semibold">
                  <Zap className="w-3.5 h-3.5" />
                  {power.totalPower.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-lg font-black text-amber-400 font-mono tabular-nums inline-flex items-center gap-1.5 justify-end">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>{playerScore.toLocaleString()}</span>
            </div>
            <div className="text-[11px] text-cyan-300 font-semibold">
              {L(language, {
                uz: `Shon-sharaf · #${playerRank} o'rin`,
                en: `Honor Score · Rank #${playerRank}`,
                ru: `Очки чести · Место #${playerRank}`,
                tr: `Onur Puanı · #${playerRank}. Sıra`,
                kk: `Даңқ ұпайы · #${playerRank}-орын`,
                ar: `نقاط الشرف · المركز #${playerRank}`,
              })}
            </div>
          </div>
        </div>

        {/* League Notice */}
        <div className="mx-6 mb-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span className="inline-flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            {L(language, {
              uz: 'Tarixiy Liga Sarkardalari va Shaxsiy Jadval',
              en: 'Historical AI Champions & Your Live Standing',
              ru: 'Исторические чемпионы лиги и ваша позиция',
              tr: 'Tarihi Lig Şampiyonları ve Canlı Sıralamanız',
              kk: 'Тарихи лига чемпиондары және сіздің орныңыз',
              ar: 'أبطال الدوري التاريخيين وترتيبك المباشر',
            })}
          </span>
          <span className="font-mono text-slate-500">
            {L(language, {
              uz: 'Ball = G‘alaba×45 + Chellenj×25 + Kuch',
              en: 'Score = Wins×45 + Stage×25 + Power',
              ru: 'Очки = Победы×45 + Этапы×25 + Мощь',
              tr: 'Puan = Zafer×45 + Aşama×25 + Güç',
              kk: 'Ұпай = Жеңіс×45 + Кезең×25 + Қуат',
              ar: 'النقاط = الانتصارات×45 + المراحل×25',
            })}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-2">
          {entries.map((entry) => (
            <div
              key={`${entry.rank}-${entry.name}`}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                entry.isPlayer
                  ? 'bg-cyan-950/35 border-cyan-400/80 shadow-sm'
                  : 'bg-slate-950/50 border-slate-800 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0 tabular-nums ${
                    entry.rank === 1
                      ? 'bg-amber-400 text-slate-950'
                      : entry.rank === 2
                      ? 'bg-slate-300 text-slate-950'
                      : entry.rank === 3
                      ? 'bg-amber-700 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {entry.rank}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-sm text-white truncate">
                      {entry.isPlayer ? profile.name : entry.name}
                    </h4>
                    <span className="text-xs text-slate-400 truncate">
                      {entry.isPlayer ? profile.armyName : entry.country}
                    </span>
                    {!entry.isPlayer && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-500">
                        <Bot className="w-3 h-3" />
                        {L(language, { uz: 'Liga', en: 'League', ru: 'Лига', tr: 'Lig', kk: 'Лига', ar: 'الدوري' })}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 mt-0.5 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Sword className="w-3 h-3 text-rose-400" />
                      {entry.sword}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Shield className="w-3 h-3 text-sky-400" />
                      {entry.armor}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-mono font-bold text-sm text-amber-300 tabular-nums inline-flex items-center gap-1 justify-end">
                  <span>{entry.trophies.toLocaleString()}</span>
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {entry.wins} {t.lbWins}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
