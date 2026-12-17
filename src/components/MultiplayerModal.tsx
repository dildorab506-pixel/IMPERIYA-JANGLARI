import React, { useState } from 'react';
import {
  DuelPlayerInfo,
  DuelRoomState,
  OnlinePlayerSummary,
  TROOP_UNITS,
  UserProfile,
  getTeamFormationMeta,
} from '../types/game';
import { Language, L, getT, getLocalizedUnitName } from '../utils/i18n';
import { toDuelPlayerInfo } from '../utils/storage';
import { sound } from '../utils/audio';
import { ProfileAvatar } from './ProfileAvatar';
import {
  X,
  Swords,
  Sword,
  Users,
  Shield,
  Check,
  Copy,
  Zap,
  Crown,
  PlusCircle,
  Search,
  LogOut,
  Wifi,
  WifiOff,
  Flame,
  AlertTriangle,
} from 'lucide-react';

interface MultiplayerModalProps {
  profile: UserProfile;
  language: Language;
  wsConnected: boolean;
  roomState: DuelRoomState | null;
  onlinePlayers: OnlinePlayerSummary[];
  queueWaiting: boolean;
  errorMsg: string | null;
  onCreateRoom: () => void;
  onJoinOrChallengeId: (targetId: string) => void;
  onJoinQueue: () => void;
  onLeaveQueue: () => void;
  onToggleReady: (ready: boolean) => void;
  onLeaveRoom: () => void;
  onClose: () => void;
}

