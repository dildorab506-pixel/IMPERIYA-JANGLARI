import React, { useState } from 'react';
import {
  UserProfile,
  WeaponItem,
  ArmorItem,
  CommanderHero,
  TroopUnitDef,
  TROOP_UNITS,
  DIAMOND_TO_GOLD_RATE,
  INITIAL_SWORDS,
  INITIAL_ARMORS,
  INITIAL_COMMANDERS,
  computeArmyCombatPower,
} from '../types/game';
import {
  Language,
  L,
  getT,
  getLocalizedSwordName,
  getLocalizedArmorName,
  getLocalizedUnitName,
} from '../utils/i18n';
import { applyXpGain } from '../utils/storage';
import { PackReward } from './PackOpeningOverlay';
import { sound } from '../utils/audio';
import { TroopUnitIcon } from './GameIcons';
import {
  X,
  Sparkles,
  Shield,
  Sword,
  Swords,
  Crown,
  Package,
  Check,
  ArrowLeft,
  ChevronRight,
  Gem,
  Users,
  Coins,
  Gift,
  Zap,
} from 'lucide-react';

interface ShopModalProps {
  profile: UserProfile;
  language: Language;
  onUpdateProfile: (updated: UserProfile) => void;
  onOpenPackReward: (reward: PackReward) => void;
  onExchangeDiamonds?: (qty: number) => void;
  onClose: () => void;
}

type CompartmentId = 'packs' | 'swords' | 'armors' | 'commanders' | 'units' | null;

