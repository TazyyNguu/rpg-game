import React, { useState, useEffect, useRef } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Mail, Lock, User, Sparkles, Gamepad2, Shield, Eye, EyeOff } from 'lucide-react';
import { audio } from '../utils/audio';

export default function Auth() {
  const { loginUser, registerUser } = useGameState();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const canvasRef = useRef(null);

  // Magical fullscreen particle backdrop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.5 + 1.2,
        speedY: -(Math.random() * 1.2 + 0.4),
        speedX: Math.random() * 0.6 - 0.3,
        color: Math.random() > 0.5 ? 'rgba(192, 132, 252, ' : 'rgba(251, 191, 36, ',
        alpha: Math.random() * 0.5 + 0.3,
        decay: Math.random() * 0.003 + 0.0015
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Deep celestial radial background
      const radial = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 50,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.8
      );
      radial.addColorStop(0, '#0f0c24');
      radial.addColorStop(0.5, '#05030f');
      radial.addColorStop(1, '#020106');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Render drifting sparkles
      particles.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.alpha -= p.decay;

        if (p.y < 0 || p.alpha <= 0) {
          p.y = canvas.height + Math.random() * 40;
          p.x = Math.random() * canvas.width;
          p.alpha = Math.random() * 0.5 + 0.4;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#a855f7';
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      frameId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frameId);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!displayName.trim()) throw new Error('Please enter a Scholar Name!');
        await registerUser(email, password, displayName);
      } else {
        await loginUser(email, password);
      }
      audio.playSFX('heal');
    } catch (err) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  // Pre-seed credentials helper
  const handleUseAdminCreds = () => {
    setEmail('admin@academy.com');
    setPassword('admin123');
    setError('');
    notifyAdminSelected();
  };

  const notifyAdminSelected = () => {
    audio.playSFX('heal');
  };

  return (
    <div className="fixed inset-0 z-[99999] w-screen h-screen overflow-hidden flex items-center justify-center p-4">
      {/* Premium Magical Academy Cosmic Gate Background Picture */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center scale-105 filter blur-xs brightness-[0.3]"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200')` }}
      />

      {/* Dynamic backdrop canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-85" />

      {/* Main glassmorphic login panel */}
      <div className="w-full max-w-lg glass-panel rounded-[32px] p-8 md:p-10 relative border border-amber-400/25 shadow-glow-gold overflow-hidden animate-float z-10">
        
        {/* Soft glowing ambient circles inside card */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Head branding */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 bg-amber-500/10 rounded-2xl border border-amber-400/30 text-amber-400 mb-4 shadow-glow-gold animate-pulse">
            {isRegister ? <Sparkles className="w-8 h-8" /> : <Gamepad2 className="w-8 h-8" />}
          </div>
          <h2 className="text-3xl font-black tracking-widest text-amber-300 uppercase glow-gold-text font-serif leading-none">
            {isRegister ? 'Ascend Apprentice' : 'Academy Entrance'}
          </h2>
          <p className="text-xs text-slate-400 text-center mt-2 max-w-xs font-sans tracking-wide">
            {isRegister ? 'Enroll your scholar profile and start tracking homework!' : 'Enter your credential codes to teleport into the central lobby!'}
          </p>
        </div>

        {/* Dedicated Admin Account banner */}
        {!isRegister && (
          <div 
            onClick={handleUseAdminCreds}
            className="mb-6 p-3 rounded-2xl bg-amber-500/10 border border-amber-400/20 hover:border-amber-400/50 hover:bg-amber-500/15 text-center cursor-pointer transition-all duration-300 group flex flex-col items-center justify-center"
          >
            <div className="flex items-center gap-1.5 text-xs text-amber-300 font-bold uppercase tracking-wider">
              <Shield className="w-4 h-4 text-amber-400 animate-bounce" />
              <span>Grader & Admin Login Toggle</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 select-none font-medium">
              Click to autofill: <span className="text-amber-400/90 font-bold">admin@academy.com</span> / <span className="text-amber-400/90 font-bold">admin123</span>
            </p>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-950/60 border border-red-500/30 text-xs text-red-400 text-center flex items-center justify-center gap-2 font-semibold">
            <Shield className="w-4.5 h-4.5 text-red-500 animate-pulse" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-[10px] font-black text-amber-350 uppercase tracking-widest mb-1.5">Scholar Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Hermione, Luna, Harry..."
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-450 focus:ring-1 focus:ring-amber-450/30 transition-all shadow-inner"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-amber-355 uppercase tracking-widest mb-1.5">Academy Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
              <input
                type="email"
                required
                placeholder="student@academy.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-450 focus:ring-1 focus:ring-amber-450/30 transition-all shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-amber-355 uppercase tracking-widest mb-1.5">Keyphrase Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl py-3 pl-11 pr-12 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-450 focus:ring-1 focus:ring-amber-450/30 transition-all shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-550 hover:to-amber-450 text-slate-950 font-black uppercase tracking-widest rounded-xl py-3.5 shadow-glow-gold transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 mt-8 cursor-pointer text-xs"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>{isRegister ? 'Enroll in Academy' : 'Access Central Lobby'}</span>
            )}
          </button>
        </form>

        {/* Bottom toggle footer */}
        <div className="mt-8 flex justify-between items-center text-xs border-t border-slate-800/80 pt-6">
          <span className="text-slate-400">
            {isRegister ? 'Already registered?' : 'First time at the academy?'}
          </span>
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-amber-400 hover:text-amber-350 font-bold underline cursor-pointer"
          >
            {isRegister ? 'Log In here' : 'Register Profile'}
          </button>
        </div>

      </div>
    </div>
  );
}
