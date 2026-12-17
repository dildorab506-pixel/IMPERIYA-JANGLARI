import React, { useRef, useState } from 'react';
import {
  UserProfile,
  INITIAL_SWORDS,
  INITIAL_ARMORS,
  INITIAL_COMMANDERS,
  MAX_PROFILE_NAME_LENGTH,
} from '../types/game';
import {
  Language,
  L,
  getT,
  getLocalizedSwordName,
  getLocalizedArmorName,
} from '../utils/i18n';
import { signInWithGoogleAccount, signOutGoogleAccount } from '../utils/firebaseAuth';
import { sound } from '../utils/audio';
import { ProfileAvatar } from './ProfileAvatar';
import {
  X,
  User,
  Check,
  ShieldCheck,
  LogIn,
  LogOut,
  Edit3,
  Flag,
  Copy,
  Lock,
  AlertTriangle,
  KeyRound,
  UserPlus,
  Camera,
  RotateCcw,
} from 'lucide-react';

interface AccountModalProps {
  profile: UserProfile;
  authToken: string | null;
  language: Language;
  onSetAuthToken: (token: string | null) => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onClose: () => void;
}

const ARMY_BANNERS = ['🦅', '🐺', '🦁', '🐉', '⚔️', '🛡️', '🔥', '🐎'];

