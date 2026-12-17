import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Language, L, getT } from '../utils/i18n';
import { sound } from '../utils/audio';
import { X, Crosshair, RotateCcw, Coins, Flame, Flag, Check } from 'lucide-react';

interface MiniGameModalProps {
  dailyPlaysUsed: number;
  dailyLimit: number;
  language: Language;
  onCompleteRound: (hits: number, earnedGold: number) => void;
  onClose: () => void;
}

type ShipClass = 'sloop' | 'galleon' | 'dreadnought';

interface ShipTarget {
  id: number;
  shipClass: ShipClass;
  nameUz: string;
  nameEn: string;
  x: number;
  y: number;
  vx: number;
  width: number;
  height: number;
  sunk: boolean;
  sinkProgress: number;
  sailColor: string;
  trimColor: string;
}

interface Cannonball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
}

interface SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  gravity: number;
}

interface WaterRipple {
  x: number;
  y: number;
  rx: number;
  ry: number;
  life: number;
  maxLife: number;
}

interface CannonFlagPreset {
  id: string;
  labelUz: string;
  labelEn: string;
  emoji: string;
}

interface CustomCannonFlag {
  flagId: string;
  customBg: string;
  customAccent: string;
  customSymbol: string;
}

const CANNON_FLAG_STORAGE_KEY = 'imperiya_cannon_flag_v1';

const CANNON_FLAGS: CannonFlagPreset[] = [
  { id: 'uz', labelUz: "O'zbekiston", labelEn: 'Uzbekistan', emoji: '🇺🇿' },
  { id: 'tr', labelUz: 'Turkiya', labelEn: 'Turkey', emoji: '🇹🇷' },
  { id: 'az', labelUz: 'Ozarbayjon', labelEn: 'Azerbaijan', emoji: '🇦🇿' },
  { id: 'kg', labelUz: "Qirg'iziston", labelEn: 'Kyrgyzstan', emoji: '🇰🇬' },
  { id: 'tj', labelUz: 'Tojikiston', labelEn: 'Tajikistan', emoji: '🇹🇯' },
  { id: 'tm', labelUz: 'Turkmaniston', labelEn: 'Turkmenistan', emoji: '🇹🇲' },
  { id: 'empire', labelUz: 'Imperiya', labelEn: 'Imperial', emoji: '👑' },
  { id: 'pirate', labelUz: 'Qaroqchi', labelEn: 'Corsair', emoji: '🏴‍☠️' },
  { id: 'us', labelUz: 'AQSH', labelEn: 'USA', emoji: '🇺🇸' },
  { id: 'gb', labelUz: 'Britaniya', labelEn: 'UK', emoji: '🇬🇧' },
  { id: 'de', labelUz: 'Germaniya', labelEn: 'Germany', emoji: '🇩🇪' },
  { id: 'fr', labelUz: 'Fransiya', labelEn: 'France', emoji: '🇫🇷' },
  { id: 'jp', labelUz: 'Yaponiya', labelEn: 'Japan', emoji: '🇯🇵' },
  { id: 'sa', labelUz: 'Saudiya', labelEn: 'Saudi', emoji: '🇸🇦' },
  { id: 'kr', labelUz: 'Koreya', labelEn: 'South Korea', emoji: '🇰🇷' },
  { id: 'br', labelUz: 'Braziliya', labelEn: 'Brazil', emoji: '🇧🇷' },
  { id: 'kz', labelUz: "Qozog'iston", labelEn: 'Kazakhstan', emoji: '🇰🇿' },
  { id: 'custom', labelUz: 'Istalgan', labelEn: 'Custom', emoji: '🏳️' },
];

function loadSavedCannonFlag(): CustomCannonFlag {
  try {
    const raw = localStorage.getItem(CANNON_FLAG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        flagId: typeof parsed.flagId === 'string' ? parsed.flagId : 'uz',
        customBg: typeof parsed.customBg === 'string' ? parsed.customBg : '#b91c1c',
        customAccent: typeof parsed.customAccent === 'string' ? parsed.customAccent : '#facc15',
        customSymbol: typeof parsed.customSymbol === 'string' && parsed.customSymbol.trim() ? parsed.customSymbol : '🦅',
      };
    }
  } catch {
    // ignore storage errors
  }
  return { flagId: 'uz', customBg: '#b91c1c', customAccent: '#facc15', customSymbol: '🦅' };
}

const CANNON_X = 95;
const CANNON_Y = 295;
const GRAVITY = 420;

