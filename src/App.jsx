import React, { useState } from 'react';
import { GameStateProvider, useGameState } from './context/GameStateContext';

// Import UI overlays
import Auth from './components/Auth';
import MainMenu from './components/MainMenu';
import Lobby from './components/Lobby';
import HUD from './components/HUD';
import InventoryModal from './components/InventoryModal';
import CustomizationModal from './components/CustomizationModal';
import QuestLogModal from './components/QuestLogModal';
import ShopModal from './components/ShopModal';
import ChatBox from './components/ChatBox';
import VirtualJoystick from './components/VirtualJoystick';

// Import 3D Game Canvas
import GameContainer from './game/GameContainer';
import { ShieldAlert, Trophy, Sparkles } from 'lucide-react';

function GameAppContent() {
  const { 
    user, loading, hp, maxHp, quests, toast, revivePlayer, username, level, coins
  } = useGameState();

  // Navigation and overlay states
  const [view, setView] = useState('menu'); // 'menu', 'lobby', 'playing'
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isCustomizationOpen, setIsCustomizationOpen] = useState(false);
  const [isQuestsOpen, setIsQuestsOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Dialogue script state
  const [activeDialog, setActiveDialog] = useState(null);
  const [dialogIndex, setDialogIndex] = useState(0);

  const handleOpenDialog = (script) => {
    setActiveDialog(script);
    setDialogIndex(0);
  };

  const handleNextDialog = () => {
    if (!activeDialog) return;
    const page = activeDialog[dialogIndex];
    
    // Execute actions tied to current option if present
    if (page.options && page.options[0]?.action) {
      page.options[0].action();
    }

    if (dialogIndex < activeDialog.length - 1) {
      setDialogIndex(prev => prev + 1);
    } else {
      setActiveDialog(null);
    }
  };

  // 1. Loading Seeding Screen
  if (loading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-[#030107] text-amber-300 font-serif font-black tracking-widest text-sm uppercase">
        <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mb-4 shadow-glow-gold"></div>
        <span>Seeding Academy Canvas...</span>
      </div>
    );
  }

  // 2. Strict Auth Locking
  if (!user) {
    return <Auth />;
  }

  // Check Game Over (Princess HP <= 0)
  const isGameOver = hp <= 0;

  // Check Victory (Dragon quest status === 'completed')
  const dragonQuest = quests.find(q => q.id === 'defeat_dragon');
  const isVictory = dragonQuest && dragonQuest.status === 'completed';

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans text-slate-200 select-none">
      
      {/* 3. CORE VIEWPORT ROUTING */}
      {view === 'menu' && (
        <MainMenu 
          onStartGame={() => setView('lobby')} 
          onShowAuth={() => {}} // Auth is handled globally now
        />
      )}

      {view === 'lobby' && (
        <Lobby 
          onEnterPatrol={() => setView('playing')}
          onOpenInventory={() => setIsInventoryOpen(true)}
          onOpenCustomizer={() => setIsCustomizationOpen(true)}
          onOpenShop={() => setIsShopOpen(true)}
          onOpenQuests={() => setIsQuestsOpen(true)}
          onOpenChat={() => setIsChatOpen(true)}
        />
      )}

      {view === 'playing' && (
        <div className="w-full h-full relative">
          {/* Main 3D WebGL Canvas Layer */}
          <GameContainer onOpenDialog={handleOpenDialog} />

          {/* Retro-Fantasy HUD overlays */}
          <HUD 
            onOpenInventory={() => setIsInventoryOpen(true)}
            onOpenCustomization={() => setIsCustomizationOpen(true)}
            onOpenQuests={() => setIsQuestsOpen(true)}
            onOpenShop={() => setIsShopOpen(true)}
            onOpenChat={() => setIsChatOpen(true)}
            onBackToMenu={() => setView('lobby')} // Teleport straight back to safe lobby!
          />

          {/* Responsive touch controllers */}
          <VirtualJoystick />
        </div>
      )}

      {/* 4. DYNAMIC SLIDING TOAST SYSTEM */}
      {toast && toast.text && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[10000] px-6 py-3 rounded-2xl bg-slate-900/90 border border-amber-400 text-amber-300 font-bold uppercase tracking-widest text-xs shadow-glow-gold flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* ================= RPG DIALOG PANELS ================= */}
      {activeDialog && activeDialog[dialogIndex] && (
        <div className="fixed inset-0 z-[999] flex items-end justify-center pb-24 px-4 bg-black/40 backdrop-blur-sm pointer-events-auto">
          <div className="w-full max-w-xl parchment-panel p-5 rounded-2xl border border-amber-850 shadow-2xl relative animate-float">
            <h4 className="text-xs font-black text-amber-950 uppercase tracking-widest font-serif mb-1 border-b border-amber-800/10 pb-1">
              {activeDialog[dialogIndex].speaker}
            </h4>
            <p className="text-xs md:text-sm text-amber-900/95 leading-relaxed font-semibold font-serif">
              {activeDialog[dialogIndex].text}
            </p>
            
            <div className="mt-4 flex justify-end gap-3">
              {activeDialog[dialogIndex].options ? (
                activeDialog[dialogIndex].options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (opt.action) opt.action();
                      setActiveDialog(null);
                    }}
                    className="px-4 py-2 bg-amber-800 hover:bg-amber-700 text-amber-50 font-bold uppercase tracking-widest text-[10px] rounded-lg shadow cursor-pointer border border-amber-950/40 font-sans"
                  >
                    {opt.text}
                  </button>
                ))
              ) : (
                <button
                  onClick={handleNextDialog}
                  className="px-4 py-2 bg-amber-800 hover:bg-amber-700 text-amber-50 font-bold uppercase tracking-widest text-[10px] rounded-lg shadow cursor-pointer border border-amber-950/40 font-sans"
                >
                  Continue ➔
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= ACTIVE OVERLAY MODALS ================= */}
      {isInventoryOpen && (
        <InventoryModal 
          onClose={() => setIsInventoryOpen(false)} 
          onOpenShop={() => setIsShopOpen(true)}
        />
      )}
      {isCustomizationOpen && (
        <CustomizationModal 
          onClose={() => setIsCustomizationOpen(false)} 
          onOpenShop={() => setIsShopOpen(true)}
        />
      )}
      {isQuestsOpen && (
        <QuestLogModal onClose={() => setIsQuestsOpen(false)} />
      )}
      {isShopOpen && (
        <ShopModal onClose={() => setIsShopOpen(false)} />
      )}
      {isChatOpen && (
        <ChatBox onClose={() => setIsChatOpen(false)} />
      )}

      {/* ================= APPRENTICE DEFEATED OVERLAY SCREEN ================= */}
      {isGameOver && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/95 px-4 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-950 border border-red-500/25 rounded-3xl p-8 text-center shadow-glow-indigo relative animate-float">
            <div className="p-4 bg-red-950/50 rounded-full border border-red-500/30 text-red-500 w-fit mx-auto mb-4 animate-pulse">
              <ShieldAlert className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-black font-serif tracking-widest text-red-500 uppercase glow-gold-text mb-2">
              Apprentice Defeated
            </h2>
            <p className="text-xs text-slate-400 mb-6 font-sans">
              You ran out of health vitality. Fret not, magic apprentice! Seek the light, revive, and rest up in the safe lobby.
            </p>
            
            <button
              onClick={() => {
                revivePlayer();
                setView('lobby'); // Teleport back to safe zone lobby upon reviving!
              }}
              className="w-full bg-gradient-to-r from-red-700 to-rose-600 hover:from-red-600 hover:to-rose-500 text-white font-bold uppercase tracking-widest py-3.5 rounded-xl shadow-glow-indigo transition-all cursor-pointer text-xs"
            >
              ❤️ Revive & Teleport to Lobby
            </button>
          </div>
        </div>
      )}

      {/* ================= EPIC VICTORY SCREEN ================= */}
      {isVictory && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/95 px-4 backdrop-blur-md">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-amber-500/15 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>

          <div className="w-full max-w-md glass-panel border border-amber-400/30 rounded-3xl p-8 text-center shadow-glow-gold relative animate-float">
            <div className="p-4 bg-amber-500/10 rounded-full border border-amber-400/30 text-amber-400 w-fit mx-auto mb-4 shadow-glow-gold">
              <Trophy className="w-12 h-12" />
            </div>
            <h2 className="text-4xl font-black font-serif tracking-widest text-amber-300 uppercase glow-gold-text mb-2 leading-none">
              Victory Attained
            </h2>
            <p className="text-xs text-slate-400 mb-6 uppercase tracking-widest font-semibold font-sans">
              The Academy Corridors are Safe!
            </p>

            {/* Victory stats summary */}
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl text-center mb-6">
              <p className="text-sm font-black text-amber-400 font-serif">{username}</p>
              <div className="flex justify-around items-center text-xs text-slate-400 mt-2 font-sans">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Level reached</span>
                  <span className="font-bold text-slate-350">{level}</span>
                </div>
                <div className="w-px h-6 bg-slate-800" />
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Gold collected</span>
                  <span className="font-bold text-amber-300">{coins} 💰</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                // Exit gates back to safe lobby so they can continue socializing
                setView('lobby');
                // Reload quests with completed status
                window.location.reload();
              }}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-black uppercase tracking-widest py-3.5 rounded-xl shadow-glow-gold transition-all cursor-pointer text-xs"
            >
              Back to safe Lobby
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <GameStateProvider>
      <GameAppContent />
    </GameStateProvider>
  );
}
