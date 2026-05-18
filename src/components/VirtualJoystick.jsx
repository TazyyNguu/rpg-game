import React, { useState, useEffect, useRef } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Sword, ArrowUp, Heart } from 'lucide-react';

export default function VirtualJoystick() {
  const { triggerSkill, usePotion } = useGameState();
  const [isMobile, setIsMobile] = useState(false);
  const [touching, setTouching] = useState(false);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  
  const baseRef = useRef(null);

  // Initialize global input object for high performance 3D loop reads
  useEffect(() => {
    window.joystickInput = { x: 0, y: 0, jump: false, attack: false };

    // Simple mobile viewport checker
    const checkViewport = () => {
      setIsMobile(window.innerWidth <= 1024 || 'ontouchstart' in window);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);

    return () => {
      window.removeEventListener('resize', checkViewport);
      delete window.joystickInput;
    };
  }, []);

  if (!isMobile) return null;

  const handleTouchStart = (e) => {
    setTouching(true);
    handleTouchMove(e);
  };

  const handleTouchMove = (e) => {
    if (!baseRef.current) return;
    const base = baseRef.current.getBoundingClientRect();
    const centerX = base.left + base.width / 2;
    const centerY = base.top + base.height / 2;
    
    // Find the touch corresponding to the joystick area
    const touch = Array.from(e.touches).find(t => {
      const dx = t.clientX - centerX;
      const dy = t.clientY - centerY;
      return Math.sqrt(dx*dx + dy*dy) < 120; // Radius tolerance
    }) || e.touches[0];

    if (!touch) return;

    const dx = touch.clientX - centerX;
    const dy = touch.clientY - centerY;
    const distance = Math.min(Math.sqrt(dx*dx + dy*dy), 45); // Max drag radius is 45px

    const angle = Math.atan2(dy, dx);
    const knobX = Math.cos(angle) * distance;
    const knobY = Math.sin(angle) * distance;

    setKnobPos({ x: knobX, y: knobY });

    // Normalize inputs to [-1.0, 1.0] for the character controller physics
    if (window.joystickInput) {
      window.joystickInput.x = knobX / 45;
      window.joystickInput.y = -knobY / 45; // Invert Y for 3D axis alignment
    }
  };

  const handleTouchEnd = () => {
    setTouching(false);
    setKnobPos({ x: 0, y: 0 });
    if (window.joystickInput) {
      window.joystickInput.x = 0;
      window.joystickInput.y = 0;
    }
  };

  const triggerJump = () => {
    if (window.joystickInput) {
      window.joystickInput.jump = true;
      // Reset after one frame cycle
      setTimeout(() => {
        if (window.joystickInput) window.joystickInput.jump = false;
      }, 100);
    }
  };

  return (
    <div className="absolute inset-0 z-40 pointer-events-none select-none touch-none flex justify-between items-end p-8 md:p-12">
      
      {/* LEFT SIDE: D-Pad Joystick Thumb */}
      <div 
        ref={baseRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-24 h-24 rounded-full bg-slate-950/40 border border-slate-700/40 backdrop-blur-sm pointer-events-auto flex items-center justify-center relative touch-none shadow-glass"
      >
        {/* Floating Knob handle */}
        <div 
          className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 shadow-glow-gold pointer-events-none transition-transform duration-75 flex items-center justify-center font-bold text-slate-950"
          style={{ transform: `translate(${knobPos.x}px, ${knobPos.y}px)` }}
        >
          👑
        </div>
      </div>

      {/* RIGHT SIDE: Action Buttons */}
      <div className="flex gap-4 items-end pointer-events-auto">
        
        {/* Potion P healing trigger */}
        <button
          onTouchStart={() => usePotion()}
          className="w-12 h-12 rounded-full bg-slate-950/45 border border-slate-700/30 text-emerald-400 backdrop-blur-sm flex items-center justify-center active:scale-90 select-none shadow-glass text-lg"
        >
          🧪
        </button>

        {/* Jump trigger */}
        <button
          onTouchStart={triggerJump}
          className="w-14 h-14 rounded-full bg-slate-950/45 border border-slate-700/30 text-amber-300 backdrop-blur-sm flex items-center justify-center active:scale-90 select-none shadow-glass"
        >
          <ArrowUp className="w-6 h-6 stroke-[3]" />
        </button>

        {/* Sword Attack trigger */}
        <button
          onTouchStart={() => triggerSkill('attack')}
          className="w-16 h-16 rounded-full bg-gradient-to-r from-amber-600 to-amber-500 shadow-glow-gold border border-amber-400/30 text-slate-950 flex items-center justify-center active:scale-90 select-none cursor-pointer"
        >
          <Sword className="w-7 h-7 stroke-[2.5]" />
        </button>

      </div>

    </div>
  );
}