export const MiniGameModal: React.FC<MiniGameModalProps> = ({
  dailyPlaysUsed,
  dailyLimit,
  language,
  onCompleteRound,
  onClose,
}) => {
  const t = getT(language);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [angleDeg, setAngleDeg] = useState(42);
  const [powerPct, setPowerPct] = useState(72);
  const [ammoLeft, setAmmoLeft] = useState(3);
  const [hits, setHits] = useState(0);
  const [roundState, setRoundState] = useState<'ready' | 'firing' | 'finished'>('ready');
  const [lastReward, setLastReward] = useState<number>(0);
  const [flagConfig, setFlagConfig] = useState<CustomCannonFlag>(loadSavedCannonFlag);
  const [showFlagPicker, setShowFlagPicker] = useState(false);

  const shipsRef = useRef<ShipTarget[]>([]);
  const ballRef = useRef<Cannonball | null>(null);
  const particlesRef = useRef<SplashParticle[]>([]);
  const ripplesRef = useRef<WaterRipple[]>([]);
  const ammoRef = useRef(3);
  const hitsRef = useRef(0);
  const roundFinishedRef = useRef(false);
  const recoilRef = useRef(0);
  const muzzleFlashRef = useRef(0);
  const flagConfigRef = useRef<CustomCannonFlag>(flagConfig);

  useEffect(() => {
    flagConfigRef.current = flagConfig;
    try {
      localStorage.setItem(CANNON_FLAG_STORAGE_KEY, JSON.stringify(flagConfig));
    } catch {
      // ignore storage errors
    }
  }, [flagConfig]);

  const playsRemaining = Math.max(0, dailyLimit - dailyPlaysUsed);

  const initRound = useCallback(() => {
    shipsRef.current = [
      {
        id: 1,
        shipClass: 'galleon',
        nameUz: 'Imperiya Galleoni',
        nameEn: 'Imperial Galleon',
        x: 360,
        y: 320,
        vx: 44,
        width: 108,
        height: 62,
        sunk: false,
        sinkProgress: 0,
        sailColor: '#dc2626',
        trimColor: '#fbbf24',
      },
      {
        id: 2,
        shipClass: 'sloop',
        nameUz: 'Tezkor Qaroqchi Kemasi',
        nameEn: 'Corsair Brigantine',
        x: 550,
        y: 288,
        vx: -62,
        width: 88,
        height: 52,
        sunk: false,
        sinkProgress: 0,
        sailColor: '#ea580c',
        trimColor: '#fed7aa',
      },
      {
        id: 3,
        shipClass: 'dreadnought',
        nameUz: 'Zirhli Flagman',
        nameEn: 'Royal Dreadnought',
        x: 715,
        y: 264,
        vx: 56,
        width: 102,
        height: 58,
        sunk: false,
        sinkProgress: 0,
        sailColor: '#7c3aed',
        trimColor: '#fde047',
      },
    ];
    ballRef.current = null;
    particlesRef.current = [];
    ripplesRef.current = [];
    ammoRef.current = 3;
    hitsRef.current = 0;
    roundFinishedRef.current = false;
    setAmmoLeft(3);
    setHits(0);
    setLastReward(0);
    setRoundState('ready');
  }, []);

  useEffect(() => {
    initRound();
  }, [initRound]);

  const computeReward = (hitCount: number) => {
    if (hitCount >= 3) return 5;
    if (hitCount === 2) return 3;
    if (hitCount === 1) return 1;
    return 0;
  };

  const fireCannon = useCallback(() => {
    if (playsRemaining <= 0) return;
    if (ballRef.current || ammoRef.current <= 0 || roundFinishedRef.current) return;

    sound.playCannon();
    const rad = (angleDeg * Math.PI) / 180;
    const speed = 360 + (powerPct / 100) * 440;
    const barrelLen = 48;

    const startX = CANNON_X + Math.cos(rad) * barrelLen;
    const startY = CANNON_Y - Math.sin(rad) * barrelLen;

    recoilRef.current = 15;
    muzzleFlashRef.current = 0.24;

    ballRef.current = {
      x: startX,
      y: startY,
      vx: Math.cos(rad) * speed,
      vy: -Math.sin(rad) * speed,
      trail: [],
    };

    for (let i = 0; i < 20; i++) {
      particlesRef.current.push({
        x: startX,
        y: startY,
        vx: Math.cos(rad + (Math.random() - 0.5) * 0.72) * (60 + Math.random() * 125),
        vy: -Math.sin(rad + (Math.random() - 0.5) * 0.72) * (60 + Math.random() * 125),
        life: 0.58,
        maxLife: 0.58,
        color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#fb923c' : '#e2e8f0',
        size: 5 + Math.random() * 6.5,
        gravity: -18,
      });
    }

    ammoRef.current -= 1;
    setAmmoLeft(ammoRef.current);
    setRoundState('firing');
  }, [angleDeg, powerPct, playsRemaining]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        fireCannon();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fireCannon]);

  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const spawnWaterSplash = (sx: number, sy: number) => {
      sound.playWaterSplash();
      const clampedX = Math.max(190, Math.min(820, sx));
      const splashY = Math.max(270, Math.min(350, sy));

      for (let i = 0; i < 24; i++) {
        particlesRef.current.push({
          x: clampedX + (Math.random() - 0.5) * 16,
          y: splashY,
          vx: (Math.random() - 0.5) * 185,
          vy: -105 - Math.random() * 200,
          life: 0.72 + Math.random() * 0.25,
          maxLife: 0.9,
          color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#bae6fd' : '#38bdf8',
          size: 3 + Math.random() * 4.5,
          gravity: 300,
        });
      }

      for (let r = 0; r < 3; r++) {
        ripplesRef.current.push({
          x: clampedX,
          y: splashY + 5,
          rx: 6 + r * 7,
          ry: 2.5 + r * 2,
          life: 0.9 - r * 0.12,
          maxLife: 0.9 - r * 0.12,
        });
      }
    };

    const drawDetailedWarship = (
      ctx: CanvasRenderingContext2D,
      ship: ShipTarget,
      elapsed: number,
      bobY: number
    ) => {
      const dir = ship.vx >= 0 ? 1 : -1;
      const sx = ship.x;
      const sy = ship.y + bobY;
      const w = ship.width;
      const h = ship.height;

      // Wake foam behind ship stern
      if (!ship.sunk) {
        ctx.save();
        for (let k = 1; k <= 5; k++) {
          const wx = sx - dir * (w * 0.42 + k * 14);
          const wy = sy + 14 + Math.sin(elapsed * 6 + k + ship.id) * 2;
          ctx.fillStyle = `rgba(224, 242, 254, ${0.42 - k * 0.07})`;
          ctx.beginPath();
          ctx.ellipse(wx, wy, 9 - k * 1.1, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(sx, sy);
      if (ship.sunk) {
        ctx.rotate(dir * ship.sinkProgress * 0.48);
      }
      ctx.scale(dir, 1);

      const halfW = w / 2;

      // 1. Curved Wooden Hull + Iron Plating (Dreadnought)
      const hullGrad = ctx.createLinearGradient(0, -10, 0, 22);
      hullGrad.addColorStop(0, ship.shipClass === 'dreadnought' ? '#475569' : '#7c3f1d');
      hullGrad.addColorStop(0.55, ship.shipClass === 'dreadnought' ? '#1e293b' : '#5c2d12');
      hullGrad.addColorStop(1, '#291509');
      ctx.fillStyle = hullGrad;

      ctx.beginPath();
      ctx.moveTo(-halfW, -6); // stern top
      ctx.lineTo(-halfW + 10, -6);
      ctx.lineTo(-halfW + 14, 0);
      ctx.lineTo(halfW - 18, 0);
      ctx.lineTo(halfW + 6, -7); // prow peak
      ctx.quadraticCurveTo(halfW + 2, 12, halfW * 0.68, 20);
      ctx.lineTo(-halfW * 0.72, 20);
      ctx.quadraticCurveTo(-halfW * 0.96, 10, -halfW, -6);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = ship.trimColor;
      ctx.lineWidth = ship.shipClass === 'dreadnought' ? 2.2 : 1.5;
      ctx.stroke();

      // Golden Bowsprit Spear (+ Iron Ram on Dreadnought)
      ctx.strokeStyle = ship.shipClass === 'dreadnought' ? '#cbd5e1' : '#92400e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(halfW - 2, -4);
      ctx.lineTo(halfW + 22, -16);
      ctx.stroke();
      if (ship.shipClass === 'dreadnought') {
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(halfW + 2, 7);
        ctx.lineTo(halfW + 18, 9);
        ctx.lineTo(halfW + 1, 14);
        ctx.closePath();
        ctx.fill();
      }

      // Stern Castle Cabin & Illuminated Windows + Stern Lantern
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-halfW + 2, -15, 22, 10);
      ctx.strokeStyle = ship.trimColor;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-halfW + 2, -15, 22, 10);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-halfW + 6, -12, 4, 4);
      ctx.fillRect(-halfW + 13, -12, 4, 4);
      // Hanging lantern
      ctx.beginPath();
      ctx.arc(-halfW - 2, -12, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.95)';
      ctx.fill();

      // Cannon Gunports along hull
      const portCount = ship.shipClass === 'sloop' ? 3 : 4;
      for (let p = 0; p < portCount; p++) {
        const px = -halfW * 0.35 + p * 17;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px, 4, 6, 5);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px + 1.5, 5.5, 3, 2);
      }

      // 2. Rigging Ropes (Shrouds)
      const mainMastX = ship.shipClass === 'sloop' ? 4 : -4;
      const foreMastX = ship.shipClass === 'sloop' ? null : 24;

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mainMastX, -h);
      ctx.lineTo(-halfW + 4, -8);
      ctx.moveTo(mainMastX, -h);
      ctx.lineTo(halfW + 18, -14);
      if (foreMastX !== null) {
        ctx.moveTo(foreMastX, -h * 0.8);
        ctx.lineTo(halfW + 20, -15);
      }
      ctx.stroke();

      // Helper for Mast + Billowing Curved Sail + Crest
      const drawMastAndSail = (mx: number, mastH: number, sailW: number, hasTopSail: boolean) => {
        ctx.fillStyle = '#3f220e';
        ctx.fillRect(mx - 2.5, -mastH, 5, mastH);

        // Crow's Nest
        ctx.fillStyle = '#78350f';
        ctx.fillRect(mx - 6, -mastH + 14, 12, 3.5);

        // Main Billowing Sail
        const windRipple = Math.sin(elapsed * 4.5 + ship.id + mx) * 2.5;
        const sailGrad = ctx.createLinearGradient(mx - sailW * 0.5, -mastH + 16, mx + sailW, -6);
        sailGrad.addColorStop(0, '#fef9c3');
        sailGrad.addColorStop(0.7, '#fde68a');
        sailGrad.addColorStop(1, '#d6d3d1');

        ctx.fillStyle = sailGrad;
        ctx.beginPath();
        ctx.moveTo(mx - 4, -mastH + 17);
        ctx.lineTo(mx + 6, -mastH + 17);
        ctx.quadraticCurveTo(mx + sailW * 0.85 + windRipple, -mastH * 0.5, mx + 8, -7);
        ctx.lineTo(mx - sailW * 0.48, -9);
        ctx.quadraticCurveTo(mx + 4, -mastH * 0.5, mx - 4, -mastH + 17);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Colored Emblem Stripe on Sail
        ctx.fillStyle = ship.sailColor;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.arc(mx + 5, -mastH * 0.52, sailW * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Topsail
        if (hasTopSail) {
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath();
          ctx.moveTo(mx - 3, -mastH + 3);
          ctx.lineTo(mx + 4, -mastH + 3);
          ctx.quadraticCurveTo(mx + sailW * 0.5 + windRipple * 0.7, -mastH + 9, mx + 5, -mastH + 15);
          ctx.lineTo(mx - sailW * 0.3, -mastH + 15);
          ctx.closePath();
          ctx.fill();
        }
      };

      drawMastAndSail(mainMastX, h, w * 0.34, ship.shipClass !== 'sloop');
      if (foreMastX !== null) {
        drawMastAndSail(foreMastX, h * 0.8, w * 0.26, ship.shipClass === 'dreadnought');
      }

      // Bow Jib Sail
      ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
      ctx.beginPath();
      ctx.moveTo(foreMastX ?? mainMastX, -h * 0.72);
      ctx.lineTo(halfW + 19, -15);
      ctx.lineTo(halfW - 4, -5);
      ctx.closePath();
      ctx.fill();

      // Animated Fluttering Faction Pennant Flag at Masthead
      const waveY = Math.sin(elapsed * 8 + ship.id) * 2.5;
      ctx.fillStyle = ship.sailColor;
      ctx.beginPath();
      ctx.moveTo(mainMastX, -h);
      ctx.lineTo(mainMastX - 22, -h + 4 + waveY);
      ctx.lineTo(mainMastX - 18, -h + 9 + waveY * 0.6);
      ctx.lineTo(mainMastX, -h + 10);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const elapsed = now / 1000;

      // 1. Sunset Harbor Sky + Drifting Clouds + Gliding Seabirds
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 270);
      skyGrad.addColorStop(0, '#091124');
      skyGrad.addColorStop(0.5, '#1e3a5f');
      skyGrad.addColorStop(0.85, '#c2410c');
      skyGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, 270);

      // Sun Disc + Halo
      const sunGlow = ctx.createRadialGradient(670, 175, 12, 670, 175, 85);
      sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      sunGlow.addColorStop(0.45, 'rgba(251, 146, 60, 0.4)');
      sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(670, 175, 85, 0, Math.PI * 2);
      ctx.fill();

      // Gliding Silhouetted Seabirds
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.lineWidth = 1.8;
      for (let b = 0; b < 5; b++) {
        const bx = ((elapsed * (22 + b * 4) + b * 165) % (W + 60)) - 30;
        const by = 68 + b * 22 + Math.sin(elapsed * 2 + b) * 6;
        const flap = Math.sin(elapsed * 7 + b * 1.4) * 4;
        ctx.beginPath();
        ctx.moveTo(bx - 8, by + flap);
        ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 4, bx + 8, by + flap);
        ctx.stroke();
      }

      // 2. Ocean Layers + Shimmering Golden Sun Reflection
      const seaGrad = ctx.createLinearGradient(0, 250, 0, H);
      seaGrad.addColorStop(0, '#0c4a6e');
      seaGrad.addColorStop(0.5, '#075985');
      seaGrad.addColorStop(1, '#082f49');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, 250, W, H - 250);

      // Sun shimmer bars on sea
      for (let s = 0; s < 10; s++) {
        const ry = 258 + s * 11;
        const rw = 52 - s * 3 + Math.sin(elapsed * 4 + s) * 8;
        ctx.fillStyle = `rgba(253, 224, 71, ${0.28 - s * 0.02})`;
        ctx.fillRect(670 - rw / 2 + Math.sin(elapsed * 2 + s) * 6, ry, rw, 2.5);
      }

      // Water surface ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.rx += 62 * dt;
        rp.ry += 18 * dt;
        rp.life -= dt;
        if (rp.life <= 0) {
          ripplesRef.current.splice(i, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(0, rp.life / rp.maxLife);
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.rx, rp.ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Update & Draw Detailed Warships
      shipsRef.current.forEach((ship) => {
        if (!ship.sunk) {
          ship.x += ship.vx * dt;
          if (ship.x < 265) {
            ship.x = 265;
            ship.vx = Math.abs(ship.vx);
          } else if (ship.x > W - 75) {
            ship.x = W - 75;
            ship.vx = -Math.abs(ship.vx);
          }
        } else if (ship.sinkProgress < 1) {
          ship.sinkProgress = Math.min(1, ship.sinkProgress + dt * 0.65);
          // Smoke rising from burning sinking ship
          if (Math.random() < 0.35) {
            particlesRef.current.push({
              x: ship.x + (Math.random() - 0.5) * 25,
              y: ship.y - 10 + ship.sinkProgress * 28,
              vx: (Math.random() - 0.5) * 20,
              vy: -45 - Math.random() * 35,
              life: 0.7,
              maxLife: 0.7,
              color: Math.random() > 0.3 ? 'rgba(71, 85, 105, 0.8)' : '#f97316',
              size: 4 + Math.random() * 5,
              gravity: -10,
            });
          }
        }

        if (ship.sinkProgress >= 1) return;

        const bobY = Math.sin(elapsed * 3.1 + ship.id) * 3.2 + ship.sinkProgress * 48;
        drawDetailedWarship(ctx, ship, elapsed, bobY);
      });

      // Animated foreground waves
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.24)';
      ctx.lineWidth = 2;
      for (let row = 0; row < 4; row++) {
        const wy = 278 + row * 32;
        ctx.beginPath();
        for (let wx = 0; wx <= W; wx += 24) {
          const yOff = Math.sin(wx * 0.032 + elapsed * 3.2 + row) * 4;
          if (wx === 0) ctx.moveTo(wx, wy + yOff);
          else ctx.lineTo(wx, wy + yOff);
        }
        ctx.stroke();
      }

      // Damp cannon recoil & muzzle flash timers
      recoilRef.current = Math.max(0, recoilRef.current - dt * 42);
      muzzleFlashRef.current = Math.max(0, muzzleFlashRef.current - dt);

      // 3. Fortified Coastal Stone Bastion, Banner, Cannonball Pyramid & Imperial Bronze Cannon
      const wallGrad = ctx.createLinearGradient(0, 275, 175, H);
      wallGrad.addColorStop(0, '#475569');
      wallGrad.addColorStop(0.5, '#334155');
      wallGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = wallGrad;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 286);
      ctx.lineTo(155, 312);
      ctx.lineTo(178, H);
      ctx.closePath();
      ctx.fill();

      // Masonry brick grooves
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 1.5;
      for (let row = 0; row < 4; row++) {
        const yRow = 315 + row * 16;
        ctx.beginPath();
        ctx.moveTo(0, yRow);
        ctx.lineTo(156, yRow + 5);
        ctx.stroke();
      }

      // Timber gun deck + Rear Stone Merlon
      ctx.fillStyle = '#5c3317';
      ctx.fillRect(6, 304, 146, 12);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(4, 266, 26, 40);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.strokeRect(4, 266, 26, 40);

      // Fortress Customizable Flag on Left Parapet
      ctx.fillStyle = '#78350f';
      ctx.fillRect(15, 212, 3.5, 55);
      // Golden flagpole finial
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(16.75, 211, 3.2, 0, Math.PI * 2);
      ctx.fill();

      const drawFortressFlag = (cfg: CustomCannonFlag) => {
        const fx = 18.5;
        const fy = 215;
        const fw = 50;
        const fh = 29;
        const slices = 10;
        const sw = fw / slices;

        const waveOffset = (i: number) => Math.sin(elapsed * 6.5 - i * 0.55) * (i / slices) * 3.8;

        ctx.save();
        // Clip into waving banner silhouette
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        for (let i = 1; i <= slices; i++) {
          ctx.lineTo(fx + i * sw, fy + waveOffset(i));
        }
        for (let i = slices; i >= 0; i--) {
          ctx.lineTo(fx + i * sw, fy + fh + waveOffset(i));
        }
        ctx.closePath();
        ctx.clip();

        const fillHorizStripes = (stripes: { color: string; ratio: number }[]) => {
          let curY = fy - 4;
          const totalH = fh + 8;
          for (const st of stripes) {
            const h = totalH * st.ratio;
            ctx.fillStyle = st.color;
            ctx.fillRect(fx, curY, fw, h + 1);
            curY += h;
          }
        };

        const fillVertStripes = (colors: string[]) => {
          const w = fw / colors.length;
          colors.forEach((c, idx) => {
            ctx.fillStyle = c;
            ctx.fillRect(fx + idx * w, fy - 4, w + 1, fh + 8);
          });
        };

        const midWave = waveOffset(5);

        switch (cfg.flagId) {
          case 'uz': {
            fillHorizStripes([
              { color: '#0099b5', ratio: 0.31 },
              { color: '#ce1126', ratio: 0.04 },
              { color: '#ffffff', ratio: 0.30 },
              { color: '#ce1126', ratio: 0.04 },
              { color: '#1eb53a', ratio: 0.31 },
            ]);
            // Crescent + stars
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(fx + 9.5, fy + 5.5, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0099b5';
            ctx.beginPath();
            ctx.arc(fx + 10.8, fy + 5.5, 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            for (const [sx, sy] of [
              [14, 4.5],
              [17.5, 4.5],
              [14, 7.2],
              [17.5, 7.2],
              [21, 7.2],
            ]) {
              ctx.fillRect(fx + sx, fy + sy, 1.3, 1.3);
            }
            break;
          }
          case 'tr': {
            ctx.fillStyle = '#e30a17';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(fx + 19, fy + fh / 2 + midWave * 0.5, 6.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e30a17';
            ctx.beginPath();
            ctx.arc(fx + 21.2, fy + fh / 2 + midWave * 0.5, 5.0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(fx + 28.5, fy + fh / 2 + midWave * 0.5, 2.2, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'az': {
            fillHorizStripes([
              { color: '#00b5e2', ratio: 0.333 },
              { color: '#ef3340', ratio: 0.334 },
              { color: '#509e2f', ratio: 0.333 },
            ]);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(fx + 24, fy + fh / 2 + midWave * 0.5, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ef3340';
            ctx.beginPath();
            ctx.arc(fx + 25.5, fy + fh / 2 + midWave * 0.5, 3.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(fx + 29.5, fy + fh / 2 + midWave * 0.5, 1.5, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'kg': {
            ctx.fillStyle = '#e8112d';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.strokeStyle = '#ffef00';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(fx + fw / 2, fy + fh / 2 + midWave * 0.5, 6.2, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
          case 'tj': {
            fillHorizStripes([
              { color: '#cc0000', ratio: 0.28 },
              { color: '#ffffff', ratio: 0.44 },
              { color: '#006600', ratio: 0.28 },
            ]);
            ctx.fillStyle = '#f8c300';
            ctx.fillRect(fx + 21, fy + fh / 2 - 2 + midWave * 0.5, 8, 4.5);
            break;
          }
          case 'tm': {
            ctx.fillStyle = '#00843d';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#d22630';
            ctx.fillRect(fx + 5, fy - 4, 8, fh + 8);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(fx + 21, fy + 8, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#00843d';
            ctx.beginPath();
            ctx.arc(fx + 22.5, fy + 8.5, 3, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'us': {
            const stripeH = (fh + 4) / 7;
            for (let s = 0; s < 7; s++) {
              ctx.fillStyle = s % 2 === 0 ? '#b22234' : '#ffffff';
              ctx.fillRect(fx, fy - 2 + s * stripeH, fw, stripeH + 0.5);
            }
            ctx.fillStyle = '#3c3b6e';
            ctx.fillRect(fx, fy - 2, 22, fh * 0.56);
            ctx.fillStyle = '#ffffff';
            for (let rx = 0; rx < 3; rx++) {
              for (let ry = 0; ry < 2; ry++) {
                ctx.fillRect(fx + 4 + rx * 6, fy + 3 + ry * 5.5, 2, 2);
              }
            }
            break;
          }
          case 'gb': {
            ctx.fillStyle = '#012169';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(fx, fy);
            ctx.lineTo(fx + fw, fy + fh);
            ctx.moveTo(fx + fw, fy);
            ctx.lineTo(fx, fy + fh);
            ctx.stroke();
            ctx.strokeStyle = '#c8102e';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(fx + fw / 2 - 4, fy - 4, 8, fh + 8);
            ctx.fillRect(fx, fy + fh / 2 - 4 + midWave * 0.4, fw, 8);
            ctx.fillStyle = '#c8102e';
            ctx.fillRect(fx + fw / 2 - 2.3, fy - 4, 4.6, fh + 8);
            ctx.fillRect(fx, fy + fh / 2 - 2.3 + midWave * 0.4, fw, 4.6);
            break;
          }
          case 'de': {
            fillHorizStripes([
              { color: '#000000', ratio: 0.333 },
              { color: '#dd0000', ratio: 0.334 },
              { color: '#ffce00', ratio: 0.333 },
            ]);
            break;
          }
          case 'fr': {
            fillVertStripes(['#002395', '#ffffff', '#ed2939']);
            break;
          }
          case 'jp': {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#bc002d';
            ctx.beginPath();
            ctx.arc(fx + fw / 2, fy + fh / 2 + midWave * 0.5, 7, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'sa': {
            ctx.fillStyle = '#006c35';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(fx + 10, fy + 10 + midWave * 0.5, 30, 3);
            ctx.fillRect(fx + 14, fy + 18 + midWave * 0.5, 22, 2.2);
            break;
          }
          case 'kr': {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#cd2e3a';
            ctx.beginPath();
            ctx.arc(fx + fw / 2, fy + fh / 2 + midWave * 0.5, 6.5, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#0047a0';
            ctx.beginPath();
            ctx.arc(fx + fw / 2, fy + fh / 2 + midWave * 0.5, 6.5, 0, Math.PI);
            ctx.fill();
            break;
          }
          case 'br': {
            ctx.fillStyle = '#009c3b';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#ffdf00';
            ctx.beginPath();
            ctx.moveTo(fx + fw / 2, fy + 4 + midWave * 0.4);
            ctx.lineTo(fx + fw - 7, fy + fh / 2 + midWave * 0.5);
            ctx.lineTo(fx + fw / 2, fy + fh - 4 + midWave * 0.4);
            ctx.lineTo(fx + 7, fy + fh / 2 + midWave * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#002776';
            ctx.beginPath();
            ctx.arc(fx + fw / 2, fy + fh / 2 + midWave * 0.5, 5, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'kz': {
            ctx.fillStyle = '#00afca';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#fec50c';
            ctx.beginPath();
            ctx.arc(fx + fw / 2, fy + fh / 2 + midWave * 0.5, 5.2, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'pirate': {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.arc(fx + fw / 2, fy + fh / 2 - 2 + midWave * 0.5, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(fx + 16, fy + 22 + midWave * 0.5);
            ctx.lineTo(fx + 34, fy + 10 + midWave * 0.5);
            ctx.moveTo(fx + 16, fy + 10 + midWave * 0.5);
            ctx.lineTo(fx + 34, fy + 22 + midWave * 0.5);
            ctx.stroke();
            break;
          }
          case 'empire': {
            ctx.fillStyle = '#7f1d1d';
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(fx, fy, fw, 3);
            ctx.fillRect(fx, fy + fh - 3 + midWave * 0.3, fw, 3);
            ctx.font = '15px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('👑', fx + fw / 2, fy + fh / 2 + midWave * 0.5);
            break;
          }
          default: {
            ctx.fillStyle = cfg.customBg;
            ctx.fillRect(fx, fy - 4, fw, fh + 8);
            ctx.fillStyle = cfg.customAccent;
            ctx.fillRect(fx, fy + fh * 0.38 + midWave * 0.3, fw, fh * 0.24);
            ctx.font = '16px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(cfg.customSymbol || '🦅', fx + fw / 2, fy + fh / 2 + midWave * 0.5);
            break;
          }
        }

        // Subtle wind shadow sheen across waving cloth
        const clothSheen = ctx.createLinearGradient(fx, fy, fx + fw, fy);
        clothSheen.addColorStop(0, 'rgba(0,0,0,0.2)');
        clothSheen.addColorStop(0.35, 'rgba(255,255,255,0.16)');
        clothSheen.addColorStop(0.7, 'rgba(0,0,0,0.14)');
        clothSheen.addColorStop(1, 'rgba(255,255,255,0.1)');
        ctx.fillStyle = clothSheen;
        ctx.fillRect(fx, fy - 4, fw, fh + 8);
        ctx.restore();

        // Crisp flag border
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        for (let i = 1; i <= slices; i++) {
          ctx.lineTo(fx + i * sw, fy + waveOffset(i));
        }
        for (let i = slices; i >= 0; i--) {
          ctx.lineTo(fx + i * sw, fy + fh + waveOffset(i));
        }
        ctx.closePath();
        ctx.stroke();
      };

      drawFortressFlag(flagConfigRef.current);

      // Pyramid stack of iron cannonballs & gunpowder keg
      const ballSpots: [number, number][] = [
        [36, 300],
        [46, 300],
        [56, 300],
        [41, 291],
        [51, 291],
        [46, 282],
      ];
      ballSpots.forEach(([bx, by]) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.beginPath();
        ctx.arc(bx - 1.5, by - 1.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Trajectory Aim Preview Arc + Glowing Sight
      const rad = (angleDeg * Math.PI) / 180;
      const aimSpeed = 360 + (powerPct / 100) * 440;
      if (!ballRef.current && ammoRef.current > 0 && playsRemaining > 0) {
        for (let step = 1; step <= 10; step++) {
          const tStep = step * 0.08;
          const px = CANNON_X + Math.cos(rad) * 54 + Math.cos(rad) * aimSpeed * tStep;
          const py = CANNON_Y - Math.sin(rad) * 54 - Math.sin(rad) * aimSpeed * tStep + 0.5 * GRAVITY * tStep * tStep;
          if (py > H) break;
          ctx.fillStyle = `rgba(250, 204, 21, ${0.72 - step * 0.06})`;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(1.4, 3.6 - step * 0.22), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Oak Artillery Carriage Base
      const recoilShift = recoilRef.current;
      const drawX = CANNON_X - Math.cos(rad) * recoilShift * 0.35;
      ctx.save();
      ctx.translate(drawX, CANNON_Y);

      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.moveTo(-26, 12);
      ctx.lineTo(14, 12);
      ctx.lineTo(18, -2);
      ctx.lineTo(-14, -4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Brass Elevation Gear Screw behind carriage
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(-12, -3);
      ctx.stroke();

      // Heavy Sculpted Bronze & Iron Cannon Barrel (recoils back along rad axis)
      ctx.save();
      ctx.translate(-Math.cos(rad) * recoilShift, Math.sin(rad) * recoilShift);
      ctx.rotate(-rad);

      // Cascabel rear knob
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(-18, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Main Tapered Imperial Barrel
      const barrelGrad = ctx.createLinearGradient(0, -13, 0, 13);
      barrelGrad.addColorStop(0, '#fef08a');
      barrelGrad.addColorStop(0.25, '#d97706');
      barrelGrad.addColorStop(0.6, '#78350f');
      barrelGrad.addColorStop(1, '#291509');
      ctx.fillStyle = barrelGrad;

      ctx.beginPath();
      ctx.moveTo(-14, -12.5);
      ctx.lineTo(44, -8.5);
      ctx.lineTo(50, -11.5); // flared muzzle swell top
      ctx.lineTo(54, -11.5);
      ctx.lineTo(54, 11.5);
      ctx.lineTo(50, 11.5);
      ctx.lineTo(44, 8.5);
      ctx.lineTo(-14, 12.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Golden Reinforcing Bands along barrel
      ctx.fillStyle = '#facc15';
      for (const bandX of [-4, 14, 32, 49]) {
        const bh = bandX === 49 ? 23 : bandX === -4 ? 25 : 21;
        ctx.fillRect(bandX, -bh / 2, 3.2, bh);
      }

      // Dark Bore Mouth
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.ellipse(54, 0, 2.2, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sizzling Burning Fuse Spark at Breech
      if (ammoRef.current > 0 && playsRemaining > 0 && !ballRef.current) {
        ctx.strokeStyle = '#d6d3d1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, -12);
        ctx.quadraticCurveTo(-12, -20, -6, -24);
        ctx.stroke();

        const sparkSize = 3 + Math.sin(elapsed * 28) * 1.5;
        ctx.fillStyle = Math.sin(elapsed * 35) > 0 ? '#fde047' : '#fb923c';
        ctx.beginPath();
        ctx.arc(-6, -24, sparkSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Muzzle Flash Burst
      if (muzzleFlashRef.current > 0) {
        const alpha = muzzleFlashRef.current / 0.24;
        const flashGrad = ctx.createRadialGradient(58, 0, 2, 64, 0, 28 * alpha + 6);
        flashGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        flashGrad.addColorStop(0.45, `rgba(253, 224, 71, ${alpha * 0.9})`);
        flashGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.arc(62, 0, 32, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 8-Spoked Iron-Rimmed Oak Artillery Wheel (foreground)
      ctx.save();
      ctx.translate(0, 9);
      ctx.rotate(-recoilShift * 0.06);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
      ctx.stroke();

      for (let sp = 0; sp < 8; sp++) {
        const a = (sp * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 14.5, Math.sin(a) * 14.5);
        ctx.stroke();
      }

      // Brass Hubcap
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();

      // 4. Update & Draw Active Cannonball + Smoke Trail
      const ball = ballRef.current;
      if (ball) {
        ball.trail.push({ x: ball.x, y: ball.y });
        if (ball.trail.length > 10) ball.trail.shift();

        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.vy += GRAVITY * dt;

        ball.trail.forEach((pt, idx) => {
          ctx.fillStyle = `rgba(251, 146, 60, ${(idx + 1) * 0.06})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2 + idx * 0.45, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2;
        ctx.stroke();

        let hitLivingShip: ShipTarget | null = null;
        let hitDeadShip: ShipTarget | null = null;
        for (const ship of shipsRef.current) {
          if (ship.sinkProgress >= 1) continue;
          const sy = ship.y + Math.sin(elapsed * 3.1 + ship.id) * 3.2 + ship.sinkProgress * 48;
          const dx = Math.abs(ball.x - ship.x);
          const dy = ball.y - sy;
          if (dx <= ship.width * 0.52 && dy >= -ship.height && dy <= 24) {
            if (ship.sunk) hitDeadShip = ship;
            else hitLivingShip = ship;
            break;
          }
        }

        if (hitLivingShip) {
          hitLivingShip.sunk = true;
          hitsRef.current += 1;
          setHits(hitsRef.current);
          sound.playConquest();

          for (let i = 0; i < 28; i++) {
            particlesRef.current.push({
              x: ball.x,
              y: ball.y,
              vx: (Math.random() - 0.5) * 240,
              vy: -65 - Math.random() * 200,
              life: 0.8,
              maxLife: 0.8,
              color: i % 3 === 0 ? '#f97316' : i % 3 === 1 ? '#fde047' : '#78350f',
              size: 4 + Math.random() * 6,
              gravity: 260,
            });
          }
          spawnWaterSplash(ball.x, hitLivingShip.y + 12);
          ballRef.current = null;
        } else if (hitDeadShip) {
          spawnWaterSplash(ball.x, Math.max(ball.y, 305));
          ballRef.current = null;
        } else if (ball.y >= 336 || ball.x > W + 20) {
          spawnWaterSplash(Math.min(W - 14, ball.x), 336);
          ballRef.current = null;
        }

        if (!ballRef.current) {
          if (ammoRef.current <= 0 && !roundFinishedRef.current) {
            roundFinishedRef.current = true;
            const reward = computeReward(hitsRef.current);
            setLastReward(reward);
            setRoundState('finished');
            if (reward > 0) sound.playCoin();
            onCompleteRound(hitsRef.current, reward);
          } else if (ammoRef.current > 0) {
            setRoundState('ready');
          }
        }
      }

      // 5. Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
        pt.life -= dt;
        if (pt.life <= 0) {
          particlesRef.current.splice(i, 1);
        } else {
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [angleDeg, powerPct, playsRemaining, onCompleteRound]);

  const handleCanvasAim = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const dx = Math.max(25, mx - CANNON_X);
    const dy = Math.max(10, CANNON_Y - my);
    const rawDeg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
    setAngleDeg(Math.max(12, Math.min(75, rawDeg)));

    const dist = Math.hypot(dx, dy);
    const pct = Math.round(Math.max(35, Math.min(100, (dist / 640) * 100)));
    setPowerPct(pct);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 md:p-6 select-none">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/15 border border-amber-500/40 rounded-xl text-amber-400">
              <Crosshair className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Cinzel'] text-white">{t.mgTitle}</h2>
              <p className="text-xs text-slate-400">{t.mgSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playClick();
                setShowFlagPicker((v) => !v);
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                showFlagPicker
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-900 border-slate-700 hover:border-amber-500/60 text-slate-200'
              }`}
              title={L(language, {
                uz: "Qal'a bayrog'ini o'zgartirish",
                en: 'Change Fortress Flag',
                ru: 'Сменить флаг крепости',
                tr: 'Kale Bayrağını Değiştir',
                kk: 'Қамал туын ауыстыру',
                ar: 'تغيير علم القلعة',
              })}
            >
              <Flag className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-base leading-none">
                {flagConfig.flagId === 'custom'
                  ? flagConfig.customSymbol || '🏳️'
                  : CANNON_FLAGS.find((f) => f.id === flagConfig.flagId)?.emoji || '🇺🇿'}
              </span>
              <span className="hidden sm:inline">
                {L(language, {
                  uz: 'Bayroq',
                  en: 'Flag',
                  ru: 'Флаг',
                  tr: 'Bayrak',
                  kk: 'Ту',
                  ar: 'العلم',
                })}
              </span>
            </button>
            <div className="text-xs font-mono text-amber-300 font-bold">
              {t.mgDailyLimit} {playsRemaining}/{dailyLimit}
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
        </div>

        {/* Reward Rule Strip */}
        <div className="px-6 py-2 bg-slate-950/50 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-amber-300 font-semibold">{t.mgRewardTable}</span>
          <div className="flex items-center gap-4 font-mono font-bold tabular-nums">
            <span className="text-cyan-300">{t.mgShotsLeft} {ammoLeft}/3</span>
            <span className="text-emerald-400">{t.mgHitsLabel} {hits}/3</span>
          </div>
        </div>

        {/* Customizable Flag Picker Bar */}
        {showFlagPicker && (
          <div className="px-5 py-3 bg-slate-900/95 border-b border-amber-500/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5" />
                {L(language, {
                  uz: "Zambarak qal'asi uchun istalgan bayroqni tanlang:",
                  en: 'Select Any Flag for Your Cannon Bastion:',
                  ru: 'Выберите любой флаг для вашей крепости:',
                  tr: 'Top Kalesi İçin İstediğiniz Bayrağı Seçin:',
                  kk: 'Зеңбірек қамалы үшін кез келген туды таңдаңыз:',
                  ar: 'اختر أي علم لحصن المدفع الخاص بك:',
                })}
              </span>
              <button
                onClick={() => setShowFlagPicker(false)}
                className="text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                {L(language, {
                  uz: 'Yopish',
                  en: 'Done',
                  ru: 'Готово',
                  tr: 'Tamam',
                  kk: 'Жабу',
                  ar: 'إغلاق',
                })}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CANNON_FLAGS.map((fl) => {
                const active = flagConfig.flagId === fl.id;
                return (
                  <button
                    key={fl.id}
                    onClick={() => {
                      sound.playClick();
                      setFlagConfig((prev) => ({ ...prev, flagId: fl.id }));
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                      active
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <span className="text-sm leading-none">{fl.emoji}</span>
                    <span>{L(language, { uz: fl.labelUz, en: fl.labelEn })}</span>
                    {active && <Check className="w-3 h-3 text-amber-400" />}
                  </button>
                );
              })}
            </div>

            {flagConfig.flagId === 'custom' && (
              <div className="flex flex-wrap items-center gap-3 pt-1.5 border-t border-slate-800 text-xs">
                <label className="flex items-center gap-1.5 text-slate-300">
                  <span>
                    {L(language, {
                      uz: 'Bayroq / Belgi:',
                      en: 'Emoji / Flag:',
                      ru: 'Флаг / Знак:',
                      tr: 'Bayrak / Simge:',
                      kk: 'Ту / Белгі:',
                      ar: 'الرمز / العلم:',
                    })}
                  </span>
                  <input
                    type="text"
                    maxLength={4}
                    value={flagConfig.customSymbol}
                    onChange={(e) =>
                      setFlagConfig((prev) => ({ ...prev, customSymbol: e.target.value }))
                    }
                    placeholder="🇺🇿 🦅"
                    className="w-16 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-center text-sm text-white outline-none focus:border-amber-400"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-slate-300">
                  <span>
                    {L(language, {
                      uz: 'Asosiy rang:',
                      en: 'Main Color:',
                      ru: 'Основной цвет:',
                      tr: 'Ana Renk:',
                      kk: 'Негізгі түс:',
                      ar: 'اللون الأساسي:',
                    })}
                  </span>
                  <input
                    type="color"
                    value={flagConfig.customBg}
                    onChange={(e) =>
                      setFlagConfig((prev) => ({ ...prev, customBg: e.target.value }))
                    }
                    className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-slate-300">
                  <span>
                    {L(language, {
                      uz: 'Chiziq:',
                      en: 'Stripe:',
                      ru: 'Полоса:',
                      tr: 'Şerit:',
                      kk: 'Жолақ:',
                      ar: 'الشريط:',
                    })}
                  </span>
                  <input
                    type="color"
                    value={flagConfig.customAccent}
                    onChange={(e) =>
                      setFlagConfig((prev) => ({ ...prev, customAccent: e.target.value }))
                    }
                    className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {/* Naval Cannon Canvas */}
        <div className="relative bg-slate-950 p-3">
          <canvas
            ref={canvasRef}
            width={840}
            height={380}
            onMouseMove={handleCanvasAim}
            onClick={() => {
              if (roundState === 'ready' && playsRemaining > 0) fireCannon();
            }}
            className="w-full h-auto rounded-xl border border-slate-800 cursor-crosshair block"
          />

          {/* Finished Overlay */}
          {(roundState === 'finished' || playsRemaining <= 0) && (
            <div className="absolute inset-3 rounded-xl bg-black/75 flex flex-col items-center justify-center text-center p-6 gap-3">
              {playsRemaining <= 0 && roundState !== 'finished' ? (
                <>
                  <div className="text-4xl">⏳</div>
                  <h3 className="text-xl font-bold text-white">{t.mgLimitReached}</h3>
                </>
              ) : (
                <>
                  <div className="text-4xl">{hits >= 2 ? '💥' : hits === 1 ? '🎯' : '🌊'}</div>
                  <h3 className="text-2xl font-black font-['Cinzel'] text-white">
                    {hits}/3 {t.mgShipsSunk}
                  </h3>
                  <div className="flex items-center gap-2 text-lg font-mono font-black text-amber-400">
                    <Coins className="w-5 h-5" />
                    <span>+{lastReward} {t.gold}</span>
                  </div>
                  {playsRemaining > 0 ? (
                    <button
                      onClick={() => {
                        sound.playClick();
                        initRound();
                      }}
                      className="mt-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{t.mgPlayAgain} ({playsRemaining} {t.mgLeftLabel})</span>
                    </button>
                  ) : (
                    <p className="text-xs text-rose-300 font-semibold mt-1">{t.mgLimitReached}</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Manual Angle, Power & Fire Controls */}
        <div className="px-6 py-4 bg-slate-950/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 flex-1 min-w-[260px]">
            <div className="flex-1 min-w-[120px]">
              <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono">
                <span>{t.mgAngleLabel}</span>
                <span className="text-white font-bold">{angleDeg}°</span>
              </div>
              <input
                type="range"
                min={12}
                max={75}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div className="flex-1 min-w-[120px]">
              <div className="flex justify-between text-xs text-slate-400 mb-1 font-mono">
                <span>{t.mgPowerLabel}</span>
                <span className="text-cyan-300 font-bold">{powerPct}%</span>
              </div>
              <input
                type="range"
                min={35}
                max={100}
                value={powerPct}
                onChange={(e) => setPowerPct(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>
          </div>

          <button
            onClick={fireCannon}
            disabled={roundState !== 'ready' || playsRemaining <= 0 || ammoLeft <= 0}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-black text-sm uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg active:scale-95"
          >
            <Flame className="w-4 h-4" />
            <span>{t.mgFireBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
