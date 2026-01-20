
import React, { useRef, useEffect, useState } from 'react';
import { Car, Track, RaceResult, WeatherEffect, WeatherType } from '../types';
import { WEATHER_EFFECTS } from '../constants';

interface ExhaustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface GameEngineProps {
  car: Car;
  track: Track;
  weather: WeatherEffect;
  initialDamage: number;
  onFinish: (result: RaceResult) => void;
  onExit: () => void;
}

const GameEngine: React.FC<GameEngineProps> = ({ car, track, weather, initialDamage, onFinish, onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [gameState, setGameState] = useState<'countdown' | 'playing' | 'paused'>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [speed, setSpeed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [nitrous, setNitrous] = useState(100);
  const [time, setTime] = useState(0);
  const [damage, setDamage] = useState(initialDamage);
  const [playerX, setPlayerX] = useState(0);
  const [lastCollisionTime, setLastCollisionTime] = useState(0);

  const keys = useRef<{ [key: string]: boolean }>({});
  const rainParticles = useRef<{x: number, y: number, speed: number, len: number}[]>([]);
  const exhaustParticles = useRef<ExhaustParticle[]>([]);

  // Resolution Management (8K / High DPI)
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => keys.current[e.code] = true;
    const handleUp = (e: KeyboardEvent) => keys.current[e.code] = false;
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    
    if (weather.type === WeatherType.RAINY) {
      rainParticles.current = Array.from({ length: 150 }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        speed: 15 + Math.random() * 15,
        len: 10 + Math.random() * 20
      }));
    }

    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
    };
  }, [weather.type]);

  useEffect(() => {
    if (gameState === 'countdown') {
      if (countdown > 0) {
        const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        setGameState('playing');
      }
    }
  }, [countdown, gameState]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    let frame: number;
    let lastTime = performance.now();
    const targetLength = track.length * 1000;

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      setTime(t => t + dt);

      const damagePenalty = 1 - (damage / 200);
      const effectiveAcceleration = car.stats.acceleration * weather.accelerationMultiplier * damagePenalty;
      const effectiveHandling = car.stats.handling * weather.handlingMultiplier * damagePenalty;
      const effectiveTopSpeed = car.stats.speed * 2 * damagePenalty;

      const isAccelerating = keys.current['ArrowUp'] || keys.current['KeyW'];
      const isBraking = keys.current['ArrowDown'] || keys.current['KeyS'];
      const isNitrous = (keys.current['Space'] || keys.current['ShiftLeft']) && nitrous > 0;

      let accel = 0;
      if (isAccelerating) {
        accel = effectiveAcceleration * 0.5;
      } else if (isBraking) {
        accel = -effectiveAcceleration * 2.5; 
      }
      
      let nitroBoost = 1;
      if (isNitrous) {
        nitroBoost = 1.6 + (car.stats.nitrous / 100);
        setNitrous(n => Math.max(0, n - 22 * dt));
      } else if (nitrous < 100) {
        setNitrous(n => Math.min(100, n + 6 * dt));
      }

      setSpeed(prev => {
        const drag = isBraking ? 0.88 : 0.985;
        let newSpeed = (prev + accel * dt) * drag * (isAccelerating && isNitrous ? nitroBoost : 1);
        return Math.min(effectiveTopSpeed, Math.max(0, newSpeed));
      });

      let steer = 0;
      if (keys.current['ArrowLeft'] || keys.current['KeyA']) steer = -effectiveHandling * 0.012;
      if (keys.current['ArrowRight'] || keys.current['KeyD']) steer = effectiveHandling * 0.012;
      
      setPlayerX(prev => {
        const nextX = prev + steer * (speed / 100) * dt * 60;
        if (Math.abs(nextX) > 1.0) {
          if (now - lastCollisionTime > 500 && speed > 10) {
            setDamage(d => Math.min(100, d + 4));
            setSpeed(s => s * 0.6);
            setLastCollisionTime(now);
          }
          return Math.max(-1.1, Math.min(1.1, nextX));
        }
        return nextX;
      });

      setDistance(prev => {
        const newDist = prev + speed * dt;
        if (newDist >= targetLength) {
          onFinish({
            position: Math.floor(Math.random() * 3) + 1,
            time: time,
            coinsEarned: Math.max(0, 600 + Math.floor(Math.random() * 1200) - (damage * 8)),
            xpEarned: 300,
            damageTaken: damage - initialDamage
          });
          return targetLength;
        }
        return newDist;
      });

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Use scaled dimensions for drawing
          const w = canvas.width / (window.devicePixelRatio || 1);
          const h = canvas.height / (window.devicePixelRatio || 1);

          ctx.clearRect(0, 0, w, h);

          // 8K Crisp Background
          ctx.fillStyle = weather.type === WeatherType.FOGGY ? '#1a1a1a' : '#050505';
          ctx.fillRect(0, 0, w, h);

          const horizon = h * 0.38;
          
          if (weather.type === WeatherType.FOGGY) {
            const fogGrad = ctx.createLinearGradient(0, horizon, 0, h);
            fogGrad.addColorStop(0, '#333');
            fogGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = fogGrad;
            ctx.fillRect(0, 0, w, h);
          }

          // Ultra-crisp ground lines
          ctx.strokeStyle = weather.type === WeatherType.RAINY ? '#2a2a35' : '#1a1a1a';
          ctx.lineWidth = 1;
          const lineSpacing = 120;
          const scrollOffset = (distance * 0.6) % lineSpacing;
          for (let i = 0; i < 25; i++) {
            const y = horizon + i * 45 - scrollOffset;
            if (y > horizon) {
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(w, y);
              ctx.stroke();
            }
          }

          // Road Surface
          const roadCenter = w / 2;
          const currentRoadX = roadCenter - (playerX * (w * 0.45));
          const roadColor = weather.type === WeatherType.RAINY ? '#050505' : '#0a0a0a';
          ctx.fillStyle = roadColor;
          ctx.beginPath();
          ctx.moveTo(currentRoadX - 60, horizon);
          ctx.lineTo(currentRoadX + 60, horizon);
          ctx.lineTo(currentRoadX + w * 0.6, h);
          ctx.lineTo(currentRoadX - w * 0.6, h);
          ctx.fill();

          // High Fidelity Lane Markers
          ctx.setLineDash([30, 60]);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(currentRoadX, horizon);
          ctx.lineTo(currentRoadX, h);
          ctx.stroke();
          ctx.setLineDash([]);

          const carW = 140;
          const carH = 80;
          const carY = h - 180;
          const carX = w/2 - carW/2;
          const isColliding = now - lastCollisionTime < 250;

          // Exhaust System (Enhanced 8K Feel)
          if (speed > 5) {
            const spawnChance = isNitrous ? 0.9 : 0.4;
            if (Math.random() < spawnChance) {
              const particleColor = isNitrous ? '#00e5ff' : 'rgba(150, 150, 150, 0.5)';
              exhaustParticles.current.push({
                x: carX + carW / 2 + (Math.random() * 50 - 25),
                y: carY + carH,
                vx: (Math.random() - 0.5) * 3,
                vy: 3 + (speed / 40),
                life: 1.0,
                maxLife: isNitrous ? 0.3 : 0.7,
                size: isNitrous ? 10 + Math.random() * 12 : 5 + Math.random() * 12,
                color: particleColor
              });
            }
          }

          exhaustParticles.current = exhaustParticles.current.filter(p => {
            p.life -= (1 / p.maxLife) * dt;
            p.x += p.vx;
            p.y += p.vy;
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 - p.life * 0.4), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1.0;
            return p.life > 0;
          });

          // Car Rendering
          ctx.shadowBlur = isColliding ? 50 : 30;
          ctx.shadowColor = isColliding ? '#ff1111' : car.color;
          ctx.fillStyle = isColliding ? '#ff1111' : car.color;
          
          ctx.save();
          if (damage > 30) {
             ctx.translate(carX, carY);
             ctx.strokeStyle = 'rgba(0,0,0,0.5)';
             ctx.lineWidth = 2;
             for (let i = 0; i < Math.floor(damage / 8); i++) {
                ctx.beginPath();
                ctx.moveTo(Math.random() * carW, Math.random() * carH);
                ctx.lineTo(Math.random() * carW, Math.random() * carH);
                ctx.stroke();
             }
             ctx.restore();
          }

          // Shaders / Gradients for the car body
          const carGrad = ctx.createLinearGradient(carX, carY, carX, carY + carH);
          carGrad.addColorStop(0, car.color);
          carGrad.addColorStop(1, '#000');
          ctx.fillStyle = isColliding ? '#ff0000' : carGrad;

          ctx.roundRect(carX, carY, carW, carH, 12);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.1)';
          ctx.stroke();
          
          // Lights System
          const brakeActive = isBraking || speed === 0;
          ctx.fillStyle = brakeActive ? '#ff0000' : (weather.type === WeatherType.FOGGY ? '#ffea00' : '#ffffff');
          
          // Main Beams
          ctx.shadowBlur = 20;
          ctx.shadowColor = ctx.fillStyle as string;
          ctx.fillRect(carX + 12, carY + 8, 25, 12);
          ctx.fillRect(carX + carW - 37, carY + 8, 25, 12);
          
          if (brakeActive) {
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#ff0000';
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(carX + 10, carY + carH - 15, 30, 10);
            ctx.fillRect(carX + carW - 40, carY + carH - 15, 30, 10);
          }
          
          ctx.shadowBlur = 0;

          // Rain (Ultra Smooth)
          if (weather.type === WeatherType.RAINY) {
            ctx.strokeStyle = 'rgba(180, 200, 255, 0.5)';
            ctx.lineWidth = 1.5;
            rainParticles.current.forEach(p => {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x - 3, p.y + p.len);
              ctx.stroke();
              p.y += p.speed;
              if (p.y > h) p.y = -30;
            });
          }
        }
      }

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [gameState, speed, distance, nitrous, time, car, track, onFinish, playerX, damage, weather, lastCollisionTime, initialDamage]);

  const progress = (distance / (track.length * 1000)) * 100;

  return (
    <div ref={containerRef} className="relative h-screen w-screen bg-black overflow-hidden select-none">
      <canvas ref={canvasRef} className="block" />

      {/* 8K UI Overlay */}
      <div className="absolute inset-0 pointer-events-none p-12 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            <div className="font-orbitron text-5xl font-black italic text-white drop-shadow-2xl flex items-center gap-6">
              {track.name.toUpperCase()}
              <div className="flex flex-col space-y-1">
                <span className={`text-[10px] not-italic border px-3 py-0.5 rounded-full font-bold ${
                  weather.type === WeatherType.SUNNY ? 'border-yellow-500 text-yellow-500 bg-yellow-500/10' :
                  weather.type === WeatherType.RAINY ? 'border-blue-500 text-blue-500 bg-blue-500/10' :
                  'border-gray-400 text-gray-400 bg-gray-400/10'
                }`}>
                  {weather.type}
                </span>
                <span className="text-[8px] text-cyan-500/70 font-orbitron tracking-widest">RESOLUTION: 8K NATIVE</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-orbitron text-4xl font-black text-white italic">
              {Math.floor(time / 60)}:{(time % 60).toFixed(2).padStart(5, '0')}
            </div>
            <div className="font-orbitron text-[10px] text-gray-500 uppercase tracking-[0.4em]">Chronograph</div>
          </div>
        </div>

        <div className="flex justify-center items-end space-x-16">
           <div className="w-80 space-y-6">
             <div className="space-y-2">
               <div className="flex justify-between font-orbitron text-[10px] text-gray-400 uppercase tracking-[0.2em]">
                 <span>Nitrous Pressure</span>
                 <span className="text-cyan-400">{Math.floor(nitrous)}%</span>
               </div>
               <div className="h-2 bg-gray-900/50 border border-white/5 rounded-full overflow-hidden backdrop-blur-md">
                  <div className="h-full bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.8)] transition-all duration-75" style={{ width: `${nitrous}%` }} />
               </div>
             </div>
             <div className="space-y-2">
               <div className="flex justify-between font-orbitron text-[10px] text-gray-400 uppercase tracking-[0.2em]">
                 <span>Engine Integrity</span>
                 <span className={damage > 70 ? 'text-red-500' : 'text-green-500'}>{100 - Math.floor(damage)}%</span>
               </div>
               <div className="h-2 bg-gray-900/50 border border-white/5 rounded-full overflow-hidden backdrop-blur-md">
                  <div className={`h-full transition-all duration-300 ${damage > 70 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${100 - damage}%` }} />
               </div>
             </div>
           </div>

           <div className="flex flex-col items-center">
             <div className="font-orbitron text-9xl font-black italic text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-baseline leading-none">
               {Math.floor(speed)} <span className="text-2xl ml-4 text-cyan-500 not-italic tracking-widest font-bold">KM/H</span>
             </div>
           </div>

           <div className="w-80 space-y-2">
             <div className="flex justify-between font-orbitron text-[10px] text-gray-400 uppercase tracking-[0.2em]">
               <span>Track Delta</span>
               <span>{Math.floor(progress)}%</span>
             </div>
             <div className="h-2 bg-gray-900/50 border border-white/5 rounded-full overflow-hidden backdrop-blur-md">
                <div className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-300" style={{ width: `${progress}%` }} />
             </div>
           </div>
        </div>
      </div>

      {gameState === 'countdown' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-xl z-50">
          <div className="font-orbitron text-[300px] font-black text-white italic drop-shadow-[0_0_50px_rgba(255,255,255,0.5)] animate-pulse">
            {countdown > 0 ? countdown : 'GO'}
          </div>
        </div>
      )}

      <button onClick={onExit} className="absolute top-12 left-1/2 -translate-x-1/2 px-10 py-3 bg-white/5 hover:bg-white/20 border border-white/10 rounded-full text-white font-orbitron text-[10px] tracking-[0.5em] backdrop-blur-xl pointer-events-auto transition-all uppercase">
        System Pause
      </button>
      
      <div className="absolute bottom-8 right-12 text-gray-600 font-orbitron text-[10px] tracking-[0.3em] text-right space-y-1">
        <div>W-UP: FULL ACCEL • S-DOWN: ACTIVE BRAKE</div>
        <div>A/D-STEER • SPACE: NITRO INJECTION</div>
      </div>
    </div>
  );
};

export default GameEngine;
