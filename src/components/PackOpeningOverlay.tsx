import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';
import { Language, L } from '../utils/i18n';
import { sound } from '../utils/audio';
import { Shield, Flame, Swords, Coins } from 'lucide-react';

export interface PackReward {
  type: 'weapon' | 'armor' | 'gold' | 'ability';
  title: string;
  subtitle: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  color: string;
  icon: string;
  damage?: number;
  defense?: number;
  amount?: number;
  isJackpot1_5Percent?: boolean;
}

interface PackOpeningOverlayProps {
  reward: PackReward;
  language: Language;
  onClose: () => void;
}

interface CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  drag: number;
  kind: 'spark' | 'smoke' | 'ember' | 'shard' | 'inward';
  rot: number;
  vRot: number;
}

interface ShockRing {
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

export const PackOpeningOverlay: React.FC<PackOpeningOverlayProps> = ({ reward, language, onClose }) => {
  const [phase, setPhase] = useState<'charging' | 'bursting' | 'revealed'>('charging');
  const [chargePct, setChargePct] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<'charging' | 'bursting' | 'revealed'>('charging');
  const particlesRef = useRef<CanvasParticle[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const shakeRef = useRef(0);
  const flashRef = useRef(0);
  const lidOpenRef = useRef(0);
  const startTimeRef = useRef(performance.now());
  const hasDetonatedRef = useRef(false);

  const getRarityTheme = useCallback(() => {
    switch (reward.rarity) {
      case 'mythic':
        return {
          label: L(language, {
            uz: 'AFSONAVIY · 1.5% IMKONIYAT',
            en: 'MYTHIC · 1.5% DROP',
            ru: 'МИФИЧЕСКИЙ · 1.5% ШАНС',
            tr: 'EFSANEVİ · %1.5 ŞANS',
            kk: 'АҢЫЗДЫҚ · 1.5% МҮМКІНДІК',
            ar: 'أسطوري · فرصة 1.5%',
          }),
          accentHex: '#e879f9',
          secondaryHex: '#facc15',
          smokeHex: 'rgba(217, 70, 239, 0.35)',
          border: 'border-fuchsia-400/80',
          glow: 'rgba(217, 70, 239, 0.45)',
          rayColor: 'rgba(232, 121, 249, 0.24)',
        };
      case 'legendary':
        return {
          label: L(language, {
            uz: 'BUYUK QADIMIY RELIKVIYA',
            en: 'ANCIENT LEGENDARY RELIC',
            ru: 'ДРЕВНЯЯ РЕЛИКВИЯ',
            tr: 'KADİM EFSANEVİ ESER',
            kk: 'КӨНЕ АҢЫЗ ЖӘДІГЕРІ',
            ar: 'أثر أسطوري قديم',
          }),
          accentHex: '#fbbf24',
          secondaryHex: '#fef08a',
          smokeHex: 'rgba(251, 191, 36, 0.34)',
          border: 'border-amber-300/80',
          glow: 'rgba(251, 191, 36, 0.45)',
          rayColor: 'rgba(250, 204, 21, 0.22)',
        };
      case 'epic':
        return {
          label: L(language, {
            uz: 'EPIC HARBIY QUROL',
            en: 'EPIC WAR GEAR',
            ru: 'ЭПИЧЕСКОЕ СНАРЯЖЕНИЕ',
            tr: 'EPİK SAVAŞ TEÇHİZATI',
            kk: 'ЭПИКАЛЫҚ СОҒЫС ЖАБДЫҒЫ',
            ar: 'عتاد حرب ملحمي',
          }),
          accentHex: '#38bdf8',
          secondaryHex: '#bae6fd',
          smokeHex: 'rgba(56, 189, 248, 0.32)',
          border: 'border-cyan-300/80',
          glow: 'rgba(56, 189, 248, 0.4)',
          rayColor: 'rgba(56, 189, 248, 0.2)',
        };
      case 'rare':
        return {
          label: L(language, {
            uz: 'NOYOB BUYUM',
            en: 'RARE ITEM',
            ru: 'РЕДКИЙ ПРЕДМЕТ',
            tr: 'NADİR EŞYA',
            kk: 'СИРЕК БҰЙЫМ',
            ar: 'عنصر نادر',
          }),
          accentHex: '#34d399',
          secondaryHex: '#a7f3d0',
          smokeHex: 'rgba(52, 211, 153, 0.28)',
          border: 'border-emerald-300/80',
          glow: 'rgba(52, 211, 153, 0.36)',
          rayColor: 'rgba(52, 211, 153, 0.18)',
        };
      default:
        return {
          label: L(language, {
            uz: 'XAZINA OLTINLARI',
            en: 'TREASURE GOLD',
            ru: 'ЗОЛОТО КАЗНЫ',
            tr: 'HAZİNE ALTINI',
            kk: 'ҚАЗЫНА АЛТЫНЫ',
            ar: 'ذهب الكنز',
          }),
          accentHex: '#f59e0b',
          secondaryHex: '#fde68a',
          smokeHex: 'rgba(245, 158, 11, 0.28)',
          border: 'border-amber-400/70',
          glow: 'rgba(245, 158, 11, 0.32)',
          rayColor: 'rgba(245, 158, 11, 0.16)',
        };
    }
  }, [reward.rarity, language]);

  const triggerDetonation = useCallback(() => {
    if (hasDetonatedRef.current) return;
    hasDetonatedRef.current = true;
    phaseRef.current = 'bursting';
    setPhase('bursting');
    setChargePct(100);

    const theme = getRarityTheme();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w * 0.5;
    const cy = h * 0.5;

    shakeRef.current = 24;
    flashRef.current = 1.0;
    lidOpenRef.current = 0.05;

    // Cannon-grade impact boom + celebration audio
    sound.playCannon();
    const isTopTier = reward.isJackpot1_5Percent || reward.rarity === 'mythic' || reward.rarity === 'legendary';
    setTimeout(() => {
      if (isTopTier) {
        sound.playLegendaryJackpot();
        confetti({
          particleCount: 130,
          angle: 60,
          spread: 75,
          origin: { x: 0.14, y: 0.6 },
          colors: ['#facc15', '#ec4899', '#a855f7', '#38bdf8'],
        });
        confetti({
          particleCount: 130,
          angle: 120,
          spread: 75,
          origin: { x: 0.86, y: 0.6 },
          colors: ['#facc15', '#ec4899', '#a855f7', '#38bdf8'],
        });
      } else {
        sound.playVictory();
        confetti({
          particleCount: 85,
          spread: 85,
          origin: { y: 0.54 },
          colors: ['#facc15', '#38bdf8', '#34d399', '#ffffff'],
        });
      }
    }, 120);

    // Expanding kinetic shockwave rings (matching Cannon Mini-Game impacts)
    ringsRef.current.push(
      { radius: 22, maxRadius: Math.min(w, h) * 0.58, life: 0.72, maxLife: 0.72, color: '#ffffff', lineWidth: 6 },
      { radius: 14, maxRadius: Math.min(w, h) * 0.48, life: 0.82, maxLife: 0.82, color: theme.accentHex, lineWidth: 5 },
      { radius: 8, maxRadius: Math.min(w, h) * 0.36, life: 0.9, maxLife: 0.9, color: theme.secondaryHex, lineWidth: 3.5 }
    );

    // Radial cannon smoke puffs
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const spd = 90 + Math.random() * 210;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 25,
        life: 0.95 + Math.random() * 0.35,
        maxLife: 1.25,
        size: 16 + Math.random() * 22,
        color: i % 2 === 0 ? theme.smokeHex : 'rgba(241, 245, 249, 0.25)',
        gravity: -28,
        drag: 0.94,
        kind: 'smoke',
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3,
      });
    }

    // Incandescent sparks, golden seal shards, and arcing embers
    for (let i = 0; i < 88; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 180 + Math.random() * 540;
      const isShard = i < 18;
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 36,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isShard ? 140 : 75),
        life: 0.85 + Math.random() * 0.65,
        maxLife: 1.45,
        size: isShard ? 6 + Math.random() * 6 : 3 + Math.random() * 4.5,
        color:
          i % 4 === 0
            ? '#ffffff'
            : i % 4 === 1
            ? theme.accentHex
            : i % 4 === 2
            ? theme.secondaryHex
            : '#fb923c',
        gravity: isShard ? 460 : 280,
        drag: 0.985,
        kind: isShard ? 'shard' : 'spark',
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
      });
    }

    setTimeout(() => {
      phaseRef.current = 'revealed';
      setPhase('revealed');
    }, 680);
  }, [getRarityTheme, reward]);

  useEffect(() => {
    sound.playPackOpeningSuspense();
    startTimeRef.current = performance.now();
    hasDetonatedRef.current = false;
    phaseRef.current = 'charging';
    particlesRef.current = [];
    ringsRef.current = [];
    shakeRef.current = 0;
    flashRef.current = 0;
    lidOpenRef.current = 0;

    const autoTimer = setTimeout(() => {
      triggerDetonation();
    }, 1550);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (phaseRef.current === 'charging') {
          triggerDetonation();
        } else if (phaseRef.current === 'revealed') {
          sound.playClick();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      clearTimeout(autoTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [triggerDetonation, onClose]);

  // 60FPS Real-time Canvas Physics & VFX Engine (Cannon Mini-Game quality)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const drawChest = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      progress: number,
      nowSec: number,
      theme: ReturnType<typeof getRarityTheme>
    ) => {
      const rumble = phaseRef.current === 'charging' ? progress * 6.5 : 0;
      const jitterX = Math.sin(nowSec * 46) * rumble;
      const jitterY = Math.cos(nowSec * 38) * rumble * 0.6;
      const tilt = phaseRef.current === 'charging' ? Math.sin(nowSec * 24) * 0.08 * progress : 0;

      ctx.save();
      ctx.translate(cx + jitterX, cy + jitterY);
      ctx.rotate(tilt);

      const scale = phaseRef.current === 'charging' ? 1 + Math.sin(progress * Math.PI) * 0.14 : 1 + lidOpenRef.current * 0.12;
      ctx.scale(scale, scale);

      // Floor pedestal shadow + ambient forge glow
      const glowGrad = ctx.createRadialGradient(0, 10, 12, 0, 10, 145);
      glowGrad.addColorStop(0, phaseRef.current === 'charging' ? `rgba(251, 191, 36, ${0.28 + progress * 0.45})` : theme.glow);
      glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 10, 145, 0, Math.PI * 2);
      ctx.fill();

      // Lower Oak Chest Base
      const bw = 152;
      const bh = 74;
      const bx = -bw / 2;
      const by = -6;

      const woodGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
      woodGrad.addColorStop(0, '#78350f');
      woodGrad.addColorStop(0.55, '#451a03');
      woodGrad.addColorStop(1, '#290f02');
      ctx.fillStyle = woodGrad;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, [6, 6, 14, 14]);
      ctx.fill();

      // Horizontal wood plank seams
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 2;
      for (let py = by + 22; py < by + bh - 10; py += 22) {
        ctx.beginPath();
        ctx.moveTo(bx + 6, py);
        ctx.lineTo(bx + bw - 6, py);
        ctx.stroke();
      }

      // Vertical Brass Straps & Rivets
      const strapGrad = ctx.createLinearGradient(0, by, 0, by + bh);
      strapGrad.addColorStop(0, '#fde047');
      strapGrad.addColorStop(0.45, '#d97706');
      strapGrad.addColorStop(1, '#92400e');
      ctx.fillStyle = strapGrad;
      ctx.fillRect(bx + 18, by, 16, bh);
      ctx.fillRect(bx + bw - 34, by, 16, bh);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, [6, 6, 14, 14]);
      ctx.stroke();

      // Interior burst glow when lid blasts open
      if (lidOpenRef.current > 0.02) {
        const openGlow = ctx.createRadialGradient(0, by, 4, 0, by, 110);
        openGlow.addColorStop(0, '#ffffff');
        openGlow.addColorStop(0.45, theme.accentHex);
        openGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = openGlow;
        ctx.beginPath();
        ctx.arc(0, by, 110, 0, Math.PI * 2);
        ctx.fill();
      }

      // Curved Brass-Banded Chest Lid (lifts & pops back on detonation)
      ctx.save();
      ctx.translate(0, by - lidOpenRef.current * 44);
      ctx.rotate(-lidOpenRef.current * 0.48);

      const lidGrad = ctx.createLinearGradient(bx, -58, bx, 0);
      lidGrad.addColorStop(0, '#b45309');
      lidGrad.addColorStop(0.45, '#78350f');
      lidGrad.addColorStop(1, '#451a03');
      ctx.fillStyle = lidGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 4, 0);
      ctx.quadraticCurveTo(bx, -58, 0, -58);
      ctx.quadraticCurveTo(bx + bw, -58, bx + bw + 4, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = strapGrad;
      ctx.fillRect(bx + 18, -50, 16, 50);
      ctx.fillRect(bx + bw - 34, -50, 16, 50);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Glowing seal cracks spreading across the lid as charge approaches 100%
      if (phaseRef.current === 'charging' && progress > 0.25) {
        ctx.strokeStyle = `rgba(254, 240, 138, ${progress})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(-22 * progress, -24 * progress);
        ctx.lineTo(-42 * progress, -30 * progress);
        ctx.moveTo(0, -4);
        ctx.lineTo(25 * progress, -22 * progress);
        ctx.lineTo(44 * progress, -35 * progress);
        ctx.stroke();
      }
      ctx.restore();

      // Front Brass Lockplate & Pulsing Keyhole Rune
      ctx.fillStyle = strapGrad;
      ctx.beginPath();
      ctx.roundRect(-20, by - 14, 40, 38, 8);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = phaseRef.current === 'charging' ? '#fef08a' : theme.accentHex;
      ctx.beginPath();
      ctx.arc(0, by + 3, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-3, by + 5, 6, 11);

      // Cannon-style burning fuse sizzling into the right side of the chest lock
      if (phaseRef.current === 'charging') {
        const fuseT = Math.max(0, 1 - progress);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(bw / 2, by + 16);
        ctx.quadraticCurveTo(bw / 2 + 28, by + 4, bw / 2 + 46 * fuseT + 6, by - 22 * fuseT + 14);
        ctx.stroke();

        const fx = bw / 2 + 46 * fuseT + 6;
        const fy = by - 22 * fuseT + 14;
        const fuseGlow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 18);
        fuseGlow.addColorStop(0, '#ffffff');
        fuseGlow.addColorStop(0.4, '#facc15');
        fuseGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = fuseGlow;
        ctx.beginPath();
        ctx.arc(fx, fy, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const canvas = canvasRef.current;
      if (!canvas) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        raf = requestAnimationFrame(tick);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const theme = getRarityTheme();
      const cx = w * 0.5;
      const cy = h * 0.5;
      const elapsedMs = now - startTimeRef.current;
      const chargeProgress = Math.min(1, elapsedMs / 1550);

      if (phaseRef.current === 'charging') {
        setChargePct(Math.round(chargeProgress * 100));

        // Spawn inward-pulling energy motes & fuse sparks
        if (Math.random() < 0.72) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 120 + Math.random() * 140;
          particlesRef.current.push({
            x: cx + Math.cos(ang) * dist,
            y: cy + Math.sin(ang) * dist,
            vx: -Math.cos(ang) * (150 + chargeProgress * 180),
            vy: -Math.sin(ang) * (150 + chargeProgress * 180),
            life: 0.45,
            maxLife: 0.45,
            size: 2.5 + Math.random() * 3,
            color: Math.random() > 0.4 ? '#fde047' : theme.accentHex,
            gravity: 0,
            drag: 1,
            kind: 'inward',
            rot: 0,
            vRot: 0,
          });
        }

        // Fuse sparks
        if (Math.random() < 0.85) {
          const fuseT = Math.max(0, 1 - chargeProgress);
          const fx = cx + 76 + 46 * fuseT + 6;
          const fy = cy - 6 - 22 * fuseT + 14;
          particlesRef.current.push({
            x: fx,
            y: fy,
            vx: (Math.random() - 0.3) * 110,
            vy: -40 - Math.random() * 110,
            life: 0.38,
            maxLife: 0.38,
            size: 2 + Math.random() * 2.5,
            color: Math.random() > 0.4 ? '#fde047' : '#fb923c',
            gravity: 260,
            drag: 0.98,
            kind: 'spark',
            rot: 0,
            vRot: 0,
          });
        }
      } else if (phaseRef.current === 'bursting') {
        lidOpenRef.current = Math.min(1, lidOpenRef.current + dt * 5.2);
      } else if (phaseRef.current === 'revealed') {
        // Gentle rising imperial embers behind the reveal card
        if (Math.random() < 0.45) {
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * Math.min(460, w * 0.85),
            y: cy + 210 + Math.random() * 40,
            vx: (Math.random() - 0.5) * 32,
            vy: -55 - Math.random() * 85,
            life: 1.5 + Math.random() * 0.9,
            maxLife: 2.4,
            size: 2 + Math.random() * 3.5,
            color: Math.random() > 0.45 ? theme.accentHex : theme.secondaryHex,
            gravity: -12,
            drag: 0.995,
            kind: 'ember',
            rot: 0,
            vRot: 0,
          });
        }
      }

      // Screen shake during burst
      if (shakeRef.current > 0.2) {
        ctx.translate((Math.random() - 0.5) * shakeRef.current, (Math.random() - 0.5) * shakeRef.current);
        shakeRef.current *= Math.pow(0.06, dt);
      }

      // Volumetric Rotating Rays in Burst & Revealed Phases
      if (phaseRef.current !== 'charging') {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(now * 0.00035);
        const rayCount = 14;
        const maxR = Math.max(w, h) * 0.68;
        for (let r = 0; r < rayCount; r++) {
          const a = (r / rayCount) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, maxR, a - 0.065, a + 0.065);
          ctx.closePath();
          const rGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, maxR);
          rGrad.addColorStop(0, theme.rayColor);
          rGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rGrad;
          ctx.fill();
        }
        ctx.restore();
      }

      // Render Chest during charging & early burst
      if (phaseRef.current === 'charging' || phaseRef.current === 'bursting') {
        drawChest(ctx, cx, cy, chargeProgress, now / 1000, theme);
      }

      // Update & Draw Expanding Shockwaves
      for (let i = ringsRef.current.length - 1; i >= 0; i--) {
        const ring = ringsRef.current[i];
        ring.life -= dt;
        if (ring.life <= 0) {
          ringsRef.current.splice(i, 1);
          continue;
        }
        const t = 1 - ring.life / ring.maxLife;
        const curR = ring.radius + (ring.maxRadius - ring.radius) * (1 - Math.pow(1 - t, 3));
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.lineWidth * (1 - t * 0.6);
        ctx.beginPath();
        ctx.arc(cx, cy, curR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update & Draw Physics Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.life -= dt;
        if (p.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;

        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = p.kind === 'smoke' ? alpha * 0.68 : alpha;

        if (p.kind === 'smoke') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + (1 - alpha) * 0.8), 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'shard') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          if (p.kind === 'spark') {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1, p.size * 0.55);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.028, p.y - p.vy * 0.028);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Detonation Impact White/Gold Flash Overlay
      if (flashRef.current > 0.01) {
        ctx.fillStyle = `rgba(255, 250, 230, ${flashRef.current * 0.72})`;
        ctx.fillRect(0, 0, w, h);
        flashRef.current *= Math.pow(0.03, dt);
      }

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [getRarityTheme]);

  const theme = getRarityTheme();

  return (
    <div
      onClick={() => {
        if (phase === 'charging') triggerDetonation();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-4 select-none overflow-hidden"
    >
      {/* Full-Viewport 60FPS Canvas VFX Layer (Cannon-Grade Particles, Smoke, Shockwaves & War Chest) */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center justify-center max-w-md w-full text-center">
        <AnimatePresence mode="wait">
          {/* STAGE 1 HUD OVERLAY (Canvas renders the rumbling War Chest + Fuse directly at screen center) */}
          {phase === 'charging' && (
            <motion.div
              key="charging"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center justify-end h-80 pointer-events-none"
            >
              <div className="mt-auto space-y-2.5 w-72 bg-slate-950/80 border border-amber-500/35 rounded-xl px-4 py-3">
                <div className="flex items-center justify-between text-xs font-bold text-amber-300 tracking-wide">
                  <span className="flex items-center gap-1.5 font-['Cinzel']">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    {L(language, {
                      uz: 'Sandiq Qulfi Buzilmoqda',
                      en: 'Unsealing Imperial Chest',
                      ru: 'Открываем сундук империи',
                      tr: 'İmparatorluk Sandığı Açılıyor',
                      kk: 'Империя сандығы ашылуда',
                      ar: 'فتح صندوق الإمبراطورية',
                    })}
                  </span>
                  <span className="font-mono tabular-nums text-amber-200">{chargePct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 border border-amber-500/30 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-200 transition-all duration-75"
                    style={{ width: `${chargePct}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-400">
                  {L(language, {
                    uz: 'Tezlashtirish uchun bosing',
                    en: 'Tap anywhere or wait for impact',
                    ru: 'Нажмите или дождитесь взрыва',
                    tr: 'Hızlandırmak için dokunun',
                    kk: 'Жылдамдату үшін басыңыз',
                    ar: 'انقر في أي مكان للتسريع',
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STAGE 2: IMPACT FLASH CAPTION */}
          {phase === 'bursting' && (
            <motion.div
              key="bursting"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1.08 }}
              exit={{ opacity: 0, scale: 1.3 }}
              transition={{ duration: 0.25 }}
              className="mt-44 pointer-events-none"
            >
              <div className="text-2xl font-black font-['Cinzel'] text-amber-100 tracking-widest drop-shadow-[0_4px_18px_rgba(251,191,36,0.9)]">
                {L(language, {
                  uz: 'BUYUK MUKOFOT',
                  en: 'IMPERIAL REWARD',
                  ru: 'ВЕЛИКАЯ НАГРАДА',
                  tr: 'BÜYÜK ÖDÜL',
                  kk: 'ҰЛЫ МАРАПАТ',
                  ar: 'مكافأة إمبراطورية',
                })}
              </div>
            </motion.div>
          )}

          {/* STAGE 3: COLLECTIBLE REWARD CARD OVER LIVE CANVAS PARTICLES & RAYS */}
          {phase === 'revealed' && (
            <motion.div
              key="revealed"
              initial={{ opacity: 0, scale: 0.72, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col items-center w-full"
            >
              <div
                className={`w-full p-6 rounded-2xl bg-slate-950/92 border ${theme.border} flex flex-col items-center gap-4 relative overflow-hidden`}
                style={{ boxShadow: `0 0 64px ${theme.glow}` }}
              >
                {/* Foil Shimmer Sweep */}
                <motion.div
                  initial={{ x: '-140%' }}
                  animate={{ x: '220%' }}
                  transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                  className="absolute inset-y-0 w-24 -skew-x-20 bg-gradient-to-r from-transparent via-white/12 to-transparent pointer-events-none"
                />

                <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-amber-300 to-transparent" />

                {/* Clean Zero-Pill Rarity Kicker */}
                <div
                  className="text-xs font-extrabold tracking-widest uppercase"
                  style={{ color: theme.accentHex }}
                >
                  {reward.isJackpot1_5Percent
                    ? L(language, {
                        uz: 'Ultra Afsonaviy Yutuq · 1.5%',
                        en: 'Ultra Mythic Jackpot · 1.5%',
                        ru: 'Ультра-мифический джекпот · 1.5%',
                        tr: 'Ultra Efsanevi Ödül · %1.5',
                        kk: 'Ультра Аңыз Жүлде · 1.5%',
                        ar: 'جائزة أسطورية كبرى · 1.5%',
                      })
                    : theme.label}
                </div>

                {/* Trophy Pedestal */}
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative w-28 h-28 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-6xl shadow-inner"
                  style={{ boxShadow: `inset 0 0 28px ${theme.glow}` }}
                >
                  <span>{reward.icon}</span>
                </motion.div>

                <div>
                  <h3 className="text-2xl font-black font-['Cinzel'] text-white text-balance">
                    {reward.title}
                  </h3>
                  <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{reward.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
                  {reward.damage && (
                    <div className="flex items-center gap-2 px-3.5 py-2 bg-red-950/80 border border-red-500/40 rounded-lg text-sm">
                      <Swords className="w-4 h-4 text-red-400" />
                      <span className="text-white font-mono tabular-nums font-bold">+{reward.damage}</span>
                      <span className="text-red-300 text-xs">
                        {L(language, { uz: 'Hujum', en: 'Damage', ru: 'Урон', tr: 'Hasar', kk: 'Шабуыл', ar: 'الهجوم' })}
                      </span>
                    </div>
                  )}
                  {reward.defense && (
                    <div className="flex items-center gap-2 px-3.5 py-2 bg-blue-950/80 border border-blue-500/40 rounded-lg text-sm">
                      <Shield className="w-4 h-4 text-blue-400" />
                      <span className="text-white font-mono tabular-nums font-bold">+{reward.defense}</span>
                      <span className="text-blue-300 text-xs">
                        {L(language, { uz: 'Himoya', en: 'Defense', ru: 'Защита', tr: 'Savunma', kk: 'Қорғаныс', ar: 'الدفاع' })}
                      </span>
                    </div>
                  )}
                  {reward.amount && (
                    <div className="flex items-center gap-2 px-3.5 py-2 bg-amber-950/80 border border-amber-500/40 rounded-lg text-sm">
                      <Coins className="w-4 h-4 text-amber-400" />
                      <span className="text-white font-mono tabular-nums font-bold">+{reward.amount}</span>
                      <span className="text-amber-300 text-xs">
                        {L(language, { uz: 'Tanga', en: 'Gold', ru: 'Золото', tr: 'Altın', kk: 'Алтын', ar: 'ذهب' })}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    sound.playClick();
                    onClose();
                  }}
                  className="w-full mt-2 py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-sm tracking-wide uppercase transition-all shadow-lg hover:brightness-110 active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  {L(language, {
                    uz: 'Qabul Qilish & Saqlash',
                    en: 'Collect & Equip',
                    ru: 'Забрать и надеть',
                    tr: 'Topla ve Kuşan',
                    kk: 'Алу және тағу',
                    ar: 'استلام وتجهيز',
                  })}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
