import React from 'react';
import {
  Sword,
  Hammer,
  Navigation,
  Crosshair,
  Shield,
  Zap,
  Swords,
  Compass,
  Moon,
  Flame,
} from 'lucide-react';
import { TeamFormation, TroopUnitType } from '../types/game';

export const TroopUnitIcon: React.FC<{
  unitId: TroopUnitType;
  className?: string;
}> = ({ unitId, className = 'w-4 h-4' }) => {
  switch (unitId) {
    case 'mace':
      return <Hammer className={className} />;
    case 'pikeman':
      return <Navigation className={className} />;
    case 'archer':
      return <Crosshair className={className} />;
    case 'knight':
      return <Shield className={className} />;
    case 'cavalry':
      return <Zap className={className} />;
    case 'swordsman':
    default:
      return <Sword className={className} />;
  }
};

export const FormationIcon: React.FC<{
  formationId: TeamFormation;
  className?: string;
}> = ({ formationId, className = 'w-4 h-4' }) => {
  switch (formationId) {
    case 'phalanx':
      return <Shield className={className} />;
    case 'wedge':
      return <Navigation className={className} />;
    case 'crescent':
      return <Moon className={className} />;
    case 'testudo':
      return <Compass className={className} />;
    case 'echelon':
      return <Flame className={className} />;
    case 'vanguard':
    default:
      return <Swords className={className} />;
  }
};