const CommanderCard: React.FC<{
  player: DuelPlayerInfo | null;
  isSelf: boolean;
  sideLabel: string;
  language: Language;
}> = ({ player, isSelf, sideLabel, language }) => {
  if (!player) {
    return (
      <div className="p-5 rounded-2xl border-2 border-dashed border-slate-700/80 bg-slate-950/60 flex flex-col items-center justify-center text-center min-h-[290px]">
        <Users className="w-10 h-10 text-slate-600 mb-2" />
        <div className="text-sm font-bold text-slate-300">
          {L(language, {
            uz: 'Raqib Sarkarda Kutilmoqda...',
            en: 'Waiting for Rival Commander...',
            ru: 'Ожидание соперника...',
            tr: 'Rakip Komutan Bekleniyor...',
            kk: 'Қарсылас сардар күтілуде...',
            ar: 'بانتظار القائد المنافس...',
          })}
        </div>
        <p className="text-[11px] text-slate-500 mt-1 max-w-[220px]">
          {L(language, {
            uz: "Do'stingizga o'yinchi ID kodingizni yoki Xona ID ni bering.",
            en: 'Share your Player ID or Room ID above so your friend can enter.',
            ru: 'Передайте другу ваш ID игрока или ID комнаты.',
            tr: 'Arkadaşınızın katılması için Oyuncu ID veya Oda ID paylaşın.',
            kk: 'Досыңызға ойыншы ID немесе бөлме ID беріңіз.',
            ar: 'شارك معرف اللاعب أو الغرفة أعلاه لينضم صديقك.',
          })}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
        player.ready
          ? 'bg-emerald-950/35 border-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.2)]'
          : 'bg-slate-950/85 border-slate-700/80'
      }`}
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <ProfileAvatar
              avatar={player.avatar}
              name={player.name}
              className="w-11 h-11 rounded-xl border border-amber-400/60"
              iconClassName="w-6 h-6 text-slate-300"
            />
            <span className="absolute -bottom-1 -right-1 text-xs leading-none">
              {player.commanderAvatar}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                {sideLabel}
              </span>
              {isSelf && (
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-black">
                  {L(language, { uz: 'SIZ', en: 'YOU', ru: 'ВЫ', tr: 'SEN', kk: 'СІЗ', ar: 'أنت' })}
                </span>
              )}
            </div>
            <h4 className="font-bold text-sm text-white truncate">
              {player.armyBanner} {player.name}
            </h4>
            <div className="text-[11px] text-amber-300 font-semibold truncate">
              {player.armyName} · {player.playerCode}
            </div>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase shrink-0 border whitespace-nowrap ${
            player.ready
              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
              : 'bg-slate-800 text-slate-300 border-slate-700'
          }`}
        >
          {player.ready
            ? L(language, { uz: 'TAYYOR', en: 'READY', ru: 'ГОТОВ', tr: 'HAZIR', kk: 'ДАЙЫН', ar: 'جاهز' })
            : L(language, { uz: 'KUTILMOQDA', en: 'WAITING', ru: 'ОЖИДАНИЕ', tr: 'BEKLİYOR', kk: 'КҮТІЛУДЕ', ar: 'في الانتظار' })}
        </span>
      </div>

      {/* Commander Details */}
      <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 flex items-center gap-1">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {L(language, { uz: 'Sarkarda:', en: 'Commander:', ru: 'Полководец:', tr: 'Komutan:', kk: 'Сардар:', ar: 'القائد:' })}
            </span>
          </span>
          <span className="font-bold text-white truncate">{player.commanderName}</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-mono tabular-nums">
          <div className="py-1 px-1 rounded bg-slate-950 text-rose-300 font-bold">
            +{player.attackBonus}% {L(language, { uz: 'Hujum', en: 'ATK', ru: 'Атака', tr: 'Saldırı', kk: 'Шабуыл', ar: 'هجوم' })}
          </div>
          <div className="py-1 px-1 rounded bg-slate-950 text-sky-300 font-bold">
            +{player.defenseBonus}% {L(language, { uz: 'Himoya', en: 'DEF', ru: 'Защита', tr: 'Savunma', kk: 'Қорғ.', ar: 'دفاع' })}
          </div>
          <div className="py-1 px-1 rounded bg-slate-950 text-emerald-300 font-bold">
            +{player.speedBonus}% {L(language, { uz: 'Tezlik', en: 'SPD', ru: 'Скор.', tr: 'Hız', kk: 'Жылд.', ar: 'سرعة' })}
          </div>
        </div>
      </div>

      {/* Sword & Armor */}
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 min-w-0">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <Sword className="w-3 h-3 text-rose-400" />
            <span>{L(language, { uz: 'Qilich', en: 'Sword', ru: 'Меч', tr: 'Kılıç', kk: 'Қылыш', ar: 'السيف' })}</span>
          </span>
          <span className="font-bold text-white truncate block">{player.swordName}</span>
          <span className="font-mono text-rose-400 font-bold tabular-nums">
            +{player.swordDamage} {L(language, { uz: 'Zarba', en: 'DMG', ru: 'Урон', tr: 'Hasar', kk: 'Соққы', ar: 'ضرر' })}
          </span>
        </div>
        <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 min-w-0">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <Shield className="w-3 h-3 text-sky-400" />
            <span>{L(language, { uz: 'Zirh', en: 'Armor', ru: 'Броня', tr: 'Zırh', kk: 'Сауыт', ar: 'الدرع' })}</span>
          </span>
          <span className="font-bold text-white truncate block">{player.armorName}</span>
          <span className="font-mono text-sky-400 font-bold tabular-nums">
            +{player.armorDefense} {L(language, { uz: 'Himoya', en: 'DEF', ru: 'Защита', tr: 'Zırh', kk: 'Қорғ.', ar: 'دفاع' })}
          </span>
        </div>
      </div>

      {/* Team Squad Icons & Stats */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[11px]">
        <div className="flex items-center gap-1">
          {player.teamRoster.slice(0, 5).map((uId, idx) => {
            const def = TROOP_UNITS.find((u) => u.id === uId);
            return (
              <span
                key={idx}
                title={def ? getLocalizedUnitName(language, def.id, def.uzName, def.name) : ''}
                className="w-6 h-6 rounded-md bg-slate-900 border border-slate-700 flex items-center justify-center text-xs font-mono font-bold text-slate-200"
              >
                {def ? getLocalizedUnitName(language, def.id, def.uzName, def.name).slice(0, 1) : 'Q'}
              </span>
            );
          })}
        </div>
        <span className="font-mono text-slate-400 text-[10px] truncate tabular-nums">
          {L(language, {
            uz: `Daraja ${player.level} · ${player.totalWins} g'alaba · ${L('uz', getTeamFormationMeta(player.teamFormation).title)}`,
            en: `Lv.${player.level} · ${player.totalWins}W · ${L('en', getTeamFormationMeta(player.teamFormation).title)}`,
            ru: `Ур.${player.level} · ${player.totalWins} поб. · ${L('ru', getTeamFormationMeta(player.teamFormation).title)}`,
            tr: `Sv.${player.level} · ${player.totalWins} Zf. · ${L('tr', getTeamFormationMeta(player.teamFormation).title)}`,
            kk: `Дәреже ${player.level} · ${player.totalWins} ж. · ${L('kk', getTeamFormationMeta(player.teamFormation).title)}`,
            ar: `م.${player.level} · ${player.totalWins} فوز`,
          })}
        </span>
      </div>
    </div>
  );
};

