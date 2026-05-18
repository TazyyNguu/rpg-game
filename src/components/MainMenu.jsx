import React, { useEffect, useRef, useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Play, ShieldAlert, Sparkles, Volume2, VolumeX, LogOut, KeyRound } from 'lucide-react';
import { audio } from '../utils/audio';

export default function MainMenu({ onStartGame, onShowAuth }) {
  const { user, username, level, coins, activeDress, logoutUser } = useGameState();
  const [isMuted, setIsMuted] = useState(false);
  const canvasRef = useRef(null);

  // Background particle effects in Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Seed spark particles
    const particles = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height + canvas.height,
        size: Math.random() * 3 + 1,
        speedY: -(Math.random() * 1.5 + 0.5),
        speedX: Math.random() * 0.8 - 0.4,
        alpha: Math.random() * 0.6 + 0.2,
        decay: Math.random() * 0.002 + 0.001
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw a subtle radial vignette glow
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 50,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.7
      );
      grad.addColorStop(0, '#0a0914');
      grad.addColorStop(1, '#020205');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw sparks
      particles.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.alpha -= p.decay;

        if (p.y < 0 || p.alpha <= 0) {
          p.y = canvas.height + Math.random() * 50;
          p.x = Math.random() * canvas.width;
          p.alpha = Math.random() * 0.6 + 0.2;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 215, 0, ${p.alpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#FFD700';
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleMuteToggle = () => {
    const muted = audio.toggleMute();
    setIsMuted(muted);
    if (!muted) {
      audio.playBGM();
    }
  };

  // Start BGM on first interaction
  const handlePlayClick = () => {
    audio.playBGM();
    onStartGame();
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 overflow-hidden">
      {/* Background sparks */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0" />

      {/* Top Bar controls */}
      <div className="relative z-10 w-full flex justify-between items-center">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/50 border border-slate-800 backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-amber-400 animate-spin-slow" />
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-300">NetGuard Fantasy v1.0</span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleMuteToggle}
            className="p-3 rounded-full bg-slate-900/60 border border-slate-700/50 text-amber-400 hover:text-amber-300 hover:border-amber-500/40 shadow-glass transition-all hover:scale-105 cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          {user ? (
            <button
              onClick={logoutUser}
              className="px-4 py-2.5 rounded-full bg-red-950/60 border border-red-500/30 text-red-400 hover:text-red-300 hover:border-red-500/50 shadow-glass transition-all hover:scale-105 flex items-center gap-2 cursor-pointer text-xs font-semibold"
            >
              <LogOut className="w-4 h-4" />
              <span>Leave Gate</span>
            </button>
          ) : (
            <button
              onClick={onShowAuth}
              className="px-4 py-2.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:text-amber-300 hover:border-amber-500/50 shadow-glow-gold transition-all hover:scale-105 flex items-center gap-2 cursor-pointer text-xs font-semibold"
            >
              <KeyRound className="w-4 h-4" />
              <span>Cloud Sync</span>
            </button>
          )}
        </div>
      </div>

      {/* Central Cinematic Title Card */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto">
        <h1 className="text-4xl md:text-6xl font-black font-serif tracking-widest text-amber-300 uppercase glow-gold-text mb-4 max-w-4xl select-none leading-none">
          Chibi Magic <br />
          <span className="text-xl md:text-2xl tracking-widest block text-slate-300 mt-2 glow-sky-text">
            Academy RPG
          </span>
        </h1>
        <p className="text-xs md:text-sm text-slate-400 max-w-lg mb-8 tracking-wide font-sans">
          Equip wooden wands, customize your cute spectacles and school uniforms, interact with Principal Merlin, and defend the academy corridors against translucent ghosts!
        </p>

        {/* Big Entry Button */}
        <button
          onClick={handlePlayClick}
          className="group relative px-10 py-5 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-400 text-slate-950 font-black tracking-widest uppercase text-sm shadow-glow-gold transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-3 overflow-hidden border border-amber-300/30"
        >
          {/* Subtle reflection shine */}
          <div className="absolute top-0 -left-[100%] w-[50%] h-full bg-white/20 skew-x-[30deg] group-hover:left-[150%] transition-all duration-1000 ease-out pointer-events-none"></div>
          <Play className="w-5 h-5 fill-slate-950 stroke-none" />
          <span>Enter Realm</span>
        </button>

        {/* Character recap panel */}
        <div className="mt-8 p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 max-w-xs w-full text-center shadow-glass backdrop-blur-md">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Active Character Profile</p>
          <p className="text-sm font-bold text-amber-400">{username}</p>
          <div className="flex justify-around items-center mt-2.5 text-xs text-slate-400">
            <div>
              <span className="text-[10px] text-slate-500 block">Level</span>
              <span className="font-semibold text-slate-300">{level}</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div>
              <span className="text-[10px] text-slate-500 block">Wallet</span>
              <span className="font-semibold text-amber-300">{coins} 💰</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div>
              <span className="text-[10px] text-slate-500 block">Dressing</span>
              <span className="font-semibold text-slate-300 capitalize">{activeDress.replace('_', ' ')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer bar */}
      <div className="relative z-10 w-full text-center text-[10px] text-slate-500 tracking-wider">
        <p>© 2026 Advanced Game Studio. Built using Three.js, React & Supabase MCP.</p>
      </div>
    </div>
  );
}
