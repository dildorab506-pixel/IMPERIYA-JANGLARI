import React, { useState } from 'react';
import { DIAMOND_TO_GOLD_RATE, UserProfile } from '../types/game';
import { Language, L, getT } from '../utils/i18n';
import { sound } from '../utils/audio';
import { X, ArrowRightLeft, Plus, Minus, CheckCircle2, Coins, Gem } from 'lucide-react';

interface ExchangeModalProps {
  profile: UserProfile;
  language: Language;
  onUpdateProfile: (updated: UserProfile) => void;
  onExchangeDiamonds?: (qty: number) => void;
  onClose: () => void;
}

export const ExchangeModal: React.FC<ExchangeModalProps> = ({
  profile,
  language,
  onUpdateProfile,
  onExchangeDiamonds,
  onClose,
}) => {
  const t = getT(language);
  const [diamondQty, setDiamondQty] = useState<number>(1);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const goldCost = diamondQty * DIAMOND_TO_GOLD_RATE;
  const maxAffordableDiamonds = Math.floor(profile.gold / DIAMOND_TO_GOLD_RATE);
  const canAfford = profile.gold >= goldCost && diamondQty >= 1;

  const handleConvertGoldToDiamond = () => {
    if (!canAfford) {
      sound.playClick();
      setStatusMsg(`${t.notEnoughGold} (${goldCost} ${t.gold})`);
      return;
    }
    sound.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - goldCost,
      diamonds: profile.diamonds + diamondQty,
    });
    onExchangeDiamonds?.(diamondQty);
    setStatusMsg(
      L(language, {
        uz: `${goldCost} oltin +${diamondQty} olmosga aylantirildi!`,
        en: `Exchanged ${goldCost} Gold into +${diamondQty} Diamonds!`,
        ru: `Обменено ${goldCost} золота на +${diamondQty} алмазов!`,
        tr: `${goldCost} Altın +${diamondQty} Elmasa çevrildi!`,
        kk: `${goldCost} алтын +${diamondQty} алмасқа айырбасталды!`,
        ar: `تم تحويل ${goldCost} ذهب إلى +${diamondQty} ألماس!`,
      })
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 select-none">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-500/15 border border-sky-400/40 rounded-xl text-sky-300">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-['Cinzel'] text-white">{t.exchangeModalTitle}</h2>
              <p className="text-xs text-amber-300 font-semibold">{t.exchangeRateBadge}</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Current Wallet Summary */}
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-amber-500/35">
              <span className="text-[11px] text-slate-400 block mb-1">{t.gold}</span>
              <span className="text-xl font-black font-mono text-amber-300 tabular-nums inline-flex items-center justify-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-400" />
                {profile.gold.toLocaleString()}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-sky-500/35">
              <span className="text-[11px] text-slate-400 block mb-1">{t.diamonds}</span>
              <span className="text-xl font-black font-mono text-sky-300 tabular-nums inline-flex items-center justify-center gap-1.5">
                <Gem className="w-4 h-4 text-sky-400" />
                {profile.diamonds.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Preset Amounts */}
          <div>
            <span className="text-xs text-slate-400 block mb-2">
              {L(language, {
                uz: 'Tezkor Tanlov',
                en: 'Quick Amounts',
                ru: 'Быстрый выбор',
                tr: 'Hızlı Seçim',
                kk: 'Жылдам таңдау',
                ar: 'كميات سريعة',
              })}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {[1, 5, 10, 20].map((qty) => (
                <button
                  key={qty}
                  onClick={() => {
                    sound.playClick();
                    setDiamondQty(qty);
                    setStatusMsg(null);
                  }}
                  className={`py-2 px-2 rounded-xl border font-mono text-xs font-bold transition-all cursor-pointer ${
                    diamondQty === qty
                      ? 'bg-sky-400 text-slate-950 border-sky-300'
                      : 'bg-slate-950/70 border-slate-800 text-slate-200 hover:border-sky-400/50'
                  }`}
                >
                  <div className="inline-flex items-center justify-center gap-1 tabular-nums">
                    +{qty}
                    <Gem className="w-3 h-3" />
                  </div>
                  <div className="text-[10px] opacity-75 inline-flex items-center justify-center gap-0.5 tabular-nums w-full">
                    {qty * DIAMOND_TO_GOLD_RATE}
                    <Coins className="w-2.5 h-2.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Stepper Selector */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-4">
            <button
              onClick={() => {
                sound.playClick();
                setDiamondQty((q) => Math.max(1, q - 1));
              }}
              className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>

            <div className="text-center">
              <div className="text-xl font-black font-mono text-white tabular-nums flex items-center justify-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  {goldCost}
                  <Coins className="w-4 h-4 text-amber-400" />
                </span>
                <span className="text-slate-400">→</span>
                <span className="inline-flex items-center gap-1 text-sky-300">
                  +{diamondQty}
                  <Gem className="w-4 h-4 text-sky-400" />
                </span>
              </div>
              <span className="text-[11px] text-slate-400 inline-flex items-center justify-center gap-1 tabular-nums">
                {L(language, {
                  uz: `Maksimal mumkin: ${maxAffordableDiamonds}`,
                  en: `Max available: ${maxAffordableDiamonds}`,
                  ru: `Макс. доступно: ${maxAffordableDiamonds}`,
                  tr: `Maks. alınabilir: ${maxAffordableDiamonds}`,
                  kk: `Макс. қолжетімді: ${maxAffordableDiamonds}`,
                  ar: `الحد الأقصى المتاح: ${maxAffordableDiamonds}`,
                })}
                <Gem className="w-3 h-3 text-sky-400" />
              </span>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setDiamondQty((q) => q + 1);
              }}
              className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {statusMsg && (
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-300 bg-emerald-950/50 border border-emerald-500/40 rounded-xl py-2.5 px-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Execute Exchange CTA */}
          <button
            onClick={handleConvertGoldToDiamond}
            disabled={!canAfford}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-sky-400 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-black text-sm uppercase tracking-wider cursor-pointer shadow-lg active:scale-98 flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              {goldCost} <Coins className="w-3.5 h-3.5" /> → +{diamondQty} <Gem className="w-3.5 h-3.5" /> {t.exchangeBtn}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