export const ShopModal: React.FC<ShopModalProps> = ({
  profile,
  language,
  onUpdateProfile,
  onOpenPackReward,
  onExchangeDiamonds,
  onClose,
}) => {
  const t = getT(language);
  const [activeCompartment, setActiveCompartment] = useState<CompartmentId>(null);
  const [shopNotice, setShopNotice] = useState<string | null>(null);

  const combatPower = computeArmyCombatPower(profile);

  const notifyShop = (msg: string) => {
    setShopNotice(msg);
    setTimeout(() => setShopNotice((prev) => (prev === msg ? null : prev)), 2500);
  };

  // 1. MYSTERY PACK (100 Gold): 1.5% Mythic, 7.5% Diamond/Steel, 14% Rare Armor/Weapon, 78% Treasure Gold
  const handleOpenMysteryPack = () => {
    if (profile.gold < 100) {
      sound.playClick();
      notifyShop(`${t.notEnoughGold} (100)`);
      return;
    }

    sound.playClick();
    const newGold = profile.gold - 100;
    const totalWeight = 1.5 + 7.5 + 14 + 78;
    const roll = Math.random() * totalWeight;
    let reward: PackReward;

    if (roll < 1.5) {
      // 1.5% Ultra-rare Mythic Skin or Special Ability
      const isZulfiqar = Math.random() > 0.5;
      if (isZulfiqar) {
        reward = {
          type: 'weapon',
          title: getLocalizedSwordName(language, 'sword_zulfiqor', 'Afsonaviy Zulfaqor Qilichi', 'Mythic Zulfiqar Blade'),
          subtitle: L(language, {
            uz: "Qadimiy mo'jizaviy qo'sh tig'li afsonaviy qilich! +45 Zarar!",
            en: 'Mythic twin-edged relic! +45 Damage!',
            ru: 'Древний двулезвийный мифический клинок! +45 к урону!',
            tr: 'Efsanevi çift ağızlı kadim kılıç! +45 Hasar!',
            kk: 'Көне қос жүзді аңыз қылыш! +45 шабуыл!',
            ar: 'نصل أسطوري ذو حدين! +45 ضرر!',
          }),
          rarity: 'mythic',
          color: '#a855f7',
          icon: '🗡️',
          damage: 45,
          isJackpot1_5Percent: true,
        };
        onUpdateProfile({
          ...profile,
          gold: newGold,
          inventory: Array.from(new Set([...profile.inventory, 'sword_zulfiqor'])),
          equippedSwordId: 'sword_zulfiqor',
        });
      } else {
        reward = {
          type: 'ability',
          title: L(language, {
            uz: "Maxsus Qobiliyat: Amir Temur Bo'roni",
            en: 'Special Ability: Amir Temur Storm',
            ru: 'Особый навык: Буря Амира Темура',
            tr: 'Özel Yetenek: Emir Timur Fırtınası',
            kk: 'Арнайы қабілет: Әмір Темір дауылы',
            ar: 'مهارة خاصة: عاصفة الأمير تيمور',
          }),
          subtitle: L(language, {
            uz: "Dushman qal'alarini bir zumda sindiruvchi dahshatli harbiy qobiliyat!",
            en: 'Devastating war ability shattering enemy citadels!',
            ru: 'Сокрушительная способность, ломающая строй врага!',
            tr: 'Düşman kalelerini paramparça eden savaş yeteneği!',
            kk: 'Жау қамалдарын қирататын қуатты қабілет!',
            ar: 'مهارة حرب مدمرة تحطم صفوف العدو!',
          }),
          rarity: 'mythic',
          color: '#ec4899',
          icon: '⚡',
          damage: 50,
          isJackpot1_5Percent: true,
        };
        onUpdateProfile({
          ...profile,
          gold: newGold,
          unlockedAbilities: Array.from(new Set([...profile.unlockedAbilities, 'temur_wrath_max'])),
        });
      }
    } else if (roll < 9.0) {
      // 7.5% Olmos & Po'lat (Diamond or Iron/Steel Sword)
      const isDiamond = Math.random() > 0.45;
      if (isDiamond) {
        reward = {
          type: 'weapon',
          title: getLocalizedSwordName(language, 'sword_diamond', 'Olmos Qilich', 'Diamond Sword'),
          subtitle: L(language, {
            uz: "Olmosdan yasalgan o'tkir qilich! +10 Damage.",
            en: 'Razor-sharp Diamond blade! +10 Damage.',
            ru: 'Острый алмазный клинок! +10 к урону.',
            tr: 'Keskin elmas kılıç! +10 Hasar.',
            kk: 'Өткір алмас қылыш! +10 шабуыл.',
            ar: 'نصل ألماسي حاد! +10 ضرر.',
          }),
          rarity: 'epic',
          color: '#38bdf8',
          icon: '💎',
          damage: 10,
        };
        onUpdateProfile({
          ...profile,
          gold: newGold,
          inventory: Array.from(new Set([...profile.inventory, 'sword_diamond'])),
        });
      } else {
        reward = {
          type: 'weapon',
          title: getLocalizedSwordName(language, 'sword_iron', "Po'lat / Temir Qilich", 'Steel / Iron Sword'),
          subtitle: L(language, {
            uz: "Og'ir va o'tkir po'lat qilich! +7 Damage.",
            en: 'Heavy forged steel blade! +7 Damage.',
            ru: 'Тяжёлый стальной меч! +7 к урону.',
            tr: 'Ağır dövme çelik kılıç! +7 Hasar.',
            kk: 'Ауыр болат қылыш! +7 шабуыл.',
            ar: 'سيف فولاذي مطروق! +7 ضرر.',
          }),
          rarity: 'rare',
          color: '#94a3b8',
          icon: '⚔️',
          damage: 7,
        };
        onUpdateProfile({
          ...profile,
          gold: newGold,
          inventory: Array.from(new Set([...profile.inventory, 'sword_iron'])),
        });
      }
    } else if (roll < 23.0) {
      // 14% Noyob Zirh & Qurol
      const armorRoll = Math.random();
      if (armorRoll < 0.5) {
        reward = {
          type: 'armor',
          title: getLocalizedArmorName(language, 'armor_knight', 'Temir Ritsar Zirhi', 'Steel Knight Plate'),
          subtitle: L(language, {
            uz: "Mustahkam po'lat zirh! +16 Mudofaa.",
            en: 'Reinforced full knight armor! +16 Defense.',
            ru: 'Усиленный рыцарский доспех! +16 к защите.',
            tr: 'Güçlendirilmiş şövalye zırhı! +16 Savunma.',
            kk: 'Мықты болат сауыт! +16 қорғаныс.',
            ar: 'درع فارس مقوى! +16 دفاع.',
          }),
          rarity: 'rare',
          color: '#64748b',
          icon: '🛡️',
          defense: 16,
        };
        onUpdateProfile({
          ...profile,
          gold: newGold,
          inventory: Array.from(new Set([...profile.inventory, 'armor_knight'])),
        });
      } else if (armorRoll < 0.85) {
        reward = {
          type: 'armor',
          title: getLocalizedArmorName(language, 'armor_bronze', 'Bronza Sovut', 'Bronze Cuirass'),
          subtitle: L(language, {
            uz: 'Qadimiy bronza sovut! +8 Mudofaa.',
            en: 'Ancient bronze armor! +8 Defense.',
            ru: 'Древняя бронзовая кираса! +8 к защите.',
            tr: 'Kadim bronz zırh! +8 Savunma.',
            kk: 'Көне қола сауыт! +8 қорғаныс.',
            ar: 'درع برونزي قديم! +8 دفاع.',
          }),
          rarity: 'rare',
          color: '#b45309',
          icon: '🛡️',
          defense: 8,
        };
        onUpdateProfile({
          ...profile,
          gold: newGold,
          inventory: Array.from(new Set([...profile.inventory, 'armor_bronze'])),
        });
      } else {
        reward = {
          type: 'weapon',
          title: getLocalizedSwordName(language, 'sword_copper', 'Mis Qilich', 'Copper Sword'),
          subtitle: L(language, {
            uz: "Qattiq mis tig'! +5 Damage.",
            en: 'Forged copper blade! +5 Damage.',
            ru: 'Кованый медный клинок! +5 к урону.',
            tr: 'Dövme bakır kılıç! +5 Hasar.',
            kk: 'Мықты мыс қылыш! +5 шабуыл.',
            ar: 'سيف نحاسي مطروق! +5 ضرر.',
          }),
          rarity: 'rare',
          color: '#d97706',
          icon: '⚔️',
          damage: 5,
        };
        onUpdateProfile({
          ...profile,
          gold: newGold,
          inventory: Array.from(new Set([...profile.inventory, 'sword_copper'])),
        });
      }
    } else {
      // 78% Xazina Oltinlari
      const treasureGold = [45, 55, 65, 80, 110][Math.floor(Math.random() * 5)];
      reward = {
        type: 'gold',
        title: L(language, {
          uz: 'Xazina Oltinlari',
          en: 'Imperial Treasure Gold',
          ru: 'Имперское золото',
          tr: 'İmparatorluk Hazinesi',
          kk: 'Қазына алтыны',
          ar: 'ذهب الكنز الإمبراطوري',
        }),
        subtitle: L(language, {
          uz: `Qutidan ${treasureGold} ta oltin tanga chiqdi!`,
          en: `You discovered ${treasureGold} golden coins inside the chest!`,
          ru: `Вы нашли ${treasureGold} золотых монет в сундуке!`,
          tr: `Sandıktan ${treasureGold} altın sikke çıktı!`,
          kk: `Сандықтан ${treasureGold} алтын теңге табылды!`,
          ar: `عثرت على ${treasureGold} قطعة ذهبية داخل الصندوق!`,
        }),
        rarity: 'common',
        color: '#eab308',
        icon: '🪙',
        amount: treasureGold,
      };
      onUpdateProfile({
        ...profile,
        gold: newGold + treasureGold,
      });
    }

    onOpenPackReward(reward);
  };

  // 2. SWORDS PACK (50 Gold)
  const handleOpenSwordsPack = () => {
    if (profile.gold < 50) {
      sound.playClick();
      notifyShop(`${t.notEnoughGold} (50 🪙)`);
      return;
    }

    sound.playClick();
    const newGold = profile.gold - 50;
    const roll = Math.random() * 100;

    let chosen: WeaponItem;
    let isJackpot = false;
    if (roll < 1.5) {
      const mythics = INITIAL_SWORDS.filter((s) => s.rarity === 'mythic');
      chosen = mythics[Math.floor(Math.random() * mythics.length)];
      isJackpot = true;
    } else if (roll < 20) {
      const legendaries = INITIAL_SWORDS.filter((s) => s.rarity === 'legendary');
      chosen = legendaries[Math.floor(Math.random() * legendaries.length)];
    } else if (roll < 50) {
      const epics = INITIAL_SWORDS.filter((s) => s.rarity === 'epic');
      chosen = epics[Math.floor(Math.random() * epics.length)];
    } else {
      const rares = INITIAL_SWORDS.filter((s) => s.rarity === 'rare');
      chosen = rares[Math.floor(Math.random() * rares.length)];
    }

    onUpdateProfile({
      ...profile,
      gold: newGold,
      inventory: Array.from(new Set([...profile.inventory, chosen.id])),
      equippedSwordId: chosen.id,
    });

    onOpenPackReward({
      type: 'weapon',
      title: getLocalizedSwordName(language, chosen.id, chosen.uzName, chosen.name),
      subtitle: L(language, { uz: chosen.description, en: chosen.enDescription || chosen.description }),
      rarity: chosen.rarity,
      color: chosen.color,
      icon: chosen.id === 'sword_diamond' ? '💎' : '⚔️',
      damage: chosen.damage,
      isJackpot1_5Percent: isJackpot,
    });
  };

  // 3. ANCIENT ARMORS PACK (50 Gold)
  const handleOpenArmorsPack = () => {
    if (profile.gold < 50) {
      sound.playClick();
      notifyShop(`${t.notEnoughGold} (50 🪙)`);
      return;
    }

    sound.playClick();
    const newGold = profile.gold - 50;
    const roll = Math.random() * 100;

    let chosen: ArmorItem;
    let isJackpot = false;
    if (roll < 1.5) {
      chosen = INITIAL_ARMORS.find((a) => a.id === 'armor_celestial')!;
      isJackpot = true;
    } else if (roll < 15) {
      chosen = INITIAL_ARMORS.find((a) => a.id === 'armor_dragon')!;
    } else if (roll < 45) {
      chosen = INITIAL_ARMORS.find((a) => a.id === 'armor_knight')!;
    } else {
      chosen = INITIAL_ARMORS.find((a) => a.id === 'armor_bronze')!;
    }

    onUpdateProfile({
      ...profile,
      gold: newGold,
      inventory: Array.from(new Set([...profile.inventory, chosen.id])),
      equippedArmorId: chosen.id,
    });

    onOpenPackReward({
      type: 'armor',
      title: getLocalizedArmorName(language, chosen.id, chosen.uzName, chosen.name),
      subtitle: L(language, { uz: chosen.description, en: chosen.enDescription || chosen.description }),
      rarity: chosen.rarity,
      color: chosen.color,
      icon: '🛡️',
      defense: chosen.defense,
      isJackpot1_5Percent: isJackpot,
    });
  };

  // 4. GREAT COMMANDERS PACK (250 Gold)
  const handleOpenCommandersPack = () => {
    if (profile.gold < 250) {
      sound.playClick();
      notifyShop(`${t.notEnoughGold} (250 🪙)`);
      return;
    }

    sound.playClick();
    const newGold = profile.gold - 250;
    const unowned = INITIAL_COMMANDERS.filter((c) => !profile.inventory.includes(c.id));
    const pool = unowned.length > 0 ? unowned : INITIAL_COMMANDERS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    const xpUpdate = applyXpGain(profile, 120);
    onUpdateProfile({
      ...profile,
      gold: newGold,
      xp: xpUpdate.xp,
      level: xpUpdate.level,
      inventory: Array.from(new Set([...profile.inventory, chosen.id])),
      equippedCommanderId: chosen.id,
    });

    onOpenPackReward({
      type: 'ability',
      title: chosen.name,
      subtitle: L(language, { uz: chosen.lore, en: chosen.enLore || chosen.lore }),
      rarity: chosen.cost >= 5500 ? 'mythic' : chosen.cost >= 2300 ? 'legendary' : 'epic',
      color: chosen.cost >= 5500 ? '#f59e0b' : '#a855f7',
      icon: chosen.avatar,
      damage: chosen.attackBonus,
      defense: chosen.defenseBonus,
      isJackpot1_5Percent: chosen.cost >= 7000,
    });
  };

  // Individual Item Handlers
  const handleSwordAction = (sword: WeaponItem) => {
    sound.playClick();
    if (profile.inventory.includes(sword.id)) {
      onUpdateProfile({ ...profile, equippedSwordId: sword.id });
      return;
    }
    if (profile.gold < sword.cost) {
      notifyShop(`${t.notEnoughGold} (${sword.cost} 🪙)`);
      return;
    }
    sound.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - sword.cost,
      inventory: [...profile.inventory, sword.id],
      equippedSwordId: sword.id,
    });
  };

  const handleArmorAction = (armor: ArmorItem) => {
    sound.playClick();
    if (profile.inventory.includes(armor.id)) {
      onUpdateProfile({ ...profile, equippedArmorId: armor.id });
      return;
    }
    if (profile.gold < armor.cost) {
      notifyShop(`${t.notEnoughGold} (${armor.cost} 🪙)`);
      return;
    }
    sound.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - armor.cost,
      inventory: [...profile.inventory, armor.id],
      equippedArmorId: armor.id,
    });
  };

  const handleCommanderAction = (commander: CommanderHero) => {
    sound.playClick();
    if (profile.inventory.includes(commander.id)) {
      onUpdateProfile({ ...profile, equippedCommanderId: commander.id });
      return;
    }
    if (profile.gold < commander.cost) {
      notifyShop(`${t.notEnoughGold} (${commander.cost} 🪙)`);
      return;
    }
    sound.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - commander.cost,
      inventory: [...profile.inventory, commander.id],
      equippedCommanderId: commander.id,
    });
  };

  const handleExchangeGoldForDiamonds = (diamondAmount: number) => {
    const goldCost = diamondAmount * DIAMOND_TO_GOLD_RATE;
    sound.playClick();
    if (profile.gold < goldCost) {
      notifyShop(`${t.notEnoughGold} (${goldCost} 🪙)`);
      return;
    }
    sound.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - goldCost,
      diamonds: profile.diamonds + diamondAmount,
    });
    onExchangeDiamonds?.(diamondAmount);
    notifyShop(`+${diamondAmount} 💎 (-${goldCost} 🪙)`);
  };

  const handleUnitAction = (unit: TroopUnitDef) => {
    sound.playClick();
    if (profile.unlockedUnits.includes(unit.id)) {
      onUpdateProfile({ ...profile, selectedUnitType: unit.id });
      return;
    }
    if (profile.diamonds < unit.diamondCost) {
      notifyShop(`${t.notEnoughDiamonds} (${unit.diamondCost} 💎)`);
      return;
    }
    sound.playConquest();
    onUpdateProfile({
      ...profile,
      diamonds: profile.diamonds - unit.diamondCost,
      unlockedUnits: Array.from(new Set([...profile.unlockedUnits, unit.id])),
      selectedUnitType: unit.id,
    });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-3 md:p-6 animate-in fade-in duration-200 select-none">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/15 border border-amber-500/40 rounded-xl text-amber-400">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Cinzel'] text-white">{t.shopTitle}</h2>
              <p className="text-xs text-slate-400">{t.shopSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-emerald-300 font-bold font-mono text-xs tabular-nums">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {L(language, { uz: 'Kuch:', en: 'Power:', ru: 'Мощь:', tr: 'Güç:', kk: 'Қуат:', ar: 'القوة:' })}{' '}
                {combatPower.totalPower.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500/15 border border-cyan-500/40 rounded-xl text-cyan-300 font-bold font-mono text-sm tabular-nums">
              <Gem className="w-4 h-4 text-cyan-400" />
              <span>{profile.diamonds.toLocaleString()}</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 border border-amber-500/40 rounded-xl text-amber-300 font-bold font-mono text-sm tabular-nums">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>{profile.gold.toLocaleString()}</span>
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
        </div>

        {/* Live Combat Impact Summary Strip */}
        <div className="px-6 py-2 bg-slate-950/75 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono tabular-nums">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-rose-300 inline-flex items-center gap-1 font-bold">
              <Swords className="w-3.5 h-3.5 text-rose-400" />
              {L(language, { uz: "Qo'mondon zarbasi:", en: 'Commander Strike:', ru: 'Удар командира:', tr: 'Komutan Vuruşu:', kk: 'Сардар соққысы:', ar: 'ضربة القائد:' })}{' '}
              {combatPower.commanderAtk}
            </span>
            <span className="text-sky-300 inline-flex items-center gap-1 font-bold">
              <Shield className="w-3.5 h-3.5 text-sky-400" />
              {L(language, { uz: 'Zirh himoyasi:', en: 'Armor Mitigation:', ru: 'Броня:', tr: 'Zırh Koruması:', kk: 'Сауыт қорғанысы:', ar: 'حماية الدرع:' })}{' '}
              {combatPower.armorReductionPct}%
            </span>
            <span className="text-emerald-300 inline-flex items-center gap-1 font-bold">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              {L(language, { uz: 'Saf joni / zarari:', en: 'Squad HP / DPS:', ru: 'HP / Урон отряда:', tr: 'Birlik Can / Hasar:', kk: 'Жасақ HP / Соққы:', ar: 'قوة الفرقة:' })}{' '}
              {combatPower.squadHp} / {combatPower.squadDps}
            </span>
          </div>
          <span className="text-amber-300 font-bold">
            1 {L(language, { uz: 'Olmos', en: 'Diamond', ru: 'Алмаз', tr: 'Elmas', kk: 'Алмас', ar: 'ألماس' })} = {DIAMOND_TO_GOLD_RATE}{' '}
            {t.gold}
          </span>
        </div>

        {shopNotice && (
          <div className="px-6 py-2 bg-amber-500/20 border-b border-amber-500/40 text-amber-200 text-xs font-bold text-center">
            {shopNotice}
          </div>
        )}

        {/* Back Bar when inside a specific compartment */}
        {activeCompartment !== null && (
          <div className="px-6 py-2.5 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => {
                sound.playClick();
                setActiveCompartment(null);
              }}
              className="flex items-center gap-2 text-xs font-bold text-amber-300 hover:text-amber-200 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backToCompartments}</span>
            </button>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(['packs', 'swords', 'armors', 'commanders', 'units'] as const).map((cid) => (
                <button
                  key={cid}
                  onClick={() => {
                    sound.playClick();
                    setActiveCompartment(cid);
                  }}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    activeCompartment === cid
                      ? cid === 'units'
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {cid === 'packs' ? (
                    <>
                      <Gift className="w-3.5 h-3.5" />
                      <span>
                        {L(language, { uz: 'Quti (100)', en: 'Pack (100)', ru: 'Сундук (100)', tr: 'Paket (100)', kk: 'Сандық (100)', ar: 'صندوق (100)' })}
                      </span>
                    </>
                  ) : cid === 'swords' ? (
                    <>
                      <Sword className="w-3.5 h-3.5" />
                      <span>{L(language, { uz: 'Qilichlar', en: 'Swords', ru: 'Мечи', tr: 'Kılıçlar', kk: 'Қылыштар', ar: 'السيوف' })}</span>
                    </>
                  ) : cid === 'armors' ? (
                    <>
                      <Shield className="w-3.5 h-3.5" />
                      <span>{L(language, { uz: 'Zirhlar', en: 'Armors', ru: 'Броня', tr: 'Zırhlar', kk: 'Сауыттар', ar: 'الدروع' })}</span>
                    </>
                  ) : cid === 'commanders' ? (
                    <>
                      <Crown className="w-3.5 h-3.5" />
                      <span>{L(language, { uz: 'Sarkardalar', en: 'Commanders', ru: 'Полководцы', tr: 'Komutanlar', kk: 'Сардарлар', ar: 'القادة' })}</span>
                    </>
                  ) : (
                    <>
                      <Gem className="w-3.5 h-3.5" />
                      <span>{L(language, { uz: "Qo'shin Turlari", en: 'Troop Units', ru: 'Войска', tr: 'Birlikler', kk: 'Әскер түрлері', ar: 'الوحدات' })}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* LANDING VIEW: 4 SEPARATE COMPARTMENTS ("ALOHIDA BO'LMA BO'LMA") */}
          {activeCompartment === null && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* COMPARTMENT 1: MYSTERY PACK (100 GOLD) */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-950/50 via-slate-950 to-slate-900 border-2 border-amber-500/50 flex flex-col justify-between gap-4 shadow-xl">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-300 shrink-0">
                        <Gift className="w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="text-lg font-black font-['Cinzel'] text-amber-300">{t.mysteryCompartment}</h3>
                        <p className="text-xs text-slate-300">{t.mysteryDesc}</p>
                      </div>
                    </div>
                  </div>

                  {/* Exact Probabilities requested by user */}
                  <div className="mt-4 p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      {t.dropRatesTitle}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="px-2 py-1 rounded bg-purple-950/60 border border-purple-500/30 text-purple-300 font-bold">
                        {t.rateMythic}
                      </div>
                      <div className="px-2 py-1 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 font-bold">
                        {t.rateDiamondSteel}
                      </div>
                      <div className="px-2 py-1 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-bold">
                        {t.rateRareArmor}
                      </div>
                      <div className="px-2 py-1 rounded bg-amber-950/60 border border-amber-500/30 text-amber-300 font-bold">
                        {t.rateGold}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={handleOpenMysteryPack}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{t.mysteryPackBtn}</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setActiveCompartment('packs');
                    }}
                    className="px-3.5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer flex items-center gap-1"
                  >
                    <span>
                      {L(language, { uz: 'Batafsil', en: 'Details', ru: 'Инфо', tr: 'Detay', kk: 'Толығырақ', ar: 'تفاصيل' })}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* COMPARTMENT 2: SWORDS ARSENAL + 50 GOLD SWORDS PACK */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/50 via-slate-950 to-slate-900 border-2 border-cyan-500/50 flex flex-col justify-between gap-4 shadow-xl">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center text-cyan-300 shrink-0">
                      <Swords className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black font-['Cinzel'] text-cyan-300">{t.swordsCompartment}</h3>
                      <p className="text-xs text-slate-300">{t.swordsDesc}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    {INITIAL_SWORDS.slice(0, 4).map((sw) => (
                      <div key={sw.id} className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                        <span className="truncate text-slate-200 font-semibold">
                          {getLocalizedSwordName(language, sw.id, sw.uzName, sw.name)}
                        </span>
                        <span className="text-red-400 font-mono font-bold tabular-nums">+{sw.damage}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={handleOpenSwordsPack}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/25"
                  >
                    <Sword className="w-4 h-4" />
                    <span>{t.swordsPackBtn}</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setActiveCompartment('swords');
                    }}
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer flex items-center gap-1"
                  >
                    <span>{t.viewItems}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* COMPARTMENT 3: ANCIENT ARMORS + 50 GOLD ARMORS PACK */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/50 via-slate-950 to-slate-900 border-2 border-emerald-500/50 flex flex-col justify-between gap-4 shadow-xl">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center text-emerald-300 shrink-0">
                      <Shield className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black font-['Cinzel'] text-emerald-300">{t.armorsCompartment}</h3>
                      <p className="text-xs text-slate-300">{t.armorsDesc}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    {INITIAL_ARMORS.slice(0, 4).map((ar) => (
                      <div key={ar.id} className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                        <span className="truncate text-slate-200 font-semibold">
                          {getLocalizedArmorName(language, ar.id, ar.uzName, ar.name)}
                        </span>
                        <span className="text-blue-400 font-mono font-bold tabular-nums">+{ar.defense}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={handleOpenArmorsPack}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/25"
                  >
                    <Shield className="w-4 h-4" />
                    <span>{t.armorsPackBtn}</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setActiveCompartment('armors');
                    }}
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer flex items-center gap-1"
                  >
                    <span>{t.viewItems}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* COMPARTMENT 4: GREAT COMMANDERS + 250 GOLD COMMANDERS PACK */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-950/50 via-slate-950 to-slate-900 border-2 border-purple-500/50 flex flex-col justify-between gap-4 shadow-xl">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-400/60 flex items-center justify-center text-purple-300 shrink-0">
                      <Crown className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black font-['Cinzel'] text-purple-300">{t.commandersCompartment}</h3>
                      <p className="text-xs text-slate-300">{t.commandersDesc}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    {INITIAL_COMMANDERS.slice(0, 6).map((cmd) => (
                      <div key={cmd.id} className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2">
                        <span className="truncate text-slate-200 font-semibold">{cmd.name}</span>
                        <span className="text-[10px] font-mono text-purple-300 shrink-0">+{cmd.attackBonus}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={handleOpenCommandersPack}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-600 text-white font-black text-xs uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/25"
                  >
                    <Crown className="w-4 h-4" />
                    <span>{t.commandersPackBtn}</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setActiveCompartment('commanders');
                    }}
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer flex items-center gap-1"
                  >
                    <span>{t.viewItems}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* COMPARTMENT 5: TROOP UNIT TYPES UNLOCKED WITH DIAMONDS (1 Diamond = 10 Gold) */}
              <div className="md:col-span-2 p-5 rounded-2xl bg-gradient-to-br from-sky-950/55 via-slate-950 to-slate-900 border-2 border-sky-400/50 flex flex-col justify-between gap-4 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-sky-500/20 border border-sky-400/60 flex items-center justify-center text-sky-300 shrink-0">
                      <Gem className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black font-['Cinzel'] text-sky-300">{t.unitsCompartment}</h3>
                      <p className="text-xs text-slate-300">{t.unitsDesc}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleExchangeGoldForDiamonds(1)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-500/40 text-xs font-bold text-sky-300 cursor-pointer inline-flex items-center gap-1 tabular-nums"
                    >
                      {DIAMOND_TO_GOLD_RATE} <Coins className="w-3.5 h-3.5 text-amber-400" /> → +1{' '}
                      <Gem className="w-3.5 h-3.5 text-sky-400" />
                    </button>
                    <button
                      onClick={() => handleExchangeGoldForDiamonds(5)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-500/40 text-xs font-bold text-sky-300 cursor-pointer inline-flex items-center gap-1 tabular-nums"
                    >
                      {DIAMOND_TO_GOLD_RATE * 5} <Coins className="w-3.5 h-3.5 text-amber-400" /> → +5{' '}
                      <Gem className="w-3.5 h-3.5 text-sky-400" />
                    </button>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setActiveCompartment('units');
                      }}
                      className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-xs cursor-pointer flex items-center gap-1"
                    >
                      <Users className="w-4 h-4" />
                      <span>{t.viewItems}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
                  {TROOP_UNITS.map((unit) => {
                    const owned = profile.unlockedUnits.includes(unit.id);
                    return (
                      <button
                        key={unit.id}
                        onClick={() => {
                          sound.playClick();
                          setActiveCompartment('units');
                        }}
                        className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-sky-400/60 text-left cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <TroopUnitIcon unitId={unit.id} className="w-4 h-4 text-amber-300" />
                          <span className={`font-mono font-bold inline-flex items-center gap-0.5 tabular-nums ${owned ? 'text-emerald-400' : 'text-sky-300'}`}>
                            {owned ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <>
                                {unit.diamondCost}
                                <Gem className="w-3 h-3 text-sky-400" />
                              </>
                            )}
                          </span>
                        </div>
                        <div className="font-bold text-white truncate mt-1.5">
                          {getLocalizedUnitName(language, unit.id, unit.uzName, unit.name)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* DETAIL VIEW 1: MYSTERY PACK */}
          {activeCompartment === 'packs' && (
            <div className="flex flex-col items-center max-w-xl mx-auto text-center gap-6 py-4">
              <div className="relative">
                <div className="w-36 h-36 rounded-3xl bg-gradient-to-br from-amber-600/40 via-yellow-500/20 to-slate-900 border-2 border-amber-400/70 flex items-center justify-center text-amber-300 shadow-[0_0_40px_rgba(245,158,11,0.3)]">
                  <Gift className="w-16 h-16" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold font-['Cinzel'] text-white">{t.mysteryCompartment}</h3>
                <p className="text-sm text-slate-300 mt-2">{t.mysteryDesc}</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 w-full text-xs">
                <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-500/40">
                  <div className="font-black text-purple-300">1.5%</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.rateMythic.split('—')[1]}</div>
                </div>
                <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/40">
                  <div className="font-black text-cyan-300">7.5%</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.rateDiamondSteel.split('—')[1]}</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40">
                  <div className="font-black text-emerald-300">14%</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.rateRareArmor.split('—')[1]}</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-500/40">
                  <div className="font-black text-amber-300">78%</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{t.rateGold.split('—')[1]}</div>
                </div>
              </div>

              <button
                onClick={handleOpenMysteryPack}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-base uppercase tracking-wider flex items-center justify-center gap-3 cursor-pointer shadow-lg shadow-amber-500/30 active:scale-95"
              >
                <Sparkles className="w-5 h-5" />
                <span>{t.mysteryPackBtn}</span>
              </button>
            </div>
          )}

          {/* DETAIL VIEW 2: SWORDS */}
          {activeCompartment === 'swords' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-black font-['Cinzel'] text-lg text-cyan-300">{t.swordsCompartment}</h3>
                  <p className="text-xs text-slate-300">{t.swordsDesc}</p>
                </div>
                <button
                  onClick={handleOpenSwordsPack}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg inline-flex items-center gap-1.5"
                >
                  <Gift className="w-4 h-4" />
                  <span>{t.swordsPackBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {INITIAL_SWORDS.map((sword) => {
                  const isOwned = profile.inventory.includes(sword.id);
                  const isEquipped = profile.equippedSwordId === sword.id;

                  return (
                    <div
                      key={sword.id}
                      className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                        isEquipped
                          ? 'bg-cyan-950/40 border-cyan-400 shadow-md shadow-cyan-500/20'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0"
                              style={{ borderColor: sword.color, backgroundColor: `${sword.color}20`, color: sword.color }}
                            >
                              <Sword className="w-6 h-6" />
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-base">
                                {getLocalizedSwordName(language, sword.id, sword.uzName, sword.name)}
                              </h4>
                              <span
                                className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                                style={{ color: sword.color, backgroundColor: `${sword.color}25` }}
                              >
                                {sword.rarity}
                              </span>
                            </div>
                          </div>

                          <div className="px-3 py-1 bg-red-950/80 border border-red-500/50 rounded-lg text-red-300 font-mono font-bold text-sm tabular-nums">
                            +{sword.damage} {L(language, { uz: 'Zarar', en: 'DMG', ru: 'Урон', tr: 'Hasar', kk: 'Соққы', ar: 'ضرر' })}
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 mt-3">
                          {L(language, { uz: sword.description, en: sword.enDescription || sword.description })}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300 tabular-nums">
                          {sword.cost === 0 ? (
                            <span className="text-emerald-400">{t.freeStarter}</span>
                          ) : (
                            <>
                              <Coins className="w-4 h-4 text-amber-400" />
                              <span>{sword.cost} {t.gold}</span>
                            </>
                          )}
                        </div>

                        <button
                          onClick={() => handleSwordAction(sword)}
                          className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                            isEquipped
                              ? 'bg-cyan-500 text-slate-950 cursor-default'
                              : isOwned
                              ? 'bg-slate-700 hover:bg-slate-600 text-white'
                              : profile.gold >= sword.cost
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.equipped}</span>
                            </>
                          ) : isOwned ? (
                            <span>{t.equip}</span>
                          ) : (
                            <span>{t.buy}</span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DETAIL VIEW 3: ARMORS */}
          {activeCompartment === 'armors' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-black font-['Cinzel'] text-lg text-emerald-300">{t.armorsCompartment}</h3>
                  <p className="text-xs text-slate-300">{t.armorsDesc}</p>
                </div>
                <button
                  onClick={handleOpenArmorsPack}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg inline-flex items-center gap-1.5"
                >
                  <Gift className="w-4 h-4" />
                  <span>{t.armorsPackBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {INITIAL_ARMORS.map((armor) => {
                  const isOwned = profile.inventory.includes(armor.id);
                  const isEquipped = profile.equippedArmorId === armor.id;

                  return (
                    <div
                      key={armor.id}
                      className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                        isEquipped
                          ? 'bg-emerald-950/40 border-emerald-400 shadow-md shadow-emerald-500/20'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0"
                              style={{ borderColor: armor.color, backgroundColor: `${armor.color}20`, color: armor.color }}
                            >
                              <Shield className="w-6 h-6" />
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-base">
                                {getLocalizedArmorName(language, armor.id, armor.uzName, armor.name)}
                              </h4>
                              <span
                                className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                                style={{ color: armor.color, backgroundColor: `${armor.color}25` }}
                              >
                                {armor.rarity}
                              </span>
                            </div>
                          </div>

                          <div className="px-3 py-1 bg-blue-950/80 border border-blue-500/50 rounded-lg text-blue-300 font-mono font-bold text-sm tabular-nums">
                            +{armor.defense} {L(language, { uz: 'Himoya', en: 'DEF', ru: 'Защита', tr: 'Zırh', kk: 'Қорғ.', ar: 'دفاع' })}
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 mt-3">
                          {L(language, { uz: armor.description, en: armor.enDescription || armor.description })}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300 tabular-nums">
                          {armor.cost === 0 || isOwned ? (
                            <span className="text-emerald-400">{isOwned ? t.owned : t.freeStarter}</span>
                          ) : (
                            <>
                              <Coins className="w-4 h-4 text-amber-400" />
                              <span>{armor.cost} {t.gold}</span>
                            </>
                          )}
                        </div>

                        <button
                          onClick={() => handleArmorAction(armor)}
                          className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                            isEquipped
                              ? 'bg-emerald-500 text-slate-950 cursor-default'
                              : isOwned
                              ? 'bg-slate-700 hover:bg-slate-600 text-white'
                              : profile.gold >= armor.cost
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.equipped}</span>
                            </>
                          ) : isOwned ? (
                            <span>{t.wear}</span>
                          ) : (
                            <span>{t.buy}</span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DETAIL VIEW 4: GREAT COMMANDERS */}
          {activeCompartment === 'commanders' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-black font-['Cinzel'] text-lg text-purple-300">{t.commandersCompartment}</h3>
                  <p className="text-xs text-slate-300">{t.commandersDesc}</p>
                </div>
                <button
                  onClick={handleOpenCommandersPack}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-600 text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg inline-flex items-center gap-1.5"
                >
                  <Crown className="w-4 h-4" />
                  <span>{t.commandersPackBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {INITIAL_COMMANDERS.map((cmd) => {
                  const isOwned = profile.inventory.includes(cmd.id);
                  const isEquipped = profile.equippedCommanderId === cmd.id;

                  return (
                    <div
                      key={cmd.id}
                      className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                        isEquipped
                          ? 'bg-purple-950/40 border-purple-400 shadow-md shadow-purple-500/20'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-900 to-slate-900 border border-purple-500/40 flex items-center justify-center text-amber-300 shadow-inner shrink-0">
                            <Crown className="w-7 h-7" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-base">{cmd.name}</h4>
                            <p className="text-xs text-purple-300 font-semibold">
                              {L(language, { uz: cmd.title, en: cmd.enTitle || cmd.title })}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 mt-3">
                          {L(language, { uz: cmd.lore, en: cmd.enLore || cmd.lore })}
                        </p>

                        <div className="grid grid-cols-3 gap-2 mt-3 text-center tabular-nums">
                          <div className="p-1.5 rounded-lg bg-red-950/50 border border-red-500/30 text-xs">
                            <span className="text-slate-400 text-[10px] block">
                              {L(language, { uz: 'Hujum', en: 'ATK', ru: 'Атака', tr: 'Saldırı', kk: 'Шабуыл', ar: 'هجوم' })}
                            </span>
                            <span className="font-bold text-red-300">+{cmd.attackBonus}%</span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-blue-950/50 border border-blue-500/30 text-xs">
                            <span className="text-slate-400 text-[10px] block">
                              {L(language, { uz: 'Himoya', en: 'DEF', ru: 'Защита', tr: 'Savunma', kk: 'Қорғ.', ar: 'دفاع' })}
                            </span>
                            <span className="font-bold text-blue-300">+{cmd.defenseBonus}%</span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-emerald-950/50 border border-emerald-500/30 text-xs">
                            <span className="text-slate-400 text-[10px] block">
                              {L(language, { uz: 'Tezlik', en: 'SPD', ru: 'Скор.', tr: 'Hız', kk: 'Жылд.', ar: 'سرعة' })}
                            </span>
                            <span className="font-bold text-emerald-300">+{cmd.speedBonus}%</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="text-sm font-bold text-amber-300 inline-flex items-center gap-1.5 tabular-nums">
                          {cmd.cost === 0 || isOwned ? (
                            <span className="text-emerald-400">{isOwned ? t.owned : t.freeStarter}</span>
                          ) : (
                            <>
                              <Coins className="w-4 h-4 text-amber-400" />
                              <span>{cmd.cost} {t.gold}</span>
                            </>
                          )}
                        </div>

                        <button
                          onClick={() => handleCommanderAction(cmd)}
                          className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                            isEquipped
                              ? 'bg-purple-500 text-slate-950 cursor-default'
                              : isOwned
                              ? 'bg-slate-700 hover:bg-slate-600 text-white'
                              : profile.gold >= cmd.cost
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.selectedCommander}</span>
                            </>
                          ) : isOwned ? (
                            <span>{t.select}</span>
                          ) : (
                            <span>{t.recruit}</span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DETAIL VIEW 5: DIAMOND TROOP UNITS */}
          {activeCompartment === 'units' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-sky-950/40 border border-sky-500/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-black font-['Cinzel'] text-lg text-sky-300">{t.exchangeTitle}</h3>
                  <p className="text-xs text-slate-300">{t.exchangeSub}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleExchangeGoldForDiamonds(1)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-400/40 text-xs font-bold text-sky-300 cursor-pointer inline-flex items-center gap-1 tabular-nums"
                  >
                    {DIAMOND_TO_GOLD_RATE} <Coins className="w-3.5 h-3.5 text-amber-400" /> → +1{' '}
                    <Gem className="w-3.5 h-3.5 text-sky-400" />
                  </button>
                  <button
                    onClick={() => handleExchangeGoldForDiamonds(5)}
                    className="px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-xs cursor-pointer inline-flex items-center gap-1 tabular-nums"
                  >
                    {DIAMOND_TO_GOLD_RATE * 5} <Coins className="w-3.5 h-3.5 text-slate-900" /> → +5{' '}
                    <Gem className="w-3.5 h-3.5 text-slate-900" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TROOP_UNITS.map((unit) => {
                  const isOwned = profile.unlockedUnits.includes(unit.id);
                  const isSelected = profile.selectedUnitType === unit.id;

                  return (
                    <div
                      key={unit.id}
                      className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-sky-950/45 border-sky-400 shadow-md shadow-sky-500/20'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0"
                              style={{ borderColor: unit.color, backgroundColor: `${unit.color}25` }}
                            >
                              <TroopUnitIcon unitId={unit.id} className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-base">
                                {getLocalizedUnitName(language, unit.id, unit.uzName, unit.name)}
                              </h4>
                              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                                {L(language, {
                                  uz: `Jon ${unit.hp} · Zarba ${unit.damage} · ${unit.squadSize} ta`,
                                  en: `HP ${unit.hp} · DMG ${unit.damage} · ${unit.squadSize}x`,
                                  ru: `HP ${unit.hp} · Урон ${unit.damage} · ${unit.squadSize}x`,
                                  tr: `Can ${unit.hp} · Hasar ${unit.damage} · ${unit.squadSize}x`,
                                  kk: `HP ${unit.hp} · Соққы ${unit.damage} · ${unit.squadSize}x`,
                                  ar: `صحة ${unit.hp} · ضرر ${unit.damage} · ${unit.squadSize}x`,
                                })}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 font-mono font-bold text-sm text-sky-300 tabular-nums">
                            <Gem className="w-4 h-4 text-sky-400" />
                            <span>{unit.diamondCost === 0 ? t.freeStarter : unit.diamondCost}</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 mt-3">
                          {L(language, { uz: unit.description, en: unit.enDescription })}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 font-mono inline-flex items-center gap-1 tabular-nums">
                          {unit.diamondCost > 0 ? (
                            <>
                              ≈ {unit.diamondCost * DIAMOND_TO_GOLD_RATE} <Coins className="w-3.5 h-3.5 text-amber-400" />
                            </>
                          ) : (
                            t.freeStarter
                          )}
                        </span>

                        <button
                          onClick={() => handleUnitAction(unit)}
                          className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-sky-400 text-slate-950 cursor-default'
                              : isOwned
                              ? 'bg-slate-700 hover:bg-slate-600 text-white'
                              : profile.diamonds >= unit.diamondCost
                              ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.equipped}</span>
                            </>
                          ) : isOwned ? (
                            <span>{t.select}</span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              {t.buy} ({unit.diamondCost} <Gem className="w-3.5 h-3.5" />)
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
