
import React, { useState } from 'react';
import Menu from './components/Menu';
import Garage from './components/Garage';
import GameEngine from './components/GameEngine';
import SplashScreen from './components/SplashScreen';
import { GameMode, PlayerProfile, RaceType, RaceResult, WeatherType, WeatherEffect } from './types';
import { CARS, TRACKS, INITIAL_COINS, WEATHER_EFFECTS } from './constants';
import { getRaceCommentary } from './services/geminiService';

const App: React.FC = () => {
  const [mode, setMode] = useState<GameMode>(GameMode.SPLASH);
  const [profile, setProfile] = useState<PlayerProfile>({
    name: 'Racer-1',
    coins: INITIAL_COINS,
    level: 1,
    selectedCarId: 'c1',
    completedRaces: 0,
    currentDamage: 0
  });
  const [unlockedCarIds, setUnlockedCarIds] = useState<string[]>(['c1']);
  const [lastResult, setLastResult] = useState<RaceResult | null>(null);
  const [commentary, setCommentary] = useState<string>('');
  const [currentWeather, setCurrentWeather] = useState<WeatherEffect>(WEATHER_EFFECTS[WeatherType.SUNNY]);

  const selectedCar = CARS.find(c => c.id === profile.selectedCarId) || CARS[0];
  const selectedTrack = TRACKS[0];

  const handleStartRace = (type: RaceType) => {
    const weatherTypes = Object.values(WeatherType);
    const randomWeather = WEATHER_EFFECTS[weatherTypes[Math.floor(Math.random() * weatherTypes.length)]];
    setCurrentWeather(randomWeather);
    setMode(GameMode.RACING);
  };

  const handleFinishRace = async (result: RaceResult) => {
    setLastResult(result);
    setProfile(prev => ({
      ...prev,
      coins: prev.coins + result.coinsEarned,
      completedRaces: prev.completedRaces + 1,
      currentDamage: result.damageTaken
    }));
    setMode(GameMode.FINISH);

    const text = await getRaceCommentary(selectedCar.name, selectedTrack.name, result.position);
    setCommentary(text);
  };

  const handlePurchaseCar = (carId: string, price: number) => {
    if (profile.coins >= price) {
      setProfile(prev => ({ ...prev, coins: prev.coins - price }));
      setUnlockedCarIds(prev => [...prev, carId]);
    }
  };

  const handleRepair = (cost: number) => {
    if (profile.coins >= cost) {
      setProfile(prev => ({ ...prev, coins: prev.coins - cost, currentDamage: 0 }));
    }
  };

  const handleSelectCar = (carId: string) => {
    setProfile(prev => ({ ...prev, selectedCarId: carId }));
  };

  return (
    <div className="min-h-screen w-screen bg-black">
      {mode === GameMode.SPLASH && (
        <SplashScreen onStart={() => setMode(GameMode.MENU)} />
      )}

      {mode === GameMode.MENU && (
        <Menu 
          coins={profile.coins}
          onStartRace={handleStartRace}
          onOpenGarage={() => setMode(GameMode.GARAGE)}
          onOpenLeaderboard={() => setMode(GameMode.LEADERBOARD)}
        />
      )}

      {mode === GameMode.GARAGE && (
        <Garage 
          coins={profile.coins}
          selectedCarId={profile.selectedCarId}
          unlockedCarIds={unlockedCarIds}
          currentDamage={profile.currentDamage}
          onBack={() => setMode(GameMode.MENU)}
          onSelectCar={handleSelectCar}
          onPurchaseCar={handlePurchaseCar}
          onRepair={handleRepair}
        />
      )}

      {mode === GameMode.RACING && (
        <GameEngine 
          car={selectedCar}
          track={selectedTrack}
          weather={currentWeather}
          initialDamage={profile.currentDamage}
          onFinish={handleFinishRace}
          onExit={() => setMode(GameMode.MENU)}
        />
      )}

      {mode === GameMode.FINISH && lastResult && (
        <div className="h-screen w-screen flex items-center justify-center bg-black/90 p-8">
          <div className="max-w-2xl w-full bg-gray-900 border border-gray-800 rounded-3xl p-10 text-center space-y-8 animate-in fade-in zoom-in duration-500">
             <div className="space-y-2">
                <h1 className="text-6xl font-black font-orbitron italic text-white uppercase tracking-tighter">Event Complete</h1>
                <div className="text-cyan-400 font-orbitron tracking-[0.5em] text-[10px]">REMETRIC DIAGNOSTICS</div>
             </div>

             <div className="grid grid-cols-4 gap-4">
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                   <div className="text-3xl font-black font-orbitron text-white italic">#{lastResult.position}</div>
                   <div className="text-[8px] text-gray-500 font-orbitron uppercase tracking-widest mt-1">RANK</div>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                   <div className="text-2xl font-black font-orbitron text-yellow-400">+{lastResult.coinsEarned}</div>
                   <div className="text-[8px] text-gray-500 font-orbitron uppercase tracking-widest mt-1">COINS</div>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                   <div className="text-2xl font-black font-orbitron text-white">
                    {Math.floor(lastResult.time / 60)}:{(lastResult.time % 60).toFixed(2).padStart(5, '0')}
                   </div>
                   <div className="text-[8px] text-gray-500 font-orbitron uppercase tracking-widest mt-1">TIME</div>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                   <div className={`text-2xl font-black font-orbitron ${lastResult.damageTaken > 10 ? 'text-red-500' : 'text-green-500'}`}>
                    {Math.floor(profile.currentDamage)}%
                   </div>
                   <div className="text-[8px] text-gray-500 font-orbitron uppercase tracking-widest mt-1">STATUS</div>
                </div>
             </div>

             <div className="bg-cyan-500/5 border border-cyan-500/20 p-8 rounded-3xl backdrop-blur-md">
                <p className="text-xl text-white italic font-medium leading-relaxed drop-shadow-sm">
                  "{commentary || "Analyzing race performance..."}"
                </p>
             </div>

             <button 
                onClick={() => setMode(GameMode.MENU)}
                className="w-full py-6 bg-white text-black font-orbitron font-black tracking-[0.3em] rounded-2xl hover:bg-cyan-500 hover:text-white transition-all shadow-2xl uppercase"
             >
                Continue Career
             </button>
          </div>
        </div>
      )}

      {mode === GameMode.LEADERBOARD && (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-black p-8 animate-in fade-in slide-in-from-bottom-10 duration-500">
           <div className="max-w-2xl w-full space-y-8">
              <div className="flex justify-between items-center px-4">
                 <div className="space-y-1">
                   <h2 className="text-5xl font-black font-orbitron italic text-white tracking-widest">WORLD RANKS</h2>
                   <div className="text-[10px] text-cyan-500 font-orbitron tracking-[0.4em] uppercase">ULTRA HD GLOBAL STANDINGS</div>
                 </div>
                 <button onClick={() => setMode(GameMode.MENU)} className="p-3 bg-white/5 border border-white/10 rounded-full text-white font-orbitron text-xs hover:bg-white/10 transition-colors">✕</button>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/5 rounded-[40px] overflow-hidden shadow-2xl">
                {[
                  { name: 'DriftKing_99', time: '1:12.45', car: 'Zenith X' },
                  { name: 'NeonPulse', time: '1:14.20', car: 'Midnight Drifter' },
                  { name: profile.name + ' (YOU)', time: '--:--', car: selectedCar.name },
                  { name: 'NitroSpeed', time: '1:18.88', car: 'Vulcan GT' },
                  { name: 'ApexHunter', time: '1:21.05', car: 'Neon Sprinter' }
                ].map((r, i) => (
                  <div key={i} className={`flex items-center justify-between p-8 border-b border-white/5 hover:bg-white/5 transition-all ${r.name.includes('(YOU)') ? 'bg-cyan-500/10' : ''}`}>
                    <div className="flex items-center space-x-8">
                      <span className="font-orbitron text-3xl font-black italic text-gray-800">0{i+1}</span>
                      <div>
                        <div className="font-bold text-white text-xl tracking-tight">{r.name}</div>
                        <div className="text-[10px] text-gray-500 font-orbitron tracking-[0.3em] uppercase mt-1">{r.car}</div>
                      </div>
                    </div>
                    <div className="text-right">
                       <div className="font-orbitron text-2xl text-cyan-400 font-black italic">{r.time}</div>
                       <div className="text-[8px] text-gray-600 font-orbitron uppercase tracking-widest mt-1">RECORD TIME</div>
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
