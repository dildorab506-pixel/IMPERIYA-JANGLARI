import React, { useState, useRef, useEffect } from 'react';
import {
  ChatChannel,
  ChatMessage,
  OnlinePlayerSummary,
  UserProfile,
} from '../types/game';
import { Language, L } from '../utils/i18n';
import { sound } from '../utils/audio';
import {
  X,
  Send,
  MessageSquare,
  Swords,
  Reply,
  Users,
  Hash,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';

interface ChatDrawerProps {
  messages: ChatMessage[];
  profile: UserProfile;
  language: Language;
  wsConnected: boolean;
  onlinePlayers: OnlinePlayerSummary[];
  typingNames: string[];
  onSendMessage: (
    text: string,
    channel: ChatChannel,
    replyTo?: ChatMessage['replyTo'],
    duelRoomId?: string
  ) => void;
  onReact: (messageId: string, emoji: string) => void;
  onTyping: (isTyping: boolean) => void;
  onChallengeById: (playerCode: string) => void;
  onJoinDuelFromChat: (roomId: string) => void;
  onClose: () => void;
}

const REACTION_EMOJIS = ['⚔️', '🔥', '👑', '🤝'];

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  messages,
  profile,
  language,
  wsConnected,
  onlinePlayers,
  typingNames,
  onSendMessage,
  onReact,
  onTyping,
  onChallengeById,
  onJoinDuelFromChat,
  onClose,
}) => {
  const [channel, setChannel] = useState<ChatChannel>('global');
  const [inputText, setInputText] = useState('');
  const [replyTarget, setReplyTarget] = useState<ChatMessage['replyTo'] | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const channelMessages = messages.filter((m) => (m.channel || 'global') === channel);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, channel]);

  const handleInputChange = (val: string) => {
    setInputText(val);
    onTyping(Boolean(val.trim()));
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      onTyping(false);
    }, 1500);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputText.trim();
    if (!cleaned) return;
    sound.playClick();
    onSendMessage(cleaned, channel, replyTarget || undefined);
    setInputText('');
    setReplyTarget(null);
    onTyping(false);
  };

  const handleShareMyId = () => {
    sound.playClick();
    const msg = L(language, {
      uz: `1v1 Arena jangiga chorlayman! Mening ID kodim: ${profile.playerCode}`,
      en: `Challenge me in 1v1 Arena! Player ID: ${profile.playerCode}`,
      ru: `Вызываю в 1v1 Арену! Мой ID: ${profile.playerCode}`,
      tr: `1v1 Arenada meydan okuyorum! Oyuncu ID: ${profile.playerCode}`,
      kk: `1v1 Аренада шайқасқа шақырамын! Менің ID: ${profile.playerCode}`,
      ar: `أتحدّاك في ساحة 1 ضد 1! معرفي: ${profile.playerCode}`,
    });
    onSendMessage(msg, channel);
  };

  const tabs: { id: ChatChannel; label: string }[] = [
    { id: 'global', label: L(language, { uz: 'Global', en: 'Global', ru: 'Общий', tr: 'Genel', kk: 'Жалпы', ar: 'عام' }) },
    { id: 'alliance', label: L(language, { uz: 'Ittifoq', en: 'Alliance', ru: 'Альянс', tr: 'İttifak', kk: 'Одақ', ar: 'تحالف' }) },
    { id: 'duels', label: L(language, { uz: 'Duellar', en: 'Duels', ru: 'Дуэли', tr: 'Düellolar', kk: 'Дуэльдер', ar: 'المبارزات' }) },
  ];

  const rivalsOnline = onlinePlayers.filter((p) => p.playerCode !== profile.playerCode);

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/65 animate-in fade-in select-none">
      <div className="w-full max-w-md h-full bg-slate-900 border-l border-slate-700/80 shadow-2xl flex flex-col text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/90">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/15 border border-blue-500/40 rounded-xl text-blue-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-['Cinzel'] text-white">
                {L(language, {
                  uz: 'Imperiya Global Chati',
                  en: 'Imperial Command Chat',
                  ru: 'Чат командования',
                  tr: 'İmparatorluk Sohbeti',
                  kk: 'Империя ортақ чаты',
                  ar: 'دردشة القيادة',
                })}
              </h2>
              <div className="flex items-center gap-2 text-[11px] font-mono">
                <span className={wsConnected ? 'text-emerald-400 flex items-center gap-1' : 'text-rose-400 flex items-center gap-1'}>
                  {wsConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {wsConnected
                    ? `${onlinePlayers.length} ${L(language, { uz: 'Onlayn', en: 'Online', ru: 'Онлайн', tr: 'Çevrimiçi', kk: 'Онлайн', ar: 'متصل' })}`
                    : L(language, { uz: 'Ulanmoqda...', en: 'Connecting...', ru: 'Подключение...', tr: 'Bağlanıyor...', kk: 'Қосылуда...', ar: 'جارٍ الاتصال...' })}
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-purple-300 font-bold">{profile.playerCode}</span>
              </div>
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

        {/* Channel Tabs */}
        <div className="px-4 py-2 bg-slate-950/70 border-b border-slate-800 grid grid-cols-3 gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                sound.playClick();
                setChannel(tab.id);
              }}
              className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                channel === tab.id
                  ? 'bg-blue-500 text-slate-950'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Hash className="w-3 h-3" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Online Commanders Strip with 1-Click Duel Challenge */}
        {rivalsOnline.length > 0 && (
          <div className="px-4 py-2.5 bg-slate-950/50 border-b border-slate-800">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              <Users className="w-3 h-3 text-emerald-400" />
              <span>
                {L(language, {
                  uz: 'Onlayn Sarkardalar',
                  en: 'Online Commanders',
                  ru: 'Полководцы онлайн',
                  tr: 'Çevrimiçi Komutanlar',
                  kk: 'Онлайн сардарлар',
                  ar: 'القادة المتصلون',
                })}
              </span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {rivalsOnline.map((p) => (
                <div
                  key={p.playerCode}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2 shrink-0"
                >
                  <span className="text-sm">{p.armyBanner}</span>
                  <div className="text-[11px] leading-tight">
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="font-mono text-[9px] text-purple-300">{p.playerCode}</div>
                  </div>
                  <button
                    onClick={() => {
                      sound.playClick();
                      onChallengeById(p.playerCode);
                    }}
                    className="px-2 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold cursor-pointer"
                  >
                    ⚔️
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {channelMessages.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              {L(language, {
                uz: "Bu bo'limda hali xabar yo'q. Birinchi bo'lib yozing!",
                en: 'No messages in this channel yet. Start the conversation!',
                ru: 'В этом канале пока нет сообщений. Начните общение!',
                tr: 'Bu kanalda henüz mesaj yok. Sohbeti başlatın!',
                kk: 'Бұл арнада хабар жоқ. Алғашқы болып жазыңыз!',
                ar: 'لا توجد رسائل في هذه القناة بعد. ابدأ المحادثة!',
              })}
            </div>
          ) : (
            channelMessages.map((msg) => {
              const isSelf = msg.playerCode === profile.playerCode;
              const isSys = msg.isSystem;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                >
                  {!isSys && (
                    <div className="flex flex-wrap items-center gap-1.5 mb-1 text-[10px]">
                      <span>{msg.flag || '🛡️'}</span>
                      <span
                        className={`font-bold ${
                          isSelf ? 'text-cyan-300' : 'text-amber-300'
                        }`}
                      >
                        {msg.sender}
                      </span>
                      {msg.playerCode && (
                        <span className="font-mono text-purple-300">[{msg.playerCode}]</span>
                      )}
                      {msg.commanderName && (
                        <span className="text-slate-500 hidden sm:inline">
                          · {msg.commanderName}
                        </span>
                      )}
                      <span className="text-slate-500">{msg.time}</span>
                    </div>
                  )}

                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                      isSys
                        ? 'w-full text-center bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs font-medium'
                        : isSelf
                        ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-tr-sm'
                        : 'bg-slate-800/90 text-slate-100 rounded-tl-sm border border-slate-700/70'
                    }`}
                  >
                    {msg.replyTo && (
                      <div className="mb-1.5 px-2 py-1 rounded bg-black/25 border-l-2 border-amber-400 text-[11px] text-slate-300 truncate">
                        <span className="font-bold text-amber-300">{msg.replyTo.sender}: </span>
                        {msg.replyTo.text}
                      </div>
                    )}

                    <p className="leading-snug break-words">{msg.text}</p>

                    {msg.duelRoomId && (
                      <button
                        onClick={() => {
                          sound.playClick();
                          onJoinDuelFromChat(msg.duelRoomId!);
                        }}
                        className="mt-2 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Swords className="w-3.5 h-3.5" />
                        <span>
                          {L(language, {
                            uz: 'Duelga Kirish',
                            en: 'Join Duel',
                            ru: 'Войти в дуэль',
                            tr: 'Düelloya Katıl',
                            kk: 'Дуэльге кіру',
                            ar: 'انضم للمبارزة',
                          })}{' '}
                          ({msg.duelRoomId})
                        </span>
                      </button>
                    )}

                    {/* Reactions & Quick Actions */}
                    {!isSys && (
                      <div className="flex flex-wrap items-center gap-1 mt-2 pt-1.5 border-t border-white/10">
                        {REACTION_EMOJIS.map((emoji) => {
                          const count = msg.reactions?.[emoji]?.length || 0;
                          const reacted = msg.reactions?.[emoji]?.includes(profile.playerCode);
                          return (
                            <button
                              key={emoji}
                              onClick={() => {
                                sound.playClick();
                                onReact(msg.id, emoji);
                              }}
                              className={`px-1.5 py-0.5 rounded-md text-[10px] transition-colors cursor-pointer ${
                                reacted
                                  ? 'bg-amber-400/25 border border-amber-400 text-amber-200'
                                  : 'bg-black/20 hover:bg-black/40 text-slate-300'
                              }`}
                            >
                              {emoji} {count > 0 ? count : ''}
                            </button>
                          );
                        })}

                        <button
                          onClick={() => {
                            sound.playClick();
                            setReplyTarget({ id: msg.id, sender: msg.sender, text: msg.text });
                          }}
                          title={L(language, { uz: 'Javob berish', en: 'Reply', ru: 'Ответить', tr: 'Yanıtla', kk: 'Жауап беру', ar: 'رد' })}
                          className="ml-auto px-1.5 py-0.5 rounded-md bg-black/20 hover:bg-black/40 text-slate-300 text-[10px] flex items-center gap-0.5 cursor-pointer"
                        >
                          <Reply className="w-3 h-3" />
                        </button>

                        {!isSelf && msg.playerCode && (
                          <button
                            onClick={() => {
                              sound.playClick();
                              onChallengeById(msg.playerCode!);
                            }}
                            title={L(language, { uz: '1v1 Duel', en: 'Duel 1v1', ru: 'Дуэль 1v1', tr: '1v1 Düello', kk: '1v1 Дуэль', ar: 'مبارزة 1 ضد 1' })}
                            className="px-1.5 py-0.5 rounded-md bg-purple-500/30 hover:bg-purple-500/50 text-purple-200 text-[10px] font-bold cursor-pointer"
                          >
                            ⚔️
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Typing Indicator */}
        {typingNames.length > 0 && (
          <div className="px-4 py-1 bg-slate-950/60 text-[11px] text-cyan-300 font-medium">
            {typingNames.join(', ')}{' '}
            {L(language, {
              uz: 'yozmoqda...',
              en: 'is typing...',
              ru: 'печатает...',
              tr: 'yazıyor...',
              kk: 'жазып жатыр...',
              ar: 'يكتب...',
            })}
          </div>
        )}

        {/* Quick Share ID + Reply Preview + Input */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/90 space-y-2">
          {replyTarget && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/40 text-xs">
              <div className="truncate text-slate-300">
                <span className="font-bold text-amber-300">{replyTarget.sender}: </span>
                {replyTarget.text}
              </div>
              <button
                onClick={() => setReplyTarget(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleShareMyId}
              className="px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/40 text-purple-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>
                {L(language, {
                  uz: `ID'imni Ulashish (${profile.playerCode})`,
                  en: `Share ID (${profile.playerCode})`,
                  ru: `Поделиться ID (${profile.playerCode})`,
                  tr: `ID Paylaş (${profile.playerCode})`,
                  kk: `ID бөлісу (${profile.playerCode})`,
                  ar: `مشاركة المعرف (${profile.playerCode})`,
                })}
              </span>
            </button>
          </div>

          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={L(language, {
                uz: 'Sarkardalarga xabar yozing...',
                en: 'Write a command message...',
                ru: 'Напишите сообщение...',
                tr: 'Komutanlara mesaj yaz...',
                kk: 'Сардарларға хабар жазыңыз...',
                ar: 'اكتب رسالة للقادة...',
              })}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold transition-colors cursor-pointer flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