export const MultiplayerModal: React.FC<MultiplayerModalProps> = ({
  profile,
  language,
  wsConnected,
  roomState,
  onlinePlayers,
  queueWaiting,
  errorMsg,
  onCreateRoom,
  onJoinOrChallengeId,
  onJoinQueue,
  onLeaveQueue,
  onToggleReady,
  onLeaveRoom,
  onClose,
}) => {
  const t = getT(language);
  const [targetIdInput, setTargetIdInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const selfPreview = toDuelPlayerInfo(profile, false, language);
  const amHost = roomState ? roomState.host.playerCode === profile.playerCode : false;
  const myReady = roomState
    ? amHost
      ? roomState.host.ready
      : Boolean(roomState.guest?.ready)
    : false;

  const otherOnline = onlinePlayers.filter((p) => p.playerCode !== profile.playerCode);

  const handleCopy = (val: string) => {
    sound.playClick();
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1600);
  };

  const handleChallengeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = targetIdInput.trim().toUpperCase();
    if (!cleaned) return;
    sound.playClick();
    onJoinOrChallengeId(cleaned);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 md:p-6 animate-in fade-in select-none">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900 border border-purple-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-800 bg-slate-950/85">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/15 border border-purple-500/40 rounded-xl text-purple-300">
              <Swords className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Cinzel'] text-white">{t.mpTitle}</h2>
              <p className="text-xs text-slate-400">{t.mpSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1.5 border ${
                wsConnected
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
              }`}
            >
              {wsConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span className="tabular-nums">
                {wsConnected
                  ? `${otherOnline.length} ${L(language, {
                      uz: 'raqib tarmoqda',
                      en: 'rivals online',
                      ru: 'соперников онлайн',
                      tr: 'rakip çevrimiçi',
                      kk: 'қарсылас онлайн',
                      ar: 'منافس متصل',
                    })}`
                  : L(language, {
                      uz: 'Server uzilgan',
                      en: 'Offline',
                      ru: 'Не в сети',
                      tr: 'Çevrimdışı',
                      kk: 'Оффлайн',
                      ar: 'غير متصل',
                    })}
              </span>
            </span>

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
        </div>

        {/* Body */}
        <div className="p-5 md:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Player ID Banner + Enter Opponent ID Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 p-3.5 rounded-xl bg-slate-950/90 border border-purple-500/35 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                  {L(language, {
                    uz: "Sizning O'yinchi ID'ingiz",
                    en: 'Your Player ID',
                    ru: 'Ваш ID игрока',
                    tr: 'Oyuncu Kimliğiniz',
                    kk: 'Сіздің ойыншы ID',
                    ar: 'معرف اللاعب الخاص بك',
                  })}
                </span>
                <span className="font-mono text-lg font-black text-purple-300">
                  {profile.playerCode}
                </span>
              </div>
              <button
                onClick={() => handleCopy(profile.playerCode)}
                className="px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-xs font-bold text-purple-200 flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copiedCode
                    ? L(language, { uz: 'Nusxalandi', en: 'Copied', ru: 'Скопировано', tr: 'Kopyalandı', kk: 'Көшірілді', ar: 'تم النسخ' })
                    : L(language, { uz: 'Nusxalash', en: 'Copy ID', ru: 'Копировать', tr: 'Kopyala', kk: 'Көшіру', ar: 'نسخ' })}
                </span>
              </button>
            </div>

            <form
              onSubmit={handleChallengeSubmit}
              className="md:col-span-7 p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={targetIdInput}
                onChange={(e) => setTargetIdInput(e.target.value.toUpperCase())}
                placeholder={L(language, {
                  uz: 'Raqib ID (EMP-1234) yoki Xona ID (DUEL-1234)',
                  en: 'Enter Opponent ID (EMP-1234) or Room ID (DUEL-1234)',
                  ru: 'Введите ID соперника (EMP-1234) или комнаты (DUEL-1234)',
                  tr: 'Rakip ID (EMP-1234) veya Oda ID (DUEL-1234) girin',
                  kk: 'Қарсылас ID (EMP-1234) немесе бөлме ID (DUEL-1234)',
                  ar: 'أدخل معرف الخصم (EMP-1234) أو الغرفة (DUEL-1234)',
                })}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-purple-400 uppercase"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-500 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider cursor-pointer shrink-0 flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>
                  {L(language, {
                    uz: 'Chorlash / Kirish',
                    en: 'Challenge / Join',
                    ru: 'Вызов / Войти',
                    tr: 'Meydan Oku / Katıl',
                    kk: 'Шақыру / Кіру',
                    ar: 'تحدي / انضمام',
                  })}
                </span>
              </button>
            </form>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-300" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Room Lobby OR Matchmaking Actions */}
          {roomState ? (
            <div className="space-y-4">
              {/* Room Status Header */}
              <div className="p-3.5 rounded-xl bg-slate-950/95 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 font-mono text-xs font-black text-amber-300">
                    {roomState.roomId}
                  </span>
                  <span className="text-xs text-slate-300 font-semibold flex items-center gap-1.5">
                    {roomState.status === 'countdown' && <Flame className="w-4 h-4 text-amber-400" />}
                    <span>
                      {roomState.status === 'countdown'
                        ? L(language, {
                            uz: `Jang boshlanmoqda: ${roomState.countdown}...`,
                            en: `Launching in ${roomState.countdown}...`,
                            ru: `Бой начинается через ${roomState.countdown}...`,
                            tr: `Savaş başlıyor: ${roomState.countdown}...`,
                            kk: `Шайқас басталуда: ${roomState.countdown}...`,
                            ar: `تبدأ المعركة خلال ${roomState.countdown}...`,
                          })
                        : roomState.guest
                        ? L(language, {
                            uz: 'Ikkala tomon ham tayyor tugmasini bosganda jang boshlanadi!',
                            en: 'Both commanders connected! Press READY to start.',
                            ru: 'Оба игрока в комнате! Нажмите ГОТОВ для старта.',
                            tr: 'İki komutan bağlandı! Başlamak için HAZIR tuşuna basın.',
                            kk: 'Екі сардар да қосылды! Бастау үшін ДАЙЫН басыңыз.',
                            ar: 'اتصل كلا القائدين! اضغط جاهز للبدء.',
                          })
                        : L(language, {
                            uz: 'Ikkinchi sarkarda kirishi kutilmoqda...',
                            en: 'Waiting for second commander...',
                            ru: 'Ожидание второго полководца...',
                            tr: 'İkinci komutan bekleniyor...',
                            kk: 'Екінші сардар күтілуде...',
                            ar: 'بانتظار القائد الثاني...',
                          })}
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(roomState.roomId)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    {L(language, {
                      uz: 'Xonani nusxalash',
                      en: 'Copy Room',
                      ru: 'Копировать комнату',
                      tr: 'Odayı Kopyala',
                      kk: 'Бөлмені көшіру',
                      ar: 'نسخ الغرفة',
                    })}
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      onLeaveRoom();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{L(language, { uz: 'Chiqish', en: 'Leave', ru: 'Выйти', tr: 'Çık', kk: 'Шығу', ar: 'مغادرة' })}</span>
                  </button>
                </div>
              </div>

              {/* Countdown Big Banner */}
              {roomState.status === 'countdown' && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/25 via-emerald-500/25 to-amber-500/25 border border-amber-400 text-center">
                  <div className="text-3xl font-black font-['Cinzel'] text-amber-300 inline-flex items-center gap-3 tabular-nums">
                    <Swords className="w-7 h-7" />
                    <span>{roomState.countdown}</span>
                    <Swords className="w-7 h-7" />
                  </div>
                  <div className="text-xs font-bold text-white uppercase tracking-widest mt-1">
                    {t.mpFound}
                  </div>
                </div>
              )}

              {/* Symmetrical 2-Column Battle Lobby Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CommanderCard
                  player={roomState.host}
                  isSelf={roomState.host.playerCode === profile.playerCode}
                  sideLabel={L(language, {
                    uz: '1-Sarkarda (Mezbon)',
                    en: 'Player 1 (Host)',
                    ru: 'Игрок 1 (Хост)',
                    tr: '1. Komutan (Kurucu)',
                    kk: '1-Сардар (Иесі)',
                    ar: 'اللاعب 1 (المضيف)',
                  })}
                  language={language}
                />
                <CommanderCard
                  player={roomState.guest}
                  isSelf={roomState.guest?.playerCode === profile.playerCode}
                  sideLabel={L(language, {
                    uz: '2-Sarkarda (Raqib)',
                    en: 'Player 2 (Challenger)',
                    ru: 'Игрок 2 (Соперник)',
                    tr: '2. Komutan (Rakip)',
                    kk: '2-Сардар (Қарсылас)',
                    ar: 'اللاعب 2 (المتحدي)',
                  })}
                  language={language}
                />
              </div>

              {/* Dual Ready Lock CTA */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="text-xs text-slate-300">
                  {t.mpRewardText}{' '}
                  <span className="font-bold text-purple-300">{t.mpFriendlyNote}</span>
                </div>

                <button
                  disabled={!roomState.guest || roomState.status === 'countdown'}
                  onClick={() => {
                    sound.playClick();
                    onToggleReady(!myReady);
                  }}
                  className={`w-full sm:w-auto px-8 py-3 rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    !roomState.guest
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : myReady
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.45)]'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 shadow-lg'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {myReady
                      ? L(language, {
                          uz: 'TAYYOR ✓ (Bekor qilish)',
                          en: 'READY ✓ (Click to Cancel)',
                          ru: 'ГОТОВ ✓ (Отмена)',
                          tr: 'HAZIR ✓ (İptal et)',
                          kk: 'ДАЙЫН ✓ (Болдырмау)',
                          ar: 'جاهز ✓ (إلغاء)',
                        })
                      : t.mpEnterBattle}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Self Loadout Preview + Quick Room / Queue Buttons */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CommanderCard
                  player={selfPreview}
                  isSelf={true}
                  sideLabel={L(language, {
                    uz: 'Sizning Jang Kartangiz',
                    en: 'Your Battle Card',
                    ru: 'Ваша боевая карта',
                    tr: 'Savaş Kartınız',
                    kk: 'Сіздің шайқас картаңыз',
                    ar: 'بطاقة معركتك',
                  })}
                  language={language}
                />

                <div className="p-5 rounded-2xl bg-slate-950/85 border border-slate-800 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="font-bold text-base font-['Cinzel'] text-white">
                      {L(language, {
                        uz: 'Jonli 1v1 Duel Boshlash',
                        en: 'Start Live 1v1 Duel',
                        ru: 'Начать дуэль 1v1',
                        tr: 'Canlı 1v1 Düello Başlat',
                        kk: 'Тікелей 1v1 дуэль бастау',
                        ar: 'ابدأ مبارزة 1 ضد 1',
                      })}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {L(language, {
                        uz: "Do'stingiz bilan urushish uchun Xona ID yarating, yuqoridan uning ID kodini kiriting yoki Tezkor Qidiruvni bosing.",
                        en: 'Create a room ID for a friend, enter their Player ID above, or click Quick Match to pair automatically.',
                        ru: 'Создайте ID комнаты для друга, введите его ID выше или нажмите Быстрый поиск.',
                        tr: 'Arkadaşınız için Oda ID oluşturun, yukarıdan ID girin veya Hızlı Eşleşme başlatın.',
                        kk: 'Досыңыз үшін Бөлме ID жасаңыз, жоғарыдан ID енгізіңіз немесе Жылдам іздеуді басыңыз.',
                        ar: 'أنشئ معرف غرفة لصديقك أو أدخل معرفه أعلاه أو اضغط بحث سريع.',
                      })}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      onClick={() => {
                        sound.playClick();
                        onCreateRoom();
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>
                        {L(language, {
                          uz: 'Duel Xona ID Yaratish',
                          en: 'Create Duel Room ID',
                          ru: 'Создать ID комнаты дуэли',
                          tr: 'Düello Odası ID Oluştur',
                          kk: 'Дуэль бөлмесі ID жасау',
                          ar: 'إنشاء معرف غرفة مبارزة',
                        })}
                      </span>
                    </button>

                    {queueWaiting ? (
                      <button
                        onClick={() => {
                          sound.playClick();
                          onLeaveQueue();
                        }}
                        className="w-full py-3 px-4 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Shield className="w-4 h-4" />
                        <span>{t.mpSearching} ({t.cancel})</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          sound.playClick();
                          onJoinQueue();
                        }}
                        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Search className="w-4 h-4" />
                        <span>{t.mpSearchBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Online Players List */}
              <div className="p-4 rounded-2xl bg-slate-950/85 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    {t.mpOnlineCount} ({otherOnline.length})
                  </span>
                </div>

                {otherOnline.length === 0 ? (
                  <p className="text-xs text-slate-400 py-1.5 leading-relaxed">
                    {L(language, {
                      uz: "Haqiqiy tarmoqda hozircha boshqa jonli sarkarda yo'q. Yangi brauzer oynasini oching yoki ID kodingizni do'stingizga yuboring. (Yakka AI janglari uchun Bosh menyudan 1v1 Jangni tanlang.)",
                      en: 'No other live players connected right now. Open another browser tab or share your Player ID with a friend. (Use 1v1 Battle from the main menu for AI skirmishes.)',
                      ru: 'Сейчас нет других игроков в сети. Откройте второе окно браузера или отправьте свой ID другу. (Для боёв с ИИ выберите Бой 1v1 в главном меню.)',
                      tr: 'Şu anda başka çevrimiçi oyuncu yok. Yeni bir sekme açın veya Oyuncu ID’nizi arkadaşınızla paylaşın.',
                      kk: 'Қазір желіде басқа тікелей ойыншы жоқ. Досыңызға ID жіберіңіз немесе негізгі мәзірден 1v1 шайқас таңдаңыз.',
                      ar: 'لا يوجد لاعبون متصلون حالياً. شارك معرفك مع صديق أو اختر معركة 1 ضد 1 ضد الذكاء الاصطناعي.',
                    })}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {otherOnline.map((p) => (
                      <div
                        key={p.playerCode}
                        className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {p.name}{' '}
                            <span className="font-mono text-[10px] text-purple-300">
                              [{p.playerCode}]
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {p.commanderName} · {p.swordName}
                          </div>
                        </div>
                        <button
                          disabled={p.inDuel}
                          onClick={() => {
                            sound.playClick();
                            onJoinOrChallengeId(p.playerCode);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 text-white disabled:text-slate-500 text-[11px] font-bold cursor-pointer shrink-0 inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <Swords className="w-3 h-3" />
                          <span>
                            {p.inDuel
                              ? L(language, { uz: 'Jangda', en: 'In Duel', ru: 'В бою', tr: 'Savaşta', kk: 'Шайқаста', ar: 'في قتال' })
                              : L(language, { uz: 'Duel', en: 'Duel', ru: 'Дуэль', tr: 'Düello', kk: 'Дуэль', ar: 'مبارزة' })}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
