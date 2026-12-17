import React, { useState } from 'react';
import {
  TROOP_UNITS,
  TEAM_FORMATIONS,
  getTeamFormationMeta,
  TeamFormation,
  TroopUnitType,
  UserProfile,
  computeArmyCombatPower,
} from '../types/game';
import { Language, getT, L, getLocalizedUnitName } from '../utils/i18n';
import { sound } from '../utils/audio';
import { TroopUnitIcon, FormationIcon } from './GameIcons';
import { X, Users, Shield, Swords, Zap, Check, ShoppingBag, Sparkles, Lock, Gem } from 'lucide-react';

interface MyTeamModalProps {
  profile: UserProfile;
  language: Language;
  onUpdateProfile: (updated: UserProfile) => void;
  onOpenShop: () => void;
  onClose: () => void;
}

export const MyTeamModal: React.FC<MyTeamModalProps> = ({
  profile,
  language,
  onUpdateProfile,
  onOpenShop,
  onClose,
}) => {
  const t = getT(language);
  const [formation, setFormation] = useState<TeamFormation>(profile.teamFormation || 'vanguard');
  const [roster, setRoster] = useState<TroopUnitType[]>(
    profile.teamRoster?.length === 5
      ? [...profile.teamRoster]
      : ['pikeman', 'pikeman', 'mace', 'swordsman', 'swordsman']
  );
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [motto, setMotto] = useState<string>(profile.teamMotto || 'Olmos intizom — mutlaq zafar!');

  const assignUnitToSlot = (unitId: TroopUnitType) => {
    if (!profile.unlockedUnits.includes(unitId)) return;
    sound.playClick();
    setRoster((prev) => {
      const next = [...prev];
      next[activeSlot] = unitId;
      return next;
    });
    setActiveSlot((prev) => (prev + 1) % 5);
  };

  const activeFormation = getTeamFormationMeta(formation);

  const totalPower = Math.round(
    roster.reduce((acc, uId) => {
      const def = TROOP_UNITS.find((u) => u.id === uId);
      return acc + (def ? def.damage * def.squadSize : 0);
    }, 0) * activeFormation.atkMult
  );

  const totalHp = Math.round(
    roster.reduce((acc, uId) => {
      const def = TROOP_UNITS.find((u) => u.id === uId);
      return acc + (def ? def.hp * def.squadSize : 0);
    }, 0) * activeFormation.hpMult
  );

  const avgSpeed = (
    (roster.reduce((acc, uId) => {
      const def = TROOP_UNITS.find((u) => u.id === uId);
      return acc + (def ? def.speed : 3);
    }, 0) /
      5) *
    activeFormation.spdMult
  ).toFixed(1);

  const handleSave = () => {
    sound.playVictory();
    onUpdateProfile({
      ...profile,
      teamFormation: formation,
      teamRoster: roster,
      teamMotto: motto.trim().slice(0, 44) || 'Olmos intizom — mutlaq zafar!',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 md:p-6 animate-in fade-in select-none">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-slate-900 border border-emerald-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/85">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-emerald-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Cinzel'] text-white">{t.myTeamTitle}</h2>
              <p className="text-xs text-slate-400">{t.myTeamSub}</p>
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

        {/* Body */}
        <div className="p-5 md:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Top Tactical Summary + Live SVG Formation Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Interactive Meadow Tactical Preview */}
            <div className="lg:col-span-5 p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {t.tacticalPreviewLabel}
                </span>
                <span className="text-[11px] font-mono text-amber-300 font-bold">
                  {profile.armyBanner} {profile.armyName}
                </span>
              </div>

              <div className="relative w-full h-44 rounded-xl bg-gradient-to-r from-emerald-950/85 via-emerald-900/50 to-slate-950 border border-emerald-700/40 overflow-hidden">
                <svg viewBox="0 0 240 136" className="w-full h-full">
                  <line x1="224" y1="8" x2="224" y2="128" stroke="rgba(255,255,255,0.12)" strokeDasharray="4 4" />
                  {/* Commander Vanguard Beacon */}
                  <circle cx="204" cy="68" r="14" fill="#0284c7" stroke="#facc15" strokeWidth="2.5" />
                  <polygon points="204,58 207,65 213,62 211,72 197,72 195,62 201,65" fill="#fde68a" />
                  <text x="204" y="92" textAnchor="middle" fontSize="8" fill="#fde68a" fontWeight="bold">
                    {t.commanderShort}
                  </text>

                  {activeFormation.previewSlots.map(([px, py], idx) => {
                    const uDef = TROOP_UNITS.find((u) => u.id === roster[idx]) || TROOP_UNITS[0];
                    const selected = activeSlot === idx;
                    const shortCode = getLocalizedUnitName(language, uDef.id, uDef.uzName, uDef.name).slice(0, 2).toUpperCase();
                    return (
                      <g
                        key={idx}
                        onClick={() => {
                          sound.playClick();
                          setActiveSlot(idx);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <line
                          x1={px}
                          y1={py}
                          x2="196"
                          y2="68"
                          stroke={activeFormation.accent}
                          strokeOpacity="0.28"
                          strokeWidth="1.2"
                        />
                        <circle
                          cx={px}
                          cy={py}
                          r={selected ? 12.5 : 10.5}
                          fill={selected ? '#0369a1' : '#0f172a'}
                          stroke={selected ? '#38bdf8' : uDef.color}
                          strokeWidth={selected ? 2.5 : 1.7}
                        />
                        <text x={px} y={py + 3} textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#e2e8f0">
                          {shortCode}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Active Formation Modifier Banner */}
              <div
                className="mt-2.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center justify-between gap-2"
                style={{
                  borderColor: `${activeFormation.accent}66`,
                  backgroundColor: `${activeFormation.accent}1a`,
                }}
              >
                <span className="text-white truncate inline-flex items-center gap-1.5">
                  <FormationIcon formationId={activeFormation.id} className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">{L(language, activeFormation.title)}</span>
                </span>
                <span className="font-mono text-amber-300 shrink-0 tabular-nums">
                  {L(language, activeFormation.badge)}
                </span>
              </div>

              {/* Team Total Combat Stats + Integrated Army Power */}
              <div className="grid grid-cols-4 gap-2 mt-2.5 text-center tabular-nums">
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <Swords className="w-3.5 h-3.5 text-rose-400 mx-auto mb-0.5" />
                  <div className="text-xs font-mono font-black text-white">{totalPower}</div>
                  <div className="text-[10px] text-slate-400">{t.strikeStat}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <Shield className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-0.5" />
                  <div className="text-xs font-mono font-black text-white">{totalHp}</div>
                  <div className="text-[10px] text-slate-400">{t.totalHpStat}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <Zap className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-0.5" />
                  <div className="text-xs font-mono font-black text-white">{avgSpeed}</div>
                  <div className="text-[10px] text-slate-400">{t.speedStat}</div>
                </div>
                <div className="p-2 rounded-xl bg-amber-950/35 border border-amber-500/40">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 mx-auto mb-0.5" />
                  <div className="text-xs font-mono font-black text-amber-300">
                    {computeArmyCombatPower({ ...profile, teamFormation: formation, teamRoster: roster }).totalPower}
                  </div>
                  <div className="text-[10px] text-amber-200/80">
                    {L(language, { uz: 'Jami Kuch', en: 'Power', ru: 'Мощь', tr: 'Güç', kk: 'Қуат', ar: 'القوة' })}
                  </div>
                </div>
              </div>
            </div>

            {/* 6-Tactic Formation Picker + Slots + Motto */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  {t.formationLabel}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {TEAM_FORMATIONS.map((f) => {
                    const isSelected = formation === f.id;
                    return (
                      <button
                        key={f.id}
                        onClick={() => {
                          sound.playClick();
                          setFormation(f.id);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-emerald-500/15 border-emerald-400 shadow-lg'
                            : 'bg-slate-950/80 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-bold text-xs text-white truncate inline-flex items-center gap-1.5">
                              <FormationIcon formationId={f.id} className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                              <span className="truncate">{L(language, f.title)}</span>
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          </div>
                          <div className="text-[10px] font-mono font-bold text-amber-300 mb-1">
                            {L(language, f.badge)}
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-snug line-clamp-2">
                          {L(language, f.desc)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5 Squad Slots */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    {t.squadSlotsLabel}
                  </h3>
                  <span className="text-[11px] text-cyan-400 font-semibold">
                    {L(language, {
                      uz: `#${activeSlot + 1}-slotni oʻzgartiryapsiz`,
                      en: `Editing Slot #${activeSlot + 1}`,
                      ru: `Слот #${activeSlot + 1}`,
                      tr: `Yuva #${activeSlot + 1} seçili`,
                      kk: `#${activeSlot + 1}-ұяшықты өзгерту`,
                      ar: `تعديل الخانة #${activeSlot + 1}`,
                    })}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {roster.map((unitId, idx) => {
                    const def = TROOP_UNITS.find((u) => u.id === unitId) || TROOP_UNITS[0];
                    const isSelected = activeSlot === idx;
                    const locName = getLocalizedUnitName(language, def.id, def.uzName, def.name);
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          sound.playClick();
                          setActiveSlot(idx);
                        }}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-500/20 border-cyan-400 scale-[1.03] shadow-md'
                            : 'bg-slate-950/90 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <span className="text-[10px] font-mono text-slate-400">#{idx + 1}</span>
                        <TroopUnitIcon unitId={def.id} className="w-5 h-5 text-amber-300" />
                        <span className="text-[10px] font-bold text-white truncate w-full text-center">
                          {locName.split(' ').pop()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Battle Motto Input */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1.5">
                  {t.teamMottoLabel}
                </label>
                <input
                  type="text"
                  maxLength={44}
                  value={motto}
                  onChange={(e) => setMotto(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>
          </div>

          {/* Available Units Picker */}
          <div className="p-4 rounded-2xl bg-slate-950/85 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  {L(language, {
                    uz: `#${activeSlot + 1}-o'rin uchun qo'shin turini tanlang`,
                    en: `Select Troop Type for Slot #${activeSlot + 1}`,
                    ru: `Выберите тип войск для слота #${activeSlot + 1}`,
                    tr: `Yuva #${activeSlot + 1} için Birlik Türü Seç`,
                    kk: `#${activeSlot + 1}-орын үшін әскер түрін таңдаңыз`,
                    ar: `اختر نوع الجند للخانة #${activeSlot + 1}`,
                  })}
                </span>
              </div>

              <button
                onClick={() => {
                  sound.playClick();
                  onClose();
                  onOpenShop();
                }}
                className="px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>
                  {L(language, {
                    uz: "Do'kondan Ochish",
                    en: 'Unlock More in Shop',
                    ru: 'Открыть в Магазине',
                    tr: 'Mağazadan Aç',
                    kk: 'Дүкеннен ашу',
                    ar: 'افتح المزيد في المتجر',
                  })}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {TROOP_UNITS.map((unit) => {
                const unlocked = profile.unlockedUnits.includes(unit.id);
                const currentlyInActive = roster[activeSlot] === unit.id;
                const locName = getLocalizedUnitName(language, unit.id, unit.uzName, unit.name);
                return (
                  <button
                    key={unit.id}
                    disabled={!unlocked}
                    onClick={() => assignUnitToSlot(unit.id)}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                      !unlocked
                        ? 'bg-slate-900/40 border-slate-800/70 opacity-60 cursor-not-allowed'
                        : currentlyInActive
                        ? 'bg-emerald-500/20 border-emerald-400 cursor-pointer'
                        : 'bg-slate-900 border-slate-700/80 hover:border-cyan-400 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className="w-8 h-8 rounded-lg border flex items-center justify-center"
                        style={{ borderColor: unit.color, backgroundColor: `${unit.color}20` }}
                      >
                        <TroopUnitIcon unitId={unit.id} className="w-4 h-4 text-white" />
                      </div>
                      {unlocked ? (
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">
                          ×{unit.squadSize}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-sky-300 font-bold inline-flex items-center gap-0.5 tabular-nums">
                          <Lock className="w-3 h-3" />
                          {unit.diamondCost}
                          <Gem className="w-3 h-3 text-sky-400" />
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white truncate">{locName}</div>
                      <div className="text-[10px] text-slate-400 font-mono inline-flex items-center gap-1.5 mt-0.5 tabular-nums">
                        <span className="inline-flex items-center gap-0.5 text-rose-300">
                          <Swords className="w-3 h-3" />
                          {unit.damage}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-emerald-300">
                          <Shield className="w-3 h-3" />
                          {unit.hp}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Save */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/90 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400 hidden sm:inline">
            {L(language, {
              uz: "Solo 1v1, Chellenj va Jonli Multiplayer janglarida darhol ishga tushadi.",
              en: 'Applied immediately across Solo 1v1, Challenge & Live Multiplayer battles.',
              ru: 'Автоматически применяется в 1v1, Челлендже и Мультиплеере.',
              tr: 'Tekli 1v1, Meydan Okuma ve Çok Oyunculu savaşlarda hemen uygulanır.',
              kk: 'Solo 1v1, Сынақ және Мультиплеерде бірден іске қосылады.',
              ar: 'يُطبق فوراً في معارك 1v1 والتحدي واللعب الجماعي.',
            })}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <Check className="w-4 h-4" />
              <span>{t.saveTeamBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
