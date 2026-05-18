import React, { useEffect, useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { 
  Heart, Sparkles, Zap, Coins, ClipboardList, Shield,
  Backpack, Palette, RotateCcw, Volume2, VolumeX, Save, User, Swords
} from 'lucide-react';
import { audio } from '../utils/audio';

export default function HUD({ 
  onOpenInventory, 
  onOpenCustomization, 
  onOpenQuests, 
  onOpenShop,
  onOpenChat,
  onBackToMenu 
}) {
  const { 
    username, level, xp, xpNeeded, coins, hp, maxHp, mp, maxMp,
    quests, skillCooldowns, triggerSkill, saveGameData, saving,
    strength, agility, intelligence, vitality,
    activeBuffs
  } = useGameState();

  const [isMuted, setIsMuted] = useState(audio.muted);
  const [isStatsOpen, setIsStatsOpen] = useState(false);

  // Monitor keyboard hotkeys
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeElement = document.activeElement;
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case '1':
          triggerSkill('attack');
          break;
        case '2':
          triggerSkill('fireball');
          break;
        case '3':
          triggerSkill('heal');
          break;
        case '4':
          triggerSkill('ice');
          break;
        case '5':
          triggerSkill('shield');
          break;
        case 'i':
          onOpenInventory();
          break;
        case 'c':
          onOpenCustomization();
          break;
        case 'q':
          onOpenQuests();
          break;
        case 'b':
          onOpenShop();
          break;
        case 's':
          saveGameData();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerSkill, onOpenInventory, onOpenCustomization, onOpenQuests, onOpenShop, saveGameData]);

  const activeQuest = quests.find(q => q.status === 'active');

  const handleMuteToggle = () => {
    const muted = audio.toggleMute();
    setIsMuted(muted);
    if (!muted) audio.playBGM();
  };

  return (
    <div className="absolute inset-0 z-30 pointer-events-none select-none flex flex-col justify-between p-4 md:p-6">
      
      {/* ================= TOP PANEL ================= */}
      <div className="w-full flex justify-between items-start pointer-events-auto">
        
        {/* Left: Interactive Chibi Portrait & Vitals */}
        <div 
          onClick={() => setIsStatsOpen(!isStatsOpen)}
          title="Click to view full RPG Stats!"
          className="flex items-center gap-3 bg-slate-950/85 border border-slate-800/80 rounded-2xl p-3 shadow-glass backdrop-blur-md max-w-sm w-fit cursor-pointer hover:border-amber-400/50 hover:bg-slate-950/95 transition-all group"
        >
          {/* Glowing Scholar Avatar */}
          <div className="relative w-12 h-12 rounded-full border-2 border-amber-400 bg-slate-900 flex items-center justify-center overflow-hidden shadow-glow-gold group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-gradient-to-tr from-violet-600 to-amber-300 flex items-center justify-center font-bold text-slate-950 text-xl">
              👧
            </div>
            {/* Glasses overlay indicator */}
            <div className="absolute top-0 right-0 bg-slate-950/70 text-[9px] p-0.5 rounded-full text-amber-400 border border-amber-400/35">
              👓
            </div>
            {/* Level Badge */}
            <div className="absolute -bottom-1 -right-1 bg-amber-400 text-slate-950 text-[9px] font-black w-5 h-5 rounded-full border border-slate-950 flex items-center justify-center">
              {level}
            </div>
          </div>

          {/* Health, Mana, and XP Bars */}
          <div className="flex flex-col gap-1 w-36 md:w-48">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-amber-300 tracking-wide truncate">{username}</span>
              <span className="text-[7px] text-slate-500 font-bold uppercase tracking-widest animate-pulse group-hover:text-amber-400">INFO ➔</span>
            </div>
            
            {/* HP Bar */}
            <div className="relative w-full h-3.5 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-red-600 to-rose-400 rounded-full hud-progress"
                style={{ width: `${(hp / maxHp) * 100}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-[8px] font-black text-slate-100 tracking-wider">
                {hp} / {maxHp} HP
              </div>
            </div>

            {/* MP Bar */}
            <div className="relative w-full h-3.5 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-sky-600 to-indigo-400 rounded-full hud-progress"
                style={{ width: `${(mp / maxMp) * 100}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-[8px] font-black text-slate-100 tracking-wider">
                {mp} / {maxMp} MP
              </div>
            </div>

            {/* XP Bar */}
            <div className="w-full flex flex-col gap-0.5 mt-0.5">
              <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-400 rounded-full"
                  style={{ width: `${(xp / xpNeeded) * 100}%` }}
                />
              </div>
                <div className="flex justify-between text-[7px] text-slate-500 font-bold uppercase tracking-widest">
                  <span>XP Progress</span>
                  <span>{xp}/{xpNeeded}</span>
                </div>
              </div>

              {/* Active Elixir Buff Timers list */}
              {activeBuffs?.length > 0 && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {activeBuffs.map(b => (
                    <div 
                      key={b.id} 
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-950/85 border border-purple-500/35 text-[7px] font-black text-purple-300 uppercase tracking-wider animate-pulse"
                    >
                      <span>{b.id === 'elixir_giant' ? '💪' : b.id === 'elixir_swift' ? '🏃' : '🧠'}</span>
                      <span>{b.duration}s</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        {/* Right: Quest Tracker & Currency */}
        <div className="flex flex-col items-end gap-3">
          {/* Coins Display */}
          <div 
            onClick={onOpenShop}
            className="flex items-center gap-2 px-4 py-2 bg-slate-950/85 border border-amber-500/30 rounded-xl shadow-glow-gold backdrop-blur-md text-amber-300 font-black tracking-wide text-xs md:text-sm cursor-pointer hover:scale-105 active:scale-95 transition-all animate-float"
          >
            <Coins className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>{coins} 💰</span>
          </div>

          {/* Current Quest Tracker */}
          {activeQuest && (
            <div className="p-3 bg-slate-950/85 border border-slate-800/80 rounded-xl shadow-glass backdrop-blur-md text-right max-w-xs animate-float">
              <div className="flex items-center justify-end gap-1.5 mb-1">
                <span className="text-[9px] uppercase font-bold text-amber-400 tracking-widest glow-gold-text">Academy Assignment</span>
                <ClipboardList className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <p className="text-xs font-bold text-slate-200">{activeQuest.name}</p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{activeQuest.desc}</p>
              <div className="mt-2 flex justify-between items-center text-[10px] text-slate-500 font-bold tracking-widest bg-slate-900/60 p-1.5 rounded-lg border border-slate-800/50">
                <span>Progress:</span>
                <span className="text-amber-400">{activeQuest.progress} / {activeQuest.target}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= CHAR STATS CARD DIALOG OVERLAY ================= */}
      {isStatsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs pointer-events-auto">
          <div className="w-full max-w-xs bg-slate-950/95 border border-amber-500/30 rounded-3xl p-6 shadow-glow-gold animate-float relative">
            <h3 className="text-sm font-black font-serif text-amber-400 uppercase tracking-widest text-center border-b border-slate-800 pb-3 mb-4 flex items-center justify-center gap-2">
              <User className="w-4 h-4 text-amber-400" />
              <span>Chibi Scholar Stats</span>
            </h3>

            {/* General metrics */}
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-850 text-center mb-4">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Level {level} Scholar</p>
              <p className="text-[10px] text-slate-500 mt-0.5 uppercase tracking-widest">XP: {xp}/{xpNeeded}</p>
            </div>

            {/* Hierarchical RPG Stats */}
            <div className="flex flex-col gap-2.5">
              {/* STR */}
              <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-xl border border-slate-900">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
                    <span>⚔️ STR</span>
                    <span className="text-[8px] px-1 bg-red-950 text-red-400 border border-red-900/30 rounded">Strength</span>
                  </span>
                  <span className="text-[8px] text-slate-500 mt-0.5">Increases base sword slash damage</span>
                </div>
                <span className="text-xs font-black text-red-400">{strength}</span>
              </div>

              {/* AGI */}
              <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-xl border border-slate-900">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
                    <span>🍃 AGI</span>
                    <span className="text-[8px] px-1 bg-emerald-950 text-emerald-400 border border-emerald-900/30 rounded">Agility</span>
                  </span>
                  <span className="text-[8px] text-slate-500 mt-0.5">Increases athletic movement speed</span>
                </div>
                <span className="text-xs font-black text-emerald-400">{agility}</span>
              </div>

              {/* INT */}
              <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-xl border border-slate-900">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
                    <span>🔮 INT</span>
                    <span className="text-[8px] px-1 bg-sky-950 text-sky-400 border border-sky-900/30 rounded">Intelligence</span>
                  </span>
                  <span className="text-[8px] text-slate-500 mt-0.5">Expands magic fireball combustion blast</span>
                </div>
                <span className="text-xs font-black text-sky-400">{intelligence}</span>
              </div>

              {/* VIT */}
              <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-xl border border-slate-900">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
                    <span>💖 VIT</span>
                    <span className="text-[8px] px-1 bg-violet-950 text-violet-400 border border-violet-900/30 rounded">Vitality</span>
                  </span>
                  <span className="text-[8px] text-slate-500 mt-0.5">Boosts maximum health recovery factor</span>
                </div>
                <span className="text-xs font-black text-violet-400">{vitality}</span>
              </div>
            </div>

            <button
              onClick={() => setIsStatsOpen(false)}
              className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold py-2 rounded-xl border border-slate-850 cursor-pointer text-[10px] uppercase tracking-widest"
            >
              Close Stats Sheet
            </button>
          </div>
        </div>
      )}

      {/* ================= MIDDLE INTERACTION ================= */}
      <div className="w-full flex justify-between items-center my-auto pointer-events-none">
        {/* Transparent canvas overlay viewport */}
      </div>

      {/* ================= BOTTOM PANEL ================= */}
      <div className="w-full flex flex-col md:flex-row justify-between items-end gap-4 pointer-events-auto">
        
        {/* Left Side: Realtime Chat Overlay */}
        <div className="w-full md:max-w-xs flex gap-2">
          <button
            onClick={onOpenChat}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-950/85 border border-slate-800/80 text-sky-400 hover:text-sky-300 hover:border-sky-500/40 shadow-glass backdrop-blur-md cursor-pointer transition-all hover:scale-105 active:scale-95 text-xs font-bold w-fit"
          >
            <span>💬 Academy Class Chat</span>
          </button>
        </div>

        {/* Center: Action Skill bar */}
        <div className="flex items-center gap-2 bg-slate-950/85 border border-slate-800/80 rounded-2xl p-2.5 shadow-glass backdrop-blur-md mx-auto">
          {/* Skill 1: Wooden Ruler attack */}
          <button
            onClick={() => triggerSkill('attack')}
            disabled={skillCooldowns.attack}
            title="Attack: Magic Ruler (1)"
            className="relative w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/80 text-amber-200 hover:border-amber-400 hover:text-amber-300 transition-all hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center justify-center shadow-glass"
          >
            <span className="text-lg">📏</span>
            <span className="text-[8px] font-black text-slate-500 absolute bottom-0.5">1</span>
            {skillCooldowns.attack && (
              <div className="absolute inset-0 bg-slate-950/75 rounded-xl flex items-center justify-center text-[10px] font-bold text-amber-500 animate-pulse">CD</div>
            )}
          </button>

          {/* Skill 2: Ghost Fireball */}
          <button
            onClick={() => triggerSkill('fireball')}
            disabled={skillCooldowns.fireball}
            title="Spell: Ghost Fireball (2)"
            className="relative w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/80 text-red-400 hover:border-red-400 hover:text-red-300 transition-all hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center justify-center shadow-glass"
          >
            <span className="text-lg">🔥</span>
            <span className="text-[8px] font-black text-slate-500 absolute bottom-0.5">2</span>
            {skillCooldowns.fireball && (
              <div className="absolute inset-0 bg-slate-950/75 rounded-xl flex items-center justify-center text-[10px] font-bold text-red-500 animate-pulse">CD</div>
            )}
          </button>

          {/* Skill 3: Cafeteria Milk Heal */}
          <button
            onClick={() => triggerSkill('heal')}
            disabled={skillCooldowns.heal}
            title="Spell: Strawberry Milk Heal (3)"
            className="relative w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/80 text-rose-400 hover:border-rose-400 hover:text-rose-350 transition-all hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center justify-center shadow-glass"
          >
            <span className="text-lg">🍓</span>
            <span className="text-[8px] font-black text-slate-500 absolute bottom-0.5">3</span>
            {skillCooldowns.heal && (
              <div className="absolute inset-0 bg-slate-950/75 rounded-xl flex items-center justify-center text-[10px] font-bold text-rose-500 animate-pulse">CD</div>
            )}
          </button>

          {/* Skill 4: Ice Frost Ring */}
          <button
            onClick={() => triggerSkill('ice')}
            disabled={skillCooldowns.ice}
            title="Spell: Frost Spike Wave (4)"
            className="relative w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/80 text-sky-400 hover:border-sky-400 hover:text-sky-300 transition-all hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center justify-center shadow-glass"
          >
            <span className="text-lg">❄️</span>
            <span className="text-[8px] font-black text-slate-500 absolute bottom-0.5">4</span>
            {skillCooldowns.ice && (
              <div className="absolute inset-0 bg-slate-950/75 rounded-xl flex items-center justify-center text-[10px] font-bold text-sky-400 animate-pulse">CD</div>
            )}
          </button>

          {/* Skill 5: Prism Shield */}
          <button
            onClick={() => triggerSkill('shield')}
            disabled={skillCooldowns.shield}
            title="Spell: Hologram Shield (5)"
            className="relative w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/80 text-violet-400 hover:border-violet-400 hover:text-violet-300 transition-all hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center justify-center shadow-glass"
          >
            <span className="text-lg">🛡️</span>
            <span className="text-[8px] font-black text-slate-500 absolute bottom-0.5">5</span>
            {skillCooldowns.shield && (
              <div className="absolute inset-0 bg-slate-950/75 rounded-xl flex items-center justify-center text-[10px] font-bold text-violet-400 animate-pulse">CD</div>
            )}
          </button>
        </div>

        {/* Right Side: Interactive Menu Bars */}
        <div className="flex items-center gap-2 bg-slate-950/85 border border-slate-800/80 rounded-2xl p-2 shadow-glass backdrop-blur-md">
          {/* Inventory bag */}
          <button
            onClick={onOpenInventory}
            title="Open Schoolbag (I)"
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-400 cursor-pointer transition-all active:scale-95 border border-slate-800"
          >
            <Backpack className="w-5 h-5" />
          </button>

          {/* Dress Fitting room */}
          <button
            onClick={onOpenCustomization}
            title="Dressing Locker (C)"
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-400 cursor-pointer transition-all active:scale-95 border border-slate-800"
          >
            <Palette className="w-5 h-5" />
          </button>

          {/* Quest Log */}
          <button
            onClick={onOpenQuests}
            title="Academic Trials (Q)"
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-400 cursor-pointer transition-all active:scale-95 border border-slate-800"
          >
            <ClipboardList className="w-5 h-5" />
          </button>

          {/* Save cloud */}
          <button
            onClick={saveGameData}
            disabled={saving}
            title="Sync Progress (S)"
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-400 cursor-pointer transition-all active:scale-95 border border-slate-800 disabled:opacity-50"
          >
            <Save className={`w-5 h-5 ${saving ? 'animate-spin text-amber-500' : ''}`} />
          </button>

          {/* Sound control */}
          <button
            onClick={handleMuteToggle}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-400 cursor-pointer transition-all active:scale-95 border border-slate-800"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
          </button>

          {/* Teleport return to safe Lobby */}
          <button
            onClick={onBackToMenu}
            title="Return to Safe Lobby (🚪)"
            className="p-2.5 rounded-xl bg-red-950/60 hover:bg-red-900/60 text-red-400 hover:text-red-300 cursor-pointer transition-all active:scale-95 border border-red-500/20 hover:border-red-500/50 shadow-glow-indigo flex items-center gap-1.5"
          >
            <span className="text-xs font-black uppercase tracking-wider hidden md:inline">Lobby</span>
            <RotateCcw className="w-5 h-5 animate-pulse" />
          </button>
        </div>
      </div>
      
    </div>
  );
}
