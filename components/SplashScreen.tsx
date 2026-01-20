
import React from 'react';

interface SplashScreenProps {
  onStart: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onStart }) => {
  return (
    <div className="relative h-screen w-screen overflow-hidden flex flex-col items-center justify-center bg-black">
      {/* 8K Background Layer */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=100&w=2000" 
          className="w-full h-full object-cover scale-110 animate-[pulse_10s_infinite]"
          alt="8K Supercar"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black"></div>
      </div>

      {/* Cinematic Title */}
      <div className="z-10 text-center space-y-4">
        <div className="flex items-center justify-center space-x-4 mb-2">
          <span className="h-[1px] w-20 bg-cyan-500/50"></span>
          <span className="text-cyan-400 font-orbitron text-[10px] tracking-[0.8em] uppercase">ULTRA HIGH DEFINITION</span>
          <span className="h-[1px] w-20 bg-cyan-500/50"></span>
        </div>
        <h1 className="text-8xl md:text-9xl font-orbitron font-black italic text-white tracking-tighter drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
          TURBO<br/>
          <span className="text-cyan-500">SPEEDWAY</span>
        </h1>
        <div className="pt-12">
          <button 
            onClick={onStart}
            className="group relative px-20 py-6 overflow-hidden bg-white rounded-full transition-all hover:scale-110 active:scale-95"
          >
            <div className="absolute inset-0 bg-cyan-500 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            <span className="relative z-10 font-orbitron font-black text-2xl tracking-[0.2em] text-black group-hover:text-white transition-colors">
              START ENGINE
            </span>
          </button>
        </div>
      </div>

      {/* Lower Branding */}
      <div className="absolute bottom-12 flex flex-col items-center space-y-2 opacity-50">
        <div className="flex items-center space-x-3 text-white font-orbitron text-[10px] tracking-widest">
          <span>8K NATIVE</span>
          <span className="w-1 h-1 bg-gray-500 rounded-full"></span>
          <span>RAY TRACING ON</span>
          <span className="w-1 h-1 bg-gray-500 rounded-full"></span>
          <span>120 FPS UNLOCKED</span>
        </div>
        <div className="text-gray-500 text-[8px] tracking-[0.5em] font-inter">
          © 2025 HYPERION INTERACTIVE
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
