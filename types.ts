
export enum GameMode {
  SPLASH = 'SPLASH',
  MENU = 'MENU',
  GARAGE = 'GARAGE',
  RACING = 'RACING',
  LEADERBOARD = 'LEADERBOARD',
  FINISH = 'FINISH'
}

export enum RaceType {
  CAREER = 'CAREER',
  MULTIPLAYER = 'MULTIPLAYER',
  TIME_ATTACK = 'TIME_ATTACK'
}

export enum WeatherType {
  SUNNY = 'SUNNY',
  RAINY = 'RAINY',
  FOGGY = 'FOGGY'
}

export interface WeatherEffect {
  type: WeatherType;
  handlingMultiplier: number;
  visibility: number; // 0 to 1
  accelerationMultiplier: number;
}

export interface CarStats {
  speed: number;
  acceleration: number;
  handling: number;
  nitrous: number;
}

export interface Car {
  id: string;
  name: string;
  image: string;
  price: number;
  unlocked: boolean;
  stats: CarStats;
  color: string;
}

export interface Track {
  id: string;
  name: string;
  location: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  length: number;
  image: string;
}

export interface PlayerProfile {
  name: string;
  coins: number;
  level: number;
  selectedCarId: string;
  completedRaces: number;
  currentDamage: number; // 0 (perfect) to 100 (destroyed)
}

export interface RaceResult {
  position: number;
  time: number;
  coinsEarned: number;
  xpEarned: number;
  damageTaken: number;
}
