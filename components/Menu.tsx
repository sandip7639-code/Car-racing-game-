
import React from 'react';
import { GameMode, RaceType } from '../types';

interface MenuProps {
  onStartRace: (type: RaceType) => void;
  onOpenGarage: () => void;
  onOpenLeaderboard: () => void;
  coins: number;
}

const Menu: React.FC<MenuProps> = ({ onStartRace, onOpenGarage, onOpenLeaderboard, coins }) => {
  return (
    <div className="relative h-screen w-screen overflow-hidden flex flex-col items-center justify-center bg-black">
      {/* Background Video/Image Overlay */}
      <div className="absolute inset-0 opacity-40">
        <img 
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=1200" 
          className="w-full h-full object-cover"
          alt="Background"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black"></div>
      </div>

      {/* Top Bar */}
      <div className="absolute top-0 w-full p-6 flex justify-between items-center z-10">
        <div className="text-2xl font-orbitron font-black text-cyan-400 tracking-widest italic uppercase">
          Turbo Speedway
        </div>
        <div className="flex items-center space-x-6">
          <div className="bg-gray-900/80 border border-gray-700 px-4 py-2 rounded-full flex items-center space-x-2">
            <span className="text-yellow-400 font-bold">🪙</span>
            <span className="font-orbitron text-sm">{coins.toLocaleString()}</span>
          </div>
          <button 
            onClick={onOpenLeaderboard}
            className="p-2 bg-gray-900/80 border border-gray-700 rounded-full hover:bg-cyan-500/20 transition-colors"
          >
            🏆
          </button>
        </div>
      </div>

      {/* Main Actions */}
      <div className="z-10 flex flex-col items-center space-y-6 max-w-md w-full px-6">
        <button 
          onClick={() => onStartRace(RaceType.CAREER)}
          className="w-full group relative overflow-hidden bg-cyan-600 hover:bg-cyan-500 py-6 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.5)]"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
          <span className="font-orbitron text-2xl font-black tracking-widest text-white">CAREER MODE</span>
        </button>

        <div className="grid grid-cols-2 gap-4 w-full">
          <button 
            onClick={() => onStartRace(RaceType.TIME_ATTACK)}
            className="bg-gray-900/80 border border-gray-700 hover:border-cyan-500 hover:bg-gray-800 py-4 rounded-xl transition-all flex flex-col items-center space-y-1"
          >
            <span className="text-xl">⏱️</span>
            <span className="font-orbitron text-xs tracking-widest text-gray-300">TIME ATTACK</span>
          </button>
          <button 
            onClick={() => onStartRace(RaceType.MULTIPLAYER)}
            className="bg-gray-900/80 border border-gray-700 hover:border-cyan-500 hover:bg-gray-800 py-4 rounded-xl transition-all flex flex-col items-center space-y-1"
          >
            <span className="text-xl">🌐</span>
            <span className="font-orbitron text-xs tracking-widest text-gray-300">MULTIPLAYER</span>
          </button>
        </div>

        <button 
          onClick={onOpenGarage}
          className="w-full bg-white text-black py-4 rounded-xl font-orbitron font-black tracking-widest hover:bg-gray-200 transition-colors shadow-lg"
        >
          THE GARAGE
        </button>
      </div>

      {/* Footer Info */}
      <div className="absolute bottom-8 text-gray-500 font-orbitron text-[10px] tracking-[0.3em]">
        VER 3.1.0 • POWERED BY GEMINI ENGINE
      </div>
    </div>
  );
};

export default Menu;
