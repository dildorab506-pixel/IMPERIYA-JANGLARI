import React, { useEffect, useRef } from 'react';
import { CommanderVisualConfig, PvpSyncPacket, TacticalWarWorld } from '../game/threeScene';
import { BattleSnapshot, HorseJumpLevel, HorsePace } from '../types/game';
import { Language } from '../utils/i18n';

interface GameCanvasProps {
  zoom: number;
  language: Language;
  autoOrbit: boolean;
  equipmentVisual: CommanderVisualConfig;
  horseSettings: {
    pace: HorsePace;
    jump: HorseJumpLevel;
    autoGallop: boolean;
  };
  onZoomWheel: (delta: number) => void;
  onSnapshot: (snapshot: BattleSnapshot) => void;
  onCommanderKill: () => void;
  onUnitKill?: () => void;
  onRelicCaptured?: (byPlayer: boolean) => void;
  onBattleEnd: (victory: boolean, playerKills: number, commanderKills: number) => void;
  onPvpEmit?: (pkt: PvpSyncPacket) => void;
  worldRef: React.MutableRefObject<TacticalWarWorld | null>;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  zoom,
  language,
  autoOrbit,
  equipmentVisual,
  horseSettings,
  onZoomWheel,
  onSnapshot,
  onCommanderKill,
  onUnitKill,
  onRelicCaptured,
  onBattleEnd,
  onPvpEmit,
  worldRef,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef(onZoomWheel);
  const snapshotRef = useRef(onSnapshot);
  const killRef = useRef(onCommanderKill);
  const unitKillRef = useRef(onUnitKill);
  const relicRef = useRef(onRelicCaptured);
  const endRef = useRef(onBattleEnd);
  const pvpRef = useRef(onPvpEmit);

  useEffect(() => {
    wheelRef.current = onZoomWheel;
  }, [onZoomWheel]);

  useEffect(() => {
    snapshotRef.current = onSnapshot;
  }, [onSnapshot]);

  useEffect(() => {
    killRef.current = onCommanderKill;
  }, [onCommanderKill]);

  useEffect(() => {
    unitKillRef.current = onUnitKill;
  }, [onUnitKill]);

  useEffect(() => {
    relicRef.current = onRelicCaptured;
  }, [onRelicCaptured]);

  useEffect(() => {
    endRef.current = onBattleEnd;
  }, [onBattleEnd]);

  useEffect(() => {
    pvpRef.current = onPvpEmit;
  }, [onPvpEmit]);

  useEffect(() => {
    if (!mountRef.current) return;

    const world = new TacticalWarWorld(mountRef.current, {
      onSnapshot: (snap) => snapshotRef.current(snap),
      onCommanderKill: () => killRef.current(),
      onUnitKill: () => unitKillRef.current?.(),
      onRelicCaptured: (byPlayer) => relicRef.current?.(byPlayer),
      onBattleEnd: (victory, kills, cmdKills) => endRef.current(victory, kills, cmdKills),
      onZoomWheel: (delta) => wheelRef.current(delta),
      onPvpEmit: (pkt) => pvpRef.current?.(pkt),
    });

    worldRef.current = world;
    world.setLanguage(language);
    world.setPlayerEquipment(equipmentVisual);
    world.setHorseSettings(horseSettings.pace, horseSettings.jump, horseSettings.autoGallop);

    return () => {
      world.destroy();
      worldRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (worldRef.current) worldRef.current.setZoom(zoom);
  }, [zoom]);

  useEffect(() => {
    if (worldRef.current) worldRef.current.setAutoOrbit(autoOrbit);
  }, [autoOrbit]);

  useEffect(() => {
    if (worldRef.current) worldRef.current.setLanguage(language);
  }, [language]);

  useEffect(() => {
    if (worldRef.current) worldRef.current.setPlayerEquipment(equipmentVisual);
  }, [equipmentVisual]);

  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.setHorseSettings(horseSettings.pace, horseSettings.jump, horseSettings.autoGallop);
    }
  }, [horseSettings.pace, horseSettings.jump, horseSettings.autoGallop]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full overflow-hidden cursor-pointer select-none"
      style={{ touchAction: 'none' }}
    />
  );
};
