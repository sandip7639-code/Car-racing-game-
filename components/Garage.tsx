
import React, { useState, useEffect } from 'react';
import { Car, CarStats } from '../types';
import { CARS, REPAIR_COST_PER_PERCENT } from '../constants';
import { getCarUpgradeAdvice } from '../services/geminiService';

interface GarageProps {
  coins: number;
  onBack: () => void;
  onSelectCar: (carId: string) => void;
  selectedCarId: string;
  onPurchaseCar: (carId: string, price: number) => void;
  onRepair: (cost: number) => void;
  unlockedCarIds: string[];
  currentDamage: number;
}

const Garage: React.FC<GarageProps> = ({ 
  coins, 
  onBack, 
  onSelectCar, 
  selectedCarId, 
  onPurchaseCar,
  onRepair,
  unlockedCarIds,
  currentDamage
}) => {
  const [currentCarIndex, setCurrentCarIndex] = useState(
    CARS.findIndex(c => c.id === selectedCarId) || 0
  );
  const [advice, setAdvice] = useState<string>("Loading tuner advice...");

  const car = CARS[currentCarIndex];
  const isUnlocked = unlockedCarIds.includes(car.id);
  const repairCost = Math.ceil(currentDamage * REPAIR_COST_PER_PERCENT);

  useEffect(() => {
    getCarUpgradeAdvice(car.name, car.stats).then(setAdvice);
  }, [car]);

  const nextCar = () => setCurrentCarIndex((prev) => (prev + 1) % CARS.length);
  const prevCar = () => setCurrentCarIndex((prev) => (prev - 1 + CARS.length) % CARS.length);

  const StatBar = ({ label, value, color, penalty = 0 }: { label: string, value: number, color: string, penalty?: number }) => (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] font-orbitron text-gray-400 uppercase tracking-widest">
        <span>{label}</span>
        <span>{Math.max(0, value - penalty)}% {penalty > 0 && <span className="text-red-500">(-{penalty})</span>}</span>
      </div>
      <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
        <div 
          className="h-full transition-all duration-500 ease-out"
          style={{ width: `${Math.max(0, value - penalty)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen bg-[#050505] flex flex-col">
      <div className="p-6 flex justify-between items-center border-b border-gray-800">
        <button onClick={onBack} className="text-gray-400 hover:text-white flex items-center space-x-2">
          <span>←</span>
          <span className="font-orbitron text-sm tracking-widest">BACK</span>
        </button>
        <div className="font-orbitron text-xl font-black text-white italic">THE GARAGE</div>
        <div className="bg-gray-900 border border-gray-700 px-4 py-1.5 rounded-full flex items-center space-x-2">
          <span className="text-yellow-400 text-sm">🪙</span>
          <span className="font-orbitron text-sm">{coins.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-center p-6 gap-12">
        <div className="relative flex-1 flex flex-col items-center">
          <div className="absolute -top-12 text-6xl font-black opacity-5 select-none font-orbitron italic">
            {car.name.toUpperCase()}
          </div>
          
          <div className="relative w-full max-w-lg aspect-video">
            <img 
              src={car.image} 
              alt={car.name} 
              className={`w-full h-full object-cover rounded-3xl shadow-2xl border-2 transition-all ${currentDamage > 50 ? 'border-red-500 grayscale-[0.3]' : 'border-gray-800'}`}
            />
            {currentDamage > 0 && car.id === selectedCarId && (
              <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded font-orbitron text-[10px] tracking-widest font-black italic shadow-lg">
                DAMAGED: {currentDamage}%
              </div>
            )}
            <button onClick={prevCar} className="absolute left-[-20px] top-1/2 -translate-y-1/2 bg-gray-900/80 p-4 rounded-full border border-gray-700 hover:bg-cyan-500/20">←</button>
            <button onClick={nextCar} className="absolute right-[-20px] top-1/2 -translate-y-1/2 bg-gray-900/80 p-4 rounded-full border border-gray-700 hover:bg-cyan-500/20">→</button>
          </div>

          <div className="mt-8 text-center">
            <h2 className="text-4xl font-black font-orbitron italic text-white tracking-tighter uppercase">{car.name}</h2>
          </div>
        </div>

        <div className="w-full md:w-96 space-y-6 bg-gray-900/50 p-8 rounded-3xl border border-gray-800">
          <div className="space-y-4">
            <StatBar label="Top Speed" value={car.stats.speed} color="#06b6d4" penalty={car.id === selectedCarId ? Math.floor(currentDamage / 3) : 0} />
            <StatBar label="Acceleration" value={car.stats.acceleration} color="#f43f5e" penalty={car.id === selectedCarId ? Math.floor(currentDamage / 2) : 0} />
            <StatBar label="Handling" value={car.stats.handling} color="#10b981" penalty={car.id === selectedCarId ? Math.floor(currentDamage / 2) : 0} />
          </div>

          <div className="pt-4 border-t border-gray-800">
            <div className="text-[10px] font-orbitron text-cyan-400 mb-2 tracking-[0.2em] uppercase">Tuner Advice:</div>
            <p className="text-sm text-gray-300 italic">"{advice}"</p>
          </div>

          {car.id === selectedCarId && currentDamage > 0 && (
            <button 
              onClick={() => onRepair(repairCost)}
              disabled={coins < repairCost}
              className={`w-full py-4 rounded-xl font-orbitron font-black tracking-widest transition-all flex justify-center items-center space-x-2 bg-red-600 text-white hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <span>REPAIR HULL (🪙{repairCost.toLocaleString()})</span>
            </button>
          )}

          {isUnlocked ? (
            <button 
              onClick={() => onSelectCar(car.id)}
              disabled={selectedCarId === car.id}
              className={`w-full py-4 rounded-xl font-orbitron font-black tracking-widest transition-all ${
                selectedCarId === car.id 
                ? 'bg-gray-800 text-gray-500 cursor-default' 
                : 'bg-cyan-600 text-white hover:bg-cyan-500 shadow-lg shadow-cyan-900/20'
              }`}
            >
              {selectedCarId === car.id ? 'SELECTED' : 'SELECT CAR'}
            </button>
          ) : (
            <button 
              onClick={() => onPurchaseCar(car.id, car.price)}
              disabled={coins < car.price}
              className={`w-full py-4 rounded-xl font-orbitron font-black tracking-widest transition-all flex justify-center items-center space-x-2 ${
                coins >= car.price 
                ? 'bg-yellow-500 text-black hover:bg-yellow-400' 
                : 'bg-gray-800 text-gray-500 cursor-not-allowed opacity-50'
              }`}
            >
              <span>UNLOCK FOR</span>
              <span className="flex items-center">
                <span className="text-lg mr-1">🪙</span>
                {car.price.toLocaleString()}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Garage;
