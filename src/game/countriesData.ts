import { CountryNode, DifficultyMode } from '../types/game';

export const INITIAL_COUNTRIES: CountryNode[] = [
  {
    id: 'uzbekistan',
    name: 'Uzbekistan',
    uzName: "O'zbekiston (Temuriylar)",
    flag: '🇺🇿',
    color: '#0284c7', // Sky Blue
    position: [0, 0, 0],
    radius: 3.2,
    population: 500,
    maxPopulation: 1200,
    growthRate: 4,
    owner: 'player',
    neighbors: ['persia', 'ottoman', 'mongolia', 'sparta'],
    castleLevel: 3,
    capital: 'Samarqand',
  },
  {
    id: 'persia',
    name: 'Persian Empire',
    uzName: 'Forsiya Saltanati',
    flag: '🇮🇷',
    color: '#16a34a', // Emerald Green
    position: [-6.5, 0, 2.5],
    radius: 2.8,
    population: 260,
    maxPopulation: 900,
    growthRate: 2.5,
    owner: 'enemy1',
    neighbors: ['uzbekistan', 'ottoman', 'egypt'],
    castleLevel: 2,
    capital: 'Isfahon',
  },
  {
    id: 'ottoman',
    name: 'Ottoman Empire',
    uzName: 'Usmonli Imperiyasi',
    flag: '🇹🇷',
    color: '#ea580c', // Fiery Orange
    position: [-8, 0, -4.5],
    radius: 3.0,
    population: 380,
    maxPopulation: 1000,
    growthRate: 3.2,
    owner: 'enemy2',
    neighbors: ['persia', 'rome', 'sparta', 'uzbekistan'],
    castleLevel: 2,
    capital: 'Istanbul',
  },
  {
    id: 'rome',
    name: 'Roman Empire',
    uzName: 'Rim Imperiyasi',
    flag: '🇮🇹',
    color: '#dc2626', // Crimson Red
    position: [-13, 0, -1],
    radius: 3.1,
    population: 420,
    maxPopulation: 1100,
    growthRate: 3.5,
    owner: 'enemy1',
    neighbors: ['ottoman', 'sparta', 'britain'],
    castleLevel: 3,
    capital: 'Rim',
  },
  {
    id: 'sparta',
    name: 'Spartan Kingdom',
    uzName: 'Sparta Qirolligi',
    flag: '🇬🇷',
    color: '#ca8a04', // Bronze Gold
    position: [-3.5, 0, -6],
    radius: 2.6,
    population: 200,
    maxPopulation: 750,
    growthRate: 2.2,
    owner: 'neutral',
    neighbors: ['uzbekistan', 'ottoman', 'rome'],
    castleLevel: 2,
    capital: 'Sparta',
  },
  {
    id: 'mongolia',
    name: 'Mongol Horde',
    uzName: "Mo'g'ul Xonligi",
    flag: '🇲🇳',
    color: '#9333ea', // Royal Purple
    position: [7.5, 0, -3.5],
    radius: 3.0,
    population: 340,
    maxPopulation: 1000,
    growthRate: 3.0,
    owner: 'enemy2',
    neighbors: ['uzbekistan', 'china'],
    castleLevel: 2,
    capital: 'Qoraqurum',
  },
  {
    id: 'china',
    name: 'Imperial Dynasty',
    uzName: 'Sharq Sulolasi',
    flag: '🇨🇳',
    color: '#b91c1c', // Imperial Ruby
    position: [12.5, 0, 1.5],
    radius: 3.3,
    population: 450,
    maxPopulation: 1300,
    growthRate: 3.8,
    owner: 'enemy3',
    neighbors: ['mongolia', 'japan'],
    castleLevel: 3,
    capital: 'Pekin',
  },
  {
    id: 'japan',
    name: 'Shogunate Japan',
    uzName: 'Kunchiqar Shogunat',
    flag: '🇯🇵',
    color: '#ec4899', // Sakura Rose
    position: [13, 0, -6],
    radius: 2.5,
    population: 180,
    maxPopulation: 700,
    growthRate: 2.0,
    owner: 'neutral',
    neighbors: ['china', 'mongolia'],
    castleLevel: 2,
    capital: 'Kioto',
  },
  {
    id: 'egypt',
    name: 'Ancient Egypt',
    uzName: 'Qadimgi Misr',
    flag: '🇪🇬',
    color: '#eab308', // Pharaoh Gold
    position: [-5, 0, 7.5],
    radius: 2.7,
    population: 220,
    maxPopulation: 800,
    growthRate: 2.4,
    owner: 'neutral',
    neighbors: ['persia', 'uzbekistan'],
    castleLevel: 2,
    capital: 'Qohira',
  },
  {
    id: 'britain',
    name: 'Kingdom of Britain',
    uzName: 'Britaniya Qirolligi',
    flag: '🇬🇧',
    color: '#1d4ed8', // Royal Blue
    position: [-14, 0, -7.5],
    radius: 2.6,
    population: 290,
    maxPopulation: 850,
    growthRate: 2.6,
    owner: 'neutral',
    neighbors: ['rome'],
    castleLevel: 2,
    capital: 'London',
  },
];

export function configureCountriesForMode(
  mode: DifficultyMode,
  armyName: string = 'Temir Qanot',
  armyBanner: string = '🦅'
): CountryNode[] {
  const cloned = JSON.parse(JSON.stringify(INITIAL_COUNTRIES)) as CountryNode[];

  // Assign player's custom separate army name and banner to their starting territory
  const playerStart = cloned.find((c) => c.owner === 'player');
  if (playerStart) {
    playerStart.name = armyName;
    playerStart.uzName = armyName;
    playerStart.flag = armyBanner;
  }

  // Configure population and AI aggression based on mode
  switch (mode) {
    case 'easy':
      cloned.forEach((c) => {
        if (c.owner === 'player') {
          c.population = 650;
          c.growthRate = 5.5;
        } else if (c.owner.startsWith('enemy')) {
          c.population = Math.floor(c.population * 0.7);
          c.growthRate = 1.8;
        }
      });
      break;
    case 'normal':
      // standard balanced setup
      break;
    case 'hard':
      cloned.forEach((c) => {
        if (c.owner === 'player') {
          c.population = 400;
          c.growthRate = 3.5;
        } else if (c.owner.startsWith('enemy')) {
          c.population = Math.floor(c.population * 1.35);
          c.growthRate = 4.2;
        }
      });
      break;
    case 'impossible':
      cloned.forEach((c) => {
        if (c.owner === 'player') {
          c.population = 300;
          c.growthRate = 2.5;
        } else if (c.owner.startsWith('enemy')) {
          c.population = Math.floor(c.population * 1.8);
          c.growthRate = 5.5;
        }
      });
      break;
    case 'multiplayer':
      // Symmetrical 1v1 or 1v3 arena
      cloned.forEach((c) => {
        if (c.owner === 'player') {
          c.population = 500;
          c.growthRate = 4.0;
        } else if (c.id === 'china' || c.id === 'rome') {
          c.owner = 'enemy1'; // Primary rival player
          c.population = 500;
          c.growthRate = 4.0;
        }
      });
      break;
  }

  return cloned;
}
