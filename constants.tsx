
import { Car, Track, WeatherType, WeatherEffect } from './types';

export const INITIAL_COINS = 5000;
export const REPAIR_COST_PER_PERCENT = 50;

export const WEATHER_EFFECTS: Record<WeatherType, WeatherEffect> = {
  [WeatherType.SUNNY]: {
    type: WeatherType.SUNNY,
    handlingMultiplier: 1.0,
    visibility: 1.0,
    accelerationMultiplier: 1.0
  },
  [WeatherType.RAINY]: {
    type: WeatherType.RAINY,
    handlingMultiplier: 0.7,
    visibility: 0.8,
    accelerationMultiplier: 0.9
  },
  [WeatherType.FOGGY]: {
    type: WeatherType.FOGGY,
    handlingMultiplier: 0.9,
    visibility: 0.4,
    accelerationMultiplier: 1.0
  }
};

export const CARS: Car[] = [
  {
    id: 'c1',
    name: 'Neon Sprinter',
    image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=400',
    price: 0,
    unlocked: true,
    stats: { speed: 60, acceleration: 70, handling: 80, nitrous: 50 },
    color: '#00f2ff'
  },
  {
    id: 'c2',
    name: 'Vulcan GT',
    image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=400',
    price: 15000,
    unlocked: false,
    stats: { speed: 85, acceleration: 65, handling: 60, nitrous: 70 },
    color: '#ff4d4d'
  },
  {
    id: 'c3',
    name: 'Midnight Drifter',
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=400',
    price: 35000,
    unlocked: false,
    stats: { speed: 75, acceleration: 90, handling: 95, nitrous: 40 },
    color: '#a855f7'
  },
  {
    id: 'c4',
    name: 'Zenith X',
    image: 'https://images.unsplash.com/photo-1542362567-b058c02b9ac1?auto=format&fit=crop&q=80&w=400',
    price: 100000,
    unlocked: false,
    stats: { speed: 100, acceleration: 95, handling: 85, nitrous: 90 },
    color: '#fbbf24'
  }
];

export const TRACKS: Track[] = [
  {
    id: 't1',
    name: 'Tokyo Neon',
    location: 'Tokyo, Japan',
    difficulty: 'Medium',
    length: 3.2,
    image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 't2',
    name: 'Monaco Coast',
    location: 'Monaco',
    difficulty: 'Hard',
    length: 2.8,
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 't3',
    name: 'Sahara Sands',
    location: 'Egypt',
    difficulty: 'Easy',
    length: 4.5,
    image: 'https://images.unsplash.com/photo-1509316785289-025f54246b21?auto=format&fit=crop&q=80&w=600'
  }
];