export const AccountModal: React.FC<AccountModalProps> = ({
  profile,
  authToken,
  language,
  onSetAuthToken,
  onUpdateProfile,
  onClose,
}) => {
  const t = getT(language);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name.slice(0, MAX_PROFILE_NAME_LENGTH));
  const [isEditingArmy, setIsEditingArmy] = useState(false);
  const [armyInput, setArmyInput] = useState(profile.armyName);
  const [copiedId, setCopiedId] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  // Email/Password Auth State
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [regArmyInput, setRegArmyInput] = useState(profile.armyName);
  const [authLoading, setAuthLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [lockMinutes, setLockMinutes] = useState<number | null>(null);

  const equippedSword = INITIAL_SWORDS.find((s) => s.id === profile.equippedSwordId) || INITIAL_SWORDS[0];
  const equippedArmor = INITIAL_ARMORS.find((a) => a.id === profile.equippedArmorId) || INITIAL_ARMORS[0];
  const equippedCommander = INITIAL_COMMANDERS.find((c) => c.id === profile.equippedCommanderId) || INITIAL_COMMANDERS[0];

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError(null);

    if (!file.type.startsWith('image/')) {
      setAvatarError(
        L(language, {
          uz: 'Iltimos, faqat rasm faylini tanlang.',
          en: 'Please choose an image file.',
          ru: 'Пожалуйста, выберите файл изображения.',
          tr: 'Lütfen yalnızca resim dosyası seçin.',
          kk: 'Тек сурет файлын таңдаңыз.',
          ar: 'يرجى اختيار ملف صورة فقط.',
        })
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        const size = 192;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Center-crop square cover fit
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        sound.playClick();
        onUpdateProfile({ ...profile, avatar: dataUrl });
      };
      img.onerror = () => {
        setAvatarError(
          L(language, {
            uz: "Rasmni o'qib bo'lmadi.",
            en: 'Could not read image.',
            ru: 'Не удалось прочитать изображение.',
            tr: 'Resim okunamadı.',
            kk: 'Суретті оқу мүмкін болмады.',
            ar: 'تعذر قراءة الصورة.',
          })
        );
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveName = () => {
    sound.playClick();
    const cleaned = nameInput.trim().slice(0, MAX_PROFILE_NAME_LENGTH);
    if (cleaned) {
      setNameInput(cleaned);
      onUpdateProfile({ ...profile, name: cleaned });
    }
    setIsEditingName(false);
  };

  const handleSaveArmy = () => {
    sound.playClick();
    if (armyInput.trim()) {
      onUpdateProfile({ ...profile, armyName: armyInput.trim().slice(0, 20) });
    }
    setIsEditingArmy(false);
  };

  const handleCopyId = () => {
    sound.playClick();
    navigator.clipboard?.writeText(profile.playerCode).catch(() => {});
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthLoading(true);
    try {
      const resp = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.trim(), password: passwordInput }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        if (resp.status === 429 || data.error === 'RATE_LIMITED') {
          setAttemptsLeft(0);
          setLockMinutes(data.retryAfterMinutes || 60);
          setAuthError(
            L(language, {
              uz: `3 marta xato parol kiritildi! Soatiga limit tugadi (${data.retryAfterMinutes || 60} daqiqa kuting).`,
              en: `Too many wrong passwords! Locked for ${data.retryAfterMinutes || 60} min.`,
              ru: `Слишком много неверных попыток! Блокировка на ${data.retryAfterMinutes || 60} мин.`,
              tr: `Çok fazla hatalı şifre! ${data.retryAfterMinutes || 60} dk kilitlendi.`,
              kk: `Қате құпия сөз шегі асты! ${data.retryAfterMinutes || 60} мин бұғатталды.`,
              ar: `كلمات مرور خاطئة كثيرة! تم القفل لمدة ${data.retryAfterMinutes || 60} دقيقة.`,
            })
          );
        } else if (resp.status === 401) {
          setAttemptsLeft(typeof data.attemptsLeft === 'number' ? data.attemptsLeft : null);
          setLockMinutes(null);
          setAuthError(
            L(language, {
              uz: `Parol yoki email xato! Qolgan urinishlar: ${data.attemptsLeft ?? 0}/3 (soatiga 3 ta)`,
              en: `Wrong email or password! Remaining tries this hour: ${data.attemptsLeft ?? 0}/3`,
              ru: `Неверная почта или пароль! Осталось попыток: ${data.attemptsLeft ?? 0}/3`,
              tr: `Hatalı e-posta veya şifre! Kalan deneme: ${data.attemptsLeft ?? 0}/3`,
              kk: `Email немесе құпия сөз қате! Қалған мүмкіндік: ${data.attemptsLeft ?? 0}/3`,
              ar: `بريد أو كلمة مرور خاطئة! المحاولات المتبقية: ${data.attemptsLeft ?? 0}/3`,
            })
          );
        } else {
          setAuthError(
            data.message ||
              L(language, {
                uz: 'Kirishda xatolik.',
                en: 'Sign in failed.',
                ru: 'Ошибка входа.',
                tr: 'Giriş başarısız.',
                kk: 'Кіру қатесі.',
                ar: 'فشل تسجيل الدخول.',
              })
          );
        }
        return;
      }

      setAttemptsLeft(null);
      setLockMinutes(null);
      setEmailInput('');
      setPasswordInput('');
      onSetAuthToken(data.token);
      onUpdateProfile({
        ...profile,
        email: '',
        playerCode: data.user.playerCode || profile.playerCode,
        isGoogleLinked: Boolean(data.user.isGoogleLinked),
        isSignedIn: true,
      });
      setAuthSuccess(
        L(language, {
          uz: 'Hisobga muvaffaqiyatli kirildi!',
          en: 'Signed in successfully!',
          ru: 'Вход выполнен успешно!',
          tr: 'Başarıyla giriş yapıldı!',
          kk: 'Есептік жазбаға сәтті кірдіңіз!',
          ar: 'تم تسجيل الدخول بنجاح!',
        })
      );
      sound.playVictory();
    } catch {
      setAuthError(
        L(language, {
          uz: 'Server bilan aloqa uzildi',
          en: 'Network error',
          ru: 'Ошибка сети',
          tr: 'Ağ hatası',
          kk: 'Желі қатесі',
          ar: 'خطأ في الشبكة',
        })
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthLoading(true);
    try {
      const resp = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
          name: profile.name.slice(0, MAX_PROFILE_NAME_LENGTH),
          armyName: regArmyInput.trim().slice(0, 20),
          playerCode: profile.playerCode,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAuthError(
          data.error === 'EMAIL_EXISTS'
            ? L(language, {
                uz: "Bu email allaqachon ro'yxatdan o'tgan. Kirish bo'limidan foydalaning.",
                en: 'This email is already registered. Please sign in.',
                ru: 'Эта почта уже зарегистрирована. Войдите в аккаунт.',
                tr: 'Bu e-posta zaten kayıtlı. Lütfen giriş yapın.',
                kk: 'Бұл email тіркелген. Кіру бөлімін пайдаланыңыз.',
                ar: 'هذا البريد مسجل بالفعل. يرجى تسجيل الدخول.',
              })
            : data.error === 'WEAK_PASSWORD'
            ? L(language, {
                uz: "Parol kamida 6 ta belgidan iborat bo'lishi kerak.",
                en: 'Password must be at least 6 characters.',
                ru: 'Пароль должен содержать не менее 6 символов.',
                tr: 'Şifre en az 6 karakter olmalıdır.',
                kk: 'Құпия сөз кемінде 6 таңбадан тұруы керек.',
                ar: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
              })
            : data.message || 'Error'
        );
        return;
      }

      setEmailInput('');
      setPasswordInput('');
      setAttemptsLeft(null);
      setLockMinutes(null);
      onSetAuthToken(data.token);
      onUpdateProfile({
        ...profile,
        email: '',
        armyName: data.user.armyName || profile.armyName,
        playerCode: data.user.playerCode || profile.playerCode,
        isSignedIn: true,
      });
      setAuthSuccess(
        L(language, {
          uz: 'Yangi hisob yaratildi va kirildi!',
          en: 'Account created & signed in!',
          ru: 'Аккаунт создан и выполнен вход!',
          tr: 'Hesap oluşturuldu ve giriş yapıldı!',
          kk: 'Жаңа есептік жазба ашылды!',
          ar: 'تم إنشاء الحساب وتسجيل الدخول!',
        })
      );
      sound.playVictory();
    } catch {
      setAuthError(
        L(language, {
          uz: 'Server bilan aloqa uzildi',
          en: 'Network error',
          ru: 'Ошибка сети',
          tr: 'Ağ hatası',
          kk: 'Желі қатесі',
          ar: 'خطأ في الشبكة',
        })
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    sound.playClick();
    setAuthError(null);
    setAuthSuccess(null);
    setGoogleLoading(true);
    try {
      const googleRes = await signInWithGoogleAccount();
      const resp = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idToken: googleRes.idToken,
          playerCode: profile.playerCode,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAuthError(
          L(language, {
            uz: 'Google orqali tasdiqlashda xatolik yuz berdi.',
            en: 'Google verification failed.',
            ru: 'Ошибка проверки Google.',
            tr: 'Google doğrulaması başarısız oldu.',
            kk: 'Google растау қатесі.',
            ar: 'فشل التحقق عبر جوجل.',
          })
        );
        return;
      }

      onSetAuthToken(data.token);
      onUpdateProfile({
        ...profile,
        email: '',
        playerCode: data.user.playerCode || profile.playerCode,
        isGoogleLinked: true,
        isSignedIn: true,
      });
      setAuthSuccess(
        L(language, {
          uz: 'Google hisob muvaffaqiyatli ulandi!',
          en: 'Connected via Google Account!',
          ru: 'Аккаунт Google успешно привязан!',
          tr: 'Google Hesabı bağlandı!',
          kk: 'Google есептік жазбасы сәтті қосылды!',
          ar: 'تم الربط بحساب جوجل بنجاح!',
        })
      );
      sound.playVictory();
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(
          L(language, {
            uz: 'Google oynasi yopildi.',
            en: 'Google popup closed.',
            ru: 'Окно Google закрыто.',
            tr: 'Google penceresi kapatıldı.',
            kk: 'Google терезесі жабылды.',
            ar: 'تم إغلاق نافذة جوجل.',
          })
        );
      } else {
        setAuthError(
          L(language, {
            uz: 'Google oynasi bloklandi yoki bekor qilindi. Brauzerda popup ruxsatini yoqing yoki Email/Parol bilan kiring.',
            en: 'Google Sign-In unavailable in preview popup. Try Email Login or check popup blocker.',
            ru: 'Вход через Google заблокирован. Разрешите всплывающие окна или используйте Email.',
            tr: 'Google girişi engellendi. Açılır pencerelere izin verin veya E-posta kullanın.',
            kk: 'Google терезесі бұғатталды. Қалқымалы терезеге рұқсат беріңіз немесе Email қолданыңыз.',
            ar: 'تم حظر نافذة جوجل. اسمح بالنوافذ المنبثقة أو استخدم البريد الإلكتروني.',
          })
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSignOut = async () => {
    sound.playClick();
    if (authToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    await signOutGoogleAccount();
    onSetAuthToken(null);
    onUpdateProfile({
      ...profile,
      email: '',
      isGoogleLinked: false,
      isSignedIn: false,
    });
    setAuthSuccess(null);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Cinzel'] text-white">{t.accTitle}</h2>
              <p className="text-xs text-slate-400">{t.accSub}</p>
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

        <div className="p-5 sm:p-6 space-y-4 max-h-[84vh] overflow-y-auto">
          {/* Player Nickname, Custom Profile Photo & Player ID Badge */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    avatarInputRef.current?.click();
                  }}
                  className="group relative block rounded-2xl border-2 border-slate-600 hover:border-cyan-400 transition-colors cursor-pointer overflow-hidden shadow-lg"
                  title={L(language, {
                    uz: 'Istalgan rasmni yuklash',
                    en: 'Upload any photo',
                    ru: 'Загрузить любое фото',
                    tr: 'Herhangi bir fotoğraf yükle',
                    kk: 'Кез келген сурет жүктеу',
                    ar: 'رفع أي صورة',
                  })}
                >
                  <ProfileAvatar
                    avatar={profile.avatar}
                    name={profile.name}
                    className="w-16 h-16 rounded-2xl"
                    iconClassName="w-8 h-8 text-slate-300"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                </button>
                <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] font-mono">
                  {profile.level}
                </span>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                    {L(language, {
                      uz: 'Oʻyinchi Nikneymi',
                      en: 'Player Nickname',
                      ru: 'Никнейм игрока',
                      tr: 'Oyuncu Takma Adı',
                      kk: 'Ойыншы лақап аты',
                      ar: 'اسم اللاعب',
                    })}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">
                    {isEditingName
                      ? `${nameInput.length}/${MAX_PROFILE_NAME_LENGTH}`
                      : `max ${MAX_PROFILE_NAME_LENGTH}`}
                  </span>
                </div>

                {isEditingName ? (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      maxLength={MAX_PROFILE_NAME_LENGTH}
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value.slice(0, MAX_PROFILE_NAME_LENGTH))}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                      className="w-full px-2.5 py-1 text-sm bg-slate-800 border border-cyan-400 rounded-lg text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveName}
                      className="p-1.5 bg-cyan-500 text-slate-950 rounded-lg hover:bg-cyan-400 cursor-pointer shrink-0"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 mt-0.5">
                    <h3 className="font-bold text-base text-white truncate">{profile.name}</h3>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setNameInput(profile.name.slice(0, MAX_PROFILE_NAME_LENGTH));
                        setIsEditingName(true);
                      }}
                      className="text-slate-400 hover:text-cyan-400 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Copyable Player ID */}
                <div className="mt-2 flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-purple-500/35">
                  <span className="text-[11px] font-mono text-purple-200 font-bold">
                    ID: {profile.playerCode}
                  </span>
                  <button
                    onClick={handleCopyId}
                    className="text-[10px] font-bold text-purple-300 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>
                      {copiedId
                        ? L(language, { uz: 'Nusxalandi', en: 'Copied', ru: 'Скопировано', tr: 'Kopyalandı', kk: 'Көшірілді', ar: 'تم النسخ' })
                        : 'Copy'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Profile Image Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  avatarInputRef.current?.click();
                }}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>
                  {L(language, {
                    uz: 'Istalgan Rasm Yuklash',
                    en: 'Upload Any Profile Photo',
                    ru: 'Загрузить фото профиля',
                    tr: 'Profil Fotoğrafı Yükle',
                    kk: 'Профиль суретін жүктеу',
                    ar: 'رفع صورة الملف الشخصي',
                  })}
                </span>
              </button>
              {profile.avatar && profile.avatar !== 'default' && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onUpdateProfile({ ...profile, avatar: 'default' });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>
                    {L(language, {
                      uz: 'Oddiy Rasm',
                      en: 'Default Avatar',
                      ru: 'Обычный аватар',
                      tr: 'Varsayılan Avatar',
                      kk: 'Қалыпты аватар',
                      ar: 'الصورة الافتراضية',
                    })}
                  </span>
                </button>
              )}
            </div>
            {avatarError && (
              <div className="text-[11px] text-rose-300 font-semibold">{avatarError}</div>
            )}
          </div>

          {/* Real Authentication Card: Google OAuth + Email/Password (3 attempts/hr limit) */}
          <div className="p-4 rounded-xl bg-slate-950/85 border border-cyan-500/35 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  {L(language, {
                    uz: 'Hisobga Kirish & Xavfsizlik',
                    en: 'Account Sign In & Security',
                    ru: 'Вход и безопасность',
                    tr: 'Hesap Girişi ve Güvenlik',
                    kk: 'Кіру және қауіпсіздік',
                    ar: 'تسجيل الدخول والأمان',
                  })}
                </span>
              </div>
              {(profile.isSignedIn || profile.isGoogleLinked) && (
                <button
                  onClick={handleSignOut}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  <span>{L(language, { uz: 'Chiqish', en: 'Sign Out', ru: 'Выйти', tr: 'Çıkış', kk: 'Шығу', ar: 'خروج' })}</span>
                </button>
              )}
            </div>

            {profile.isSignedIn || profile.isGoogleLinked ? (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-emerald-200 truncate">
                      {L(language, {
                        uz: 'Hisob Ulangan (Maxfiy)',
                        en: 'Account Connected (Private)',
                        ru: 'Аккаунт подключён (приватно)',
                        tr: 'Hesap Bağlandı (Gizli)',
                        kk: 'Есептік жазба қосылды (Құпия)',
                        ar: 'تم ربط الحساب (خاص)',
                      })}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {L(language, {
                        uz: "Hisob nomi yashirin · Nikneymingiz o'zgarmaydi",
                        en: 'Your nickname & army stay yours',
                        ru: 'Ваш ник и армия остаются прежними',
                        tr: 'Takma adınız ve ordunuz korunur',
                        kk: 'Лақап атыңыз бен әскеріңіз сақталады',
                        ar: 'يبقى لقبك وجيشك محفوظين',
                      })}
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold shrink-0">
                  ACTIVE
                </span>
              </div>
            ) : (
              <>
                {/* Login / Register Tabs */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setAuthTab('login');
                      setAuthError(null);
                    }}
                    className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      authTab === 'login' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{L(language, { uz: 'Kirish', en: 'Sign In', ru: 'Вход', tr: 'Giriş Yap', kk: 'Кіру', ar: 'دخول' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setAuthTab('register');
                      setAuthError(null);
                    }}
                    className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      authTab === 'register' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{L(language, { uz: "Ro'yxatdan o'tish", en: 'Create Account', ru: 'Регистрация', tr: 'Kayıt Ol', kk: 'Тіркелу', ar: 'إنشاء حساب' })}</span>
                  </button>
                </div>

                {authError && (
                  <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <div>{authError}</div>
                      {attemptsLeft !== null && attemptsLeft > 0 && (
                        <div className="text-[11px] font-mono text-rose-300 mt-0.5">
                          {L(language, {
                            uz: `Diqqat: bloklanishgacha ${attemptsLeft} ta urinish qoldi.`,
                            en: `Warning: ${attemptsLeft} attempt(s) left before 1h lock.`,
                            ru: `Внимание: осталось ${attemptsLeft} попытки до блокировки на 1ч.`,
                            tr: `Uyarı: 1 saatlik kilit öncesi ${attemptsLeft} deneme kaldı.`,
                            kk: `Ескерту: 1 сағатқа бұғаттауға дейін ${attemptsLeft} мүмкіндік қалды.`,
                            ar: `تحذير: تبقى ${attemptsLeft} محاولة قبل القفل لساعة.`,
                          })}
                        </div>
                      )}
                      {lockMinutes !== null && (
                        <div className="text-[11px] font-mono text-amber-300 mt-0.5 flex items-center gap-1">
                          <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>
                            {L(language, {
                              uz: `${lockMinutes} daqiqaga bloklandi`,
                              en: `Blocked for ${lockMinutes}m`,
                              ru: `Заблокировано на ${lockMinutes} мин`,
                              tr: `${lockMinutes} dk engellendi`,
                              kk: `${lockMinutes} мин бұғатталды`,
                              ar: `محظور لمدة ${lockMinutes} دقيقة`,
                            })}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {authSuccess && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs">
                    {authSuccess}
                  </div>
                )}

                {authTab === 'login' ? (
                  <form onSubmit={handleEmailLogin} className="space-y-2.5">
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Email"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                    <div className="relative">
                      <input
                        type="password"
                        required
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder={L(language, { uz: 'Parol', en: 'Password', ru: 'Пароль', tr: 'Şifre', kk: 'Құпия сөз', ar: 'كلمة المرور' })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400 pr-8"
                      />
                      <Lock className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5" />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>
                        {L(language, {
                          uz: 'Xato parol kiritilganda soatiga max 3 urinish',
                          en: 'Wrong password blocked after 3 tries / hour',
                          ru: 'Максимум 3 неверные попытки в час',
                          tr: 'Saatte en fazla 3 hatalı şifre denemesi',
                          kk: 'Сағатына ең көбі 3 қате талпыныс',
                          ar: 'بحد أقصى 3 محاولات خاطئة في الساعة',
                        })}
                      </span>
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 text-slate-950 font-black text-xs uppercase cursor-pointer transition-colors"
                    >
                      {authLoading
                        ? '...'
                        : L(language, {
                            uz: 'Parol bilan Kirish',
                            en: 'Sign In with Password',
                            ru: 'Войти с паролем',
                            tr: 'Şifre ile Giriş Yap',
                            kk: 'Құпия сөзбен кіру',
                            ar: 'الدخول بكلمة المرور',
                          })}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleEmailRegister} className="space-y-2.5">
                    <input
                      type="text"
                      required
                      maxLength={20}
                      value={regArmyInput}
                      onChange={(e) => setRegArmyInput(e.target.value)}
                      placeholder={L(language, { uz: 'Armiya nomi', en: 'Army Name', ru: 'Название армии', tr: 'Ordu Adı', kk: 'Әскер атауы', ar: 'اسم الجيش' })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Email"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={L(language, {
                        uz: 'Parol (kamida 6 ta belgi)',
                        en: 'Password (min 6 chars)',
                        ru: 'Пароль (мин. 6 символов)',
                        tr: 'Şifre (en az 6 karakter)',
                        kk: 'Құпия сөз (кемі 6 таңба)',
                        ar: 'كلمة المرور (6 أحرف على الأقل)',
                      })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 text-slate-950 font-black text-xs uppercase cursor-pointer transition-colors"
                    >
                      {authLoading
                        ? '...'
                        : L(language, {
                            uz: 'Hisob Yaratish',
                            en: 'Create Account',
                            ru: 'Создать аккаунт',
                            tr: 'Hesap Oluştur',
                            kk: 'Есептік жазба ашу',
                            ar: 'إنشاء حساب',
                          })}
                    </button>
                  </form>
                )}

                {/* Real Google Sign-In Button */}
                <div className="pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={googleLoading}
                    className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 disabled:bg-slate-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2.5 shadow-md cursor-pointer transition-all"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>{googleLoading ? '...' : t.accLinkBtn}</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Separate Custom Army Name & Banner Card */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/35 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flag className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {L(language, {
                    uz: 'Sizning Alohida Armiyangiz',
                    en: 'Your Army Identity',
                    ru: 'Ваша армия',
                    tr: 'Ordu Kimliğiniz',
                    kk: 'Сіздің жеке әскеріңіз',
                    ar: 'هوية جيشك',
                  })}
                </span>
              </div>
            </div>

            {isEditingArmy ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={armyInput}
                  onChange={(e) => setArmyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveArmy()}
                  placeholder={L(language, {
                    uz: 'Armiya nomini kiriting...',
                    en: 'Enter Army Name...',
                    ru: 'Введите название армии...',
                    tr: 'Ordu adını girin...',
                    kk: 'Әскер атауын енгізіңіз...',
                    ar: 'أدخل اسم الجيش...',
                  })}
                  className="w-full px-3 py-1.5 text-sm bg-slate-800 border border-amber-400 rounded-lg text-white focus:outline-none"
                  autoFocus
                />
                <button
                  onClick={handleSaveArmy}
                  className="p-2 bg-amber-500 text-slate-950 rounded-lg hover:bg-amber-400 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between bg-slate-900/90 px-3 py-2 rounded-lg border border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{profile.armyBanner}</span>
                  <span className="font-bold text-sm text-white">{profile.armyName}</span>
                </div>
                <button
                  onClick={() => {
                    sound.playClick();
                    setIsEditingArmy(true);
                  }}
                  className="text-slate-400 hover:text-amber-400 cursor-pointer flex items-center gap-1 text-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{L(language, { uz: 'Oʻzgartirish', en: 'Rename', ru: 'Изменить', tr: 'Değiştir', kk: 'Өзгерту', ar: 'تغيير' })}</span>
                </button>
              </div>
            )}

            <div>
              <span className="text-[10px] text-slate-400 block mb-1.5">
                {L(language, {
                  uz: 'Armiya Gerbi:',
                  en: 'Army Emblem:',
                  ru: 'Эмблема армии:',
                  tr: 'Ordu Arması:',
                  kk: 'Әскер елтаңбасы:',
                  ar: 'شعار الجيش:',
                })}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {ARMY_BANNERS.map((emblem) => (
                  <button
                    key={emblem}
                    onClick={() => {
                      sound.playClick();
                      onUpdateProfile({ ...profile, armyBanner: emblem });
                    }}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-base border transition-all cursor-pointer ${
                      profile.armyBanner === emblem
                        ? 'bg-amber-500/25 border-amber-400 scale-110'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {emblem}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Gear Summary */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2.5">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-400 block">
              {t.accGear} ({equippedCommander.name})
            </span>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t.accSword}</span>
                <span className="font-bold text-white block mt-0.5 truncate">
                  {getLocalizedSwordName(language, equippedSword.id, equippedSword.uzName, equippedSword.name)}
                </span>
                <span className="text-red-400 font-mono font-bold text-[11px]">+{equippedSword.damage} Dmg</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t.accArmor}</span>
                <span className="font-bold text-white block mt-0.5 truncate">
                  {getLocalizedArmorName(language, equippedArmor.id, equippedArmor.uzName, equippedArmor.name)}
                </span>
                <span className="text-blue-400 font-mono font-bold text-[11px]">+{equippedArmor.defense} Def</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
