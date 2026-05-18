import React, { useState, useRef } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  User, Shield, Coins, Sparkles, BookOpen, ShoppingBag, 
  Sliders, LogOut, MessageSquare, Plus, Sword, Flame, 
  Zap, Heart, Trophy, Crown, Play, Eye
} from 'lucide-react';
import { audio } from '../utils/audio';

// Helper component to rotate character model in real time
function SpinningGroup({ children }) {
  const ref = useRef();
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.4;
    }
  });
  return <group ref={ref}>{children}</group>;
}

// Inline Chibi 3D Model renderer for real-time Lobby preview
function ChibiModelPreview() {
  const { 
    activeDress, activeHair, activeWings, activeAccessory, activeGlasses
  } = useGameState();

  // Mapped aesthetic hex colors
  const dressHex = activeDress === 'uniform_classic' ? '#3b82f6' : activeDress === 'dress_royal' ? '#10b981' : activeDress === 'outfit_track' ? '#ec4899' : '#8b5cf6';
  const hairHex = activeHair === 'hair_ponytail' ? '#1e1b4b' : activeHair === 'hair_bob' ? '#f59e0b' : activeHair === 'hair_twintails' ? '#a855f7' : '#ec4899';
  const wingsHex = activeWings === 'backpack_school' ? '#dc2626' : activeWings === 'backpack_cat' ? '#d97706' : activeWings === 'wings_fairy' ? '#67e8f9' : '#020617';
  const glassesHex = activeGlasses === 'round_black' ? '#1e293b' : activeGlasses === 'glasses_gold' ? '#f59e0b' : activeGlasses === 'glasses_pink' ? '#ec4899' : null;
  const accessoryHex = activeAccessory === 'barrettes_cute' ? '#3b82f6' : activeAccessory === 'tiara' ? '#f59e0b' : activeAccessory === 'flower_hair' ? '#10b981' : '#f43f5e';

  // Equipped Weapon mapping
  // Read from inventory
  const { inventory } = useGameState();
  const equippedWeapon = inventory.find(i => i.item_type === 'weapon' && i.is_equipped);
  const weaponType = equippedWeapon ? equippedWeapon.item_id : 'wooden_ruler';

  return (
    <group position={[0, -0.9, 0]}>
      {/* 1. Lace-Up Sneakers */}
      <group position={[-0.24, 0.08, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.16, 0.16, 0.28]} />
          <meshStandardMaterial color="#ef4444" roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[0.18, 0.04, 0.3]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
      <group position={[0.24, 0.08, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.16, 0.16, 0.28]} />
          <meshStandardMaterial color="#ef4444" roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[0.18, 0.04, 0.3]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* 2. White Crew Socks */}
      <mesh position={[-0.24, 0.24, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.22, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </mesh>
      <mesh position={[0.24, 0.24, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.22, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </mesh>

      {/* 3. Detailed Legs */}
      <mesh position={[-0.24, 0.44, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.22, 12]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.6} />
      </mesh>
      <mesh position={[0.24, 0.44, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.22, 12]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.6} />
      </mesh>

      {/* 4. 3D Pleated Skirt (Made of 12 distinct vertical panels for high realism folds) */}
      <group position={[0, 0.65, 0]}>
        {[...Array(12)].map((_, idx) => {
          const angle = (idx * Math.PI * 2) / 12;
          return (
            <mesh 
              key={idx}
              position={[Math.sin(angle) * 0.28, 0, Math.cos(angle) * 0.28]}
              rotation={[0.1, -angle, 0.25]}
            >
              <boxGeometry args={[0.14, 0.26, 0.04]} />
              <meshStandardMaterial color="#8b5cf6" roughness={0.7} />
            </mesh>
          );
        })}
      </group>

      {/* 5. Double Layer Uniform Torso (Collared Shirt + Blazer Vest) */}
      <group position={[0, 1.02, 0]}>
        {/* Under shirt */}
        <mesh>
          <cylinderGeometry args={[0.28, 0.28, 0.42, 16]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Blazer Vest on top */}
        <mesh position={[0, 0.02, 0]} scale={[1.05, 1.02, 1.05]}>
          <cylinderGeometry args={[0.28, 0.28, 0.36, 16]} />
          <meshStandardMaterial color={dressHex} roughness={0.5} />
        </mesh>
        {/* Cute red ribbon bowtie tie */}
        <mesh position={[0, 0.16, 0.28]} rotation={[0.4, 0, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[-0.08, 0.14, 0.26]} rotation={[0, 0, -0.4]}>
          <boxGeometry args={[0.14, 0.06, 0.02]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0.08, 0.14, 0.26]} rotation={[0, 0, 0.4]}>
          <boxGeometry args={[0.14, 0.06, 0.02]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </group>

      {/* 6. Arms and Hands */}
      <mesh position={[-0.4, 1.06, 0]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.07, 0.07, 0.32, 8]} />
        <meshStandardMaterial color={dressHex} />
      </mesh>
      <mesh position={[-0.48, 0.88, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#fed7aa" />
      </mesh>

      <mesh position={[0.4, 1.06, 0]} rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.07, 0.07, 0.32, 8]} />
        <meshStandardMaterial color={dressHex} />
      </mesh>
      <mesh position={[0.48, 0.88, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#fed7aa" />
      </mesh>

      {/* 7. Peach Head Face details */}
      <group position={[0, 1.44, 0.02]}>
        <mesh>
          <sphereGeometry args={[0.34, 16, 16]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.6} />
        </mesh>
        
        {/* Animated glowing anime eyes */}
        <group position={[-0.14, 0.04, 0.28]}>
          <mesh>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshBasicMaterial color="#1e1b4b" />
          </mesh>
          <mesh position={[0.02, 0.02, 0.04]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
        <group position={[0.14, 0.04, 0.28]}>
          <mesh>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshBasicMaterial color="#1e1b4b" />
          </mesh>
          <mesh position={[0.02, 0.02, 0.04]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* Eyeglasses Frame */}
        {glassesHex && (
          <group position={[0, 0.02, 0.3]}>
            <mesh position={[-0.15, 0, 0.02]}>
              <torusGeometry args={[0.1, 0.016, 6, 16]} />
              <meshStandardMaterial color={glassesHex} />
            </mesh>
            <mesh position={[0.15, 0, 0.02]}>
              <torusGeometry args={[0.1, 0.016, 6, 16]} />
              <meshStandardMaterial color={glassesHex} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <boxGeometry args={[0.1, 0.02, 0.02]} />
              <meshStandardMaterial color={glassesHex} />
            </mesh>
          </group>
        )}
      </group>

      {/* 8. Hair & Bow Clip */}
      <group position={[0, 1.5, -0.02]}>
        {/* Hair Cap */}
        <mesh>
          <boxGeometry args={[0.74, 0.32, 0.7]} />
          <meshStandardMaterial color={hairHex} roughness={0.6} />
        </mesh>
        
        {/* Ponytail style */}
        {activeHair === 'hair_ponytail' && (
          <group>
            {/* Bobbing tail */}
            <mesh position={[0.26, 0.1, -0.32]} rotation={[0.2, 0.3, -0.2]}>
              <boxGeometry args={[0.16, 0.44, 0.16]} />
              <meshStandardMaterial color={hairHex} />
            </mesh>
            {/* Red bow */}
            <mesh position={[0.22, 0.22, -0.28]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#ef4444" />
            </mesh>
          </group>
        )}

        {/* Hair side clips barrettes */}
        {activeAccessory === 'barrettes_cute' && (
          <group position={[-0.28, 0.12, 0.2]} rotation={[0.2, 0, -0.4]}>
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[0.08, 0.02, 0.02]} />
              <meshBasicMaterial color="#ec4899" />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.08, 0.02, 0.02]} />
              <meshBasicMaterial color="#eab308" />
            </mesh>
          </group>
        )}
      </group>

      {/* 9. Backpack Wing Pouch */}
      {activeWings !== 'none' && (
        <group position={[0, 1.0, -0.28]}>
          <mesh>
            <boxGeometry args={[0.34, 0.4, 0.16]} />
            <meshStandardMaterial color={wingsHex} />
          </mesh>
          <mesh position={[-0.12, 0, 0.09]}>
            <boxGeometry args={[0.04, 0.34, 0.04]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0.12, 0, 0.09]}>
            <boxGeometry args={[0.04, 0.34, 0.04]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        </group>
      )}

      {/* 10. Selected Magic Wands attachment */}
      <group position={[0.48, 0.88, 0.1]} rotation={[Math.PI / 4, 0, 0]}>
        {weaponType === 'wooden_ruler' && (
          <mesh>
            <boxGeometry args={[0.04, 0.6, 0.04]} />
            <meshStandardMaterial color="#d97706" roughness={0.8} />
          </mesh>
        )}
        {weaponType === 'saber_steel' && (
          <mesh>
            <boxGeometry args={[0.03, 0.75, 0.02]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
          </mesh>
        )}
        {weaponType === 'wand_cosmic' && (
          <group>
            <mesh>
              <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
              <meshStandardMaterial color="#0284c7" />
            </mesh>
            <mesh position={[0, 0.32, 0]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.1, 0.1, 0.04]} />
              <meshStandardMaterial color="#eab308" emissive="#fbbf24" emissiveIntensity={0.8} />
            </mesh>
          </group>
        )}
        {weaponType === 'weapon_golden' && (
          <mesh>
            <boxGeometry args={[0.04, 0.8, 0.03]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.1} emissive="#f59e0b" emissiveIntensity={0.3} />
          </mesh>
        )}
      </group>
    </group>
  );
}

export default function Lobby({ 
  onEnterPatrol, 
  onOpenInventory, 
  onOpenCustomizer, 
  onOpenShop, 
  onOpenQuests, 
  onOpenChat 
}) {
  const {
    username, level, coins, xp, xpNeeded,
    totalStrength, totalAgility, totalIntelligence, totalVitality,
    statPoints, allocateStatPoint,
    isAdmin, godMode,
    adminGrantCoins, adminSetLevel, adminGodModeToggle, adminSummonItem, adminClearGhosts, adminRespawnGhosts,
    logoutUser,
    activeBuffs, alchemyBrew, inventory // Pull in Alchemy structures
  } = useGameState();

  const [activeAdminTab, setActiveAdminTab] = useState('resources'); // resources, ghosts
  const [isCauldronOpen, setIsCauldronOpen] = useState(false); // Cauldron dialog state

  const crystalItem = inventory.find(i => i.item_id === 'spell_crystal');
  const crystalCount = crystalItem ? crystalItem.quantity : 0;

  const handleLogout = () => {
    audio.playSFX('death');
    logoutUser();
  };

  return (
    <div className="w-full h-full min-h-screen bg-[#05030f] text-slate-200 overflow-y-auto px-4 md:px-8 py-8 flex flex-col relative z-10">
      
      {/* Premium Unsplash Magical Academy Library Background Picture */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center select-none pointer-events-none scale-105 filter blur-xs brightness-[0.24]"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1200')` }}
      />
      
      {/* Decorative magical starry background ambient layers */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-900/10 rounded-full blur-[140px]" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-amber-500/10 rounded-full blur-[140px]" />
      </div>

      {/* Main Header Toolbar */}
      <header className="w-full max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-800/80 pb-6 mb-8 z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-400/30 text-amber-400 shadow-glow-gold">
            <Crown className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h1 className="text-3xl font-black font-serif tracking-widest text-amber-300 uppercase glow-gold-text leading-none">
              Academy Safe Lobby
            </h1>
            <p className="text-xs text-slate-450 mt-1 uppercase tracking-wider font-semibold font-sans">
              Apprentices Sanctuary & Student Lounge
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="px-4 py-2 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold text-amber-300">{coins} 💰</span>
          </div>

          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-red-950/60 hover:bg-red-900/60 rounded-xl border border-red-500/20 hover:border-red-500/50 text-xs font-bold uppercase tracking-widest text-red-400 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content Grid Dashboard */}
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 flex-grow">
        
        {/* LEFT COLUMN: Spinning 3D Character mesh window (Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass-panel border border-amber-400/20 rounded-[32px] overflow-hidden p-4 h-[350px] relative shadow-glow-indigo flex flex-col group">
            {/* Background sparkles overlay */}
            <div className="absolute top-2 right-2 text-xs text-amber-400/40 uppercase tracking-widest font-black pointer-events-none">
              3D Live Preview
            </div>
            
            {/* Main R3F Canvas Layer */}
            <div className="w-full flex-grow relative cursor-grab active:cursor-grabbing">
              <Canvas camera={{ position: [0, 0.8, 2.5], fov: 45 }}>
                <ambientLight intensity={1.1} />
                <directionalLight position={[1, 3, 2]} intensity={1.5} />
                <SpinningGroup>
                  <ChibiModelPreview />
                </SpinningGroup>
              </Canvas>
            </div>

            <div className="text-center p-2 border-t border-slate-800/80 mt-2 bg-slate-950/60 rounded-xl">
              <h3 className="text-sm font-black text-amber-300 uppercase tracking-widest">{username}</h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-0.5">Apprentice Level {level}</p>
              {activeBuffs.length > 0 && (
                <div className="flex gap-1.5 justify-center mt-2 flex-wrap max-w-full">
                  {activeBuffs.map(b => (
                    <span 
                      key={b.id} 
                      className="px-2 py-0.5 bg-purple-950/95 border border-purple-500/35 rounded text-[8px] font-black text-purple-300 uppercase tracking-wider animate-pulse flex items-center gap-1"
                    >
                      <span>{b.id === 'elixir_giant' ? '💪' : b.id === 'elixir_swift' ? '🏃' : '🧠'}</span>
                      <span>{b.duration}s</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Student Progress card */}
          <div className="glass-panel border border-slate-800 rounded-3xl p-5 bg-slate-900/30">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-black uppercase text-slate-450 tracking-wider">Scholar XP Progress</span>
              <span className="text-xs font-bold text-amber-400">{xp} / {xpNeeded} XP</span>
            </div>
            {/* Progress bar */}
            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-[2px]">
              <div 
                className="h-full bg-gradient-to-r from-purple-600 to-amber-400 rounded-full transition-all duration-500 shadow-glow-gold"
                style={{ width: `${Math.min((xp / xpNeeded) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Character POTENTIALS/STATS and menu links (Span 8) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* RPG STATS / POTENTIAL POINT ALLOCATOR PANEL */}
          <div className="glass-panel border border-purple-500/20 rounded-[32px] p-6 md:p-8 relative overflow-hidden bg-gradient-to-br from-slate-900/60 to-purple-950/10 shadow-glow-indigo">
            <div className="absolute -right-16 -top-16 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
              <div>
                <h2 className="text-xl font-serif font-black uppercase tracking-widest text-amber-300">
                  Student Record Potentials
                </h2>
                <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wide">
                  Distribute status points to alter active spells and speeds
                </p>
              </div>

              {statPoints > 0 && (
                <div className="px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/35 text-xs text-purple-300 font-black uppercase tracking-widest animate-pulse">
                  ✨ {statPoints} Points Left
                </div>
              )}
            </div>

            {/* Stat Allocation Rows */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Strength ROW */}
              <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800 hover:border-slate-700/80 transition-all flex justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-950/50 rounded-xl text-red-400 border border-red-500/10">
                    <Sword className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block uppercase font-bold tracking-wider">Strength (STR)</span>
                    <span className="text-base font-black text-red-300">{totalStrength} <span className="text-xs text-slate-400 font-normal">💪</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block text-right max-w-[80px]">
                    +1.5x ruler dmg
                  </span>
                  {statPoints > 0 && (
                    <button
                      onClick={() => allocateStatPoint('strength')}
                      className="p-1.5 bg-red-500/20 hover:bg-red-500/40 border border-red-500/30 hover:border-red-500 rounded-lg text-red-300 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Agility ROW */}
              <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800 hover:border-slate-700/80 transition-all flex justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-950/50 rounded-xl text-emerald-400 border border-emerald-500/10">
                    <Zap className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block uppercase font-bold tracking-wider">Agility (AGI)</span>
                    <span className="text-base font-black text-emerald-300">{totalAgility} <span className="text-xs text-slate-400 font-normal">🏃</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block text-right max-w-[80px]">
                    +speed & dodge
                  </span>
                  {statPoints > 0 && (
                    <button
                      onClick={() => allocateStatPoint('agility')}
                      className="p-1.5 bg-emerald-500/20 hover:bg-emerald-500/40 border border-emerald-500/30 hover:border-emerald-500 rounded-lg text-emerald-300 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Intelligence ROW */}
              <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800 hover:border-slate-700/80 transition-all flex justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-950/50 rounded-xl text-blue-400 border border-blue-500/10">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block uppercase font-bold tracking-wider">Intelligence (INT)</span>
                    <span className="text-base font-black text-blue-300">{totalIntelligence} <span className="text-xs text-slate-400 font-normal">🧠</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block text-right max-w-[80px]">
                    +0.8x spell power
                  </span>
                  {statPoints > 0 && (
                    <button
                      onClick={() => allocateStatPoint('intelligence')}
                      className="p-1.5 bg-blue-500/20 hover:bg-blue-500/40 border border-blue-500/30 hover:border-blue-500 rounded-lg text-blue-300 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Vitality ROW */}
              <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800 hover:border-slate-700/80 transition-all flex justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-950/50 rounded-xl text-purple-400 border border-purple-500/10">
                    <Heart className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block uppercase font-bold tracking-wider">Vitality (VIT)</span>
                    <span className="text-base font-black text-purple-300">{totalVitality} <span className="text-xs text-slate-400 font-normal">❤️</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block text-right max-w-[80px]">
                    +5 max HP limit
                  </span>
                  {statPoints > 0 && (
                    <button
                      onClick={() => allocateStatPoint('vitality')}
                      className="p-1.5 bg-purple-500/20 hover:bg-purple-500/40 border border-purple-500/30 hover:border-purple-500 rounded-lg text-purple-300 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

            </div>

            {statPoints === 0 && (
              <p className="text-[10px] text-slate-500 text-center mt-5 uppercase tracking-wider font-semibold font-sans">
                💡 Level Up using patrols to gain potential points!
              </p>
            )}
          </div>

          {/* ACTIVE ACTION NAVIGATION BUTTONS */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            
            {/* VENTURE TO CORRIDORS - ADVENTURE PORTAL */}
            <button
              onClick={() => {
                audio.playSFX('heal');
                onEnterPatrol();
              }}
              className="col-span-2 sm:col-span-3 py-6 px-8 rounded-3xl bg-gradient-to-r from-amber-600 to-amber-400 hover:from-amber-500 hover:to-amber-300 text-slate-950 font-serif font-black tracking-widest uppercase text-base shadow-glow-gold flex items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <Play className="w-6 h-6 fill-slate-950" />
              <span>Venture Campus Corridors</span>
            </button>

            {/* Satchel Bag item links */}
            <button
              onClick={() => {
                audio.playSFX('heal');
                onOpenInventory();
              }}
              className="py-4 px-4 bg-slate-900/60 hover:bg-slate-900 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group shadow"
            >
              <ShoppingBag className="w-6 h-6 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-350">My Satchel</span>
            </button>

            {/* Customizer skins */}
            <button
              onClick={() => {
                audio.playSFX('heal');
                onOpenCustomizer();
              }}
              className="py-4 px-4 bg-slate-900/60 hover:bg-slate-900 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group shadow"
            >
              <Sliders className="w-6 h-6 text-purple-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-350">Wardrobe</span>
            </button>

            {/* Store shop */}
            <button
              onClick={() => {
                audio.playSFX('heal');
                onOpenShop();
              }}
              className="py-4 px-4 bg-slate-900/60 hover:bg-slate-900 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group shadow"
            >
              <ShoppingBag className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-350">Cafeteria Store</span>
            </button>

            {/* Quest scroll log */}
            <button
              onClick={() => {
                audio.playSFX('heal');
                onOpenQuests();
              }}
              className="py-4 px-4 bg-slate-900/60 hover:bg-slate-900 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group shadow"
            >
              <Trophy className="w-6 h-6 text-red-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-350">Quest Scrolls</span>
            </button>

            {/* Principal Merlin's Alchemy Cauldron */}
            <button
              onClick={() => {
                audio.playSFX('heal');
                setIsCauldronOpen(true);
              }}
              className="py-4 px-4 bg-slate-900/60 hover:bg-slate-900 rounded-2xl border border-amber-500/20 hover:border-amber-500/50 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group shadow"
            >
              <Sparkles className="w-6 h-6 text-amber-400 group-hover:scale-110 transition-transform animate-pulse" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-350 text-amber-300">Merlin Cauldron</span>
            </button>

            {/* Chatbox link */}
            <button
              onClick={() => {
                audio.playSFX('heal');
                onOpenChat();
              }}
              className="py-4 px-4 bg-slate-900/60 hover:bg-slate-900 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group shadow col-span-2 sm:col-span-1"
            >
              <MessageSquare className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-350">Hallway Chat</span>
            </button>

          </div>

          {/* DEDICATED ADMINISTRATOR CHEATS MODAL PANEL */}
          {isAdmin && (
            <div className="glass-panel border border-red-500/35 rounded-[32px] p-6 relative overflow-hidden bg-gradient-to-br from-red-950/20 to-[#120305] shadow-glow-indigo mt-4">
              <div className="absolute -left-12 -bottom-12 w-28 h-28 bg-red-600/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-red-900/20 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  <Crown className="w-6 h-6 text-red-400 animate-bounce" />
                  <div>
                    <h2 className="text-lg font-serif font-black uppercase tracking-widest text-red-300">
                      Principal Office Console
                    </h2>
                    <p className="text-[10px] text-red-450 uppercase tracking-wide font-medium">
                      Administrative telemetries & master cheat codes
                    </p>
                  </div>
                </div>

                {/* Sub headers tabs */}
                <div className="flex gap-2 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
                  <button 
                    onClick={() => setActiveAdminTab('resources')}
                    className={`px-3 py-1 text-[10px] uppercase font-black rounded-lg transition-all cursor-pointer ${activeAdminTab === 'resources' ? 'bg-red-500/20 border border-red-500/30 text-red-200' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Resources
                  </button>
                  <button 
                    onClick={() => setActiveAdminTab('ghosts')}
                    className={`px-3 py-1 text-[10px] uppercase font-black rounded-lg transition-all cursor-pointer ${activeAdminTab === 'ghosts' ? 'bg-red-500/20 border border-red-500/30 text-red-200' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Missions
                  </button>
                </div>
              </div>

              {/* Resources tab handles */}
              {activeAdminTab === 'resources' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button
                    onClick={() => adminGrantCoins(1000)}
                    className="py-2.5 px-3 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-550/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                  >
                    🪙 +1,000 Coins
                  </button>
                  <button
                    onClick={() => adminGrantCoins(10000)}
                    className="py-2.5 px-3 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-550/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                  >
                    💰 +10,000 Coins
                  </button>
                  <button
                    onClick={() => adminSetLevel(99)}
                    className="py-2.5 px-3 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-550/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                  >
                    🎓 Level Max (99)
                  </button>
                  <button
                    onClick={adminGodModeToggle}
                    className={`py-2.5 px-3 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer text-center ${godMode ? 'bg-amber-500/10 border-amber-400 hover:bg-amber-500/20 text-amber-300 animate-pulse' : 'bg-slate-950/50 border-red-550/20 hover:border-red-500 text-red-400'}`}
                  >
                    🛡️ {godMode ? 'God Mode: ON' : 'God Mode: OFF'}
                  </button>
                  <button
                    onClick={() => adminSummonItem('potion_heal', 'Strawberry Milk 🍓', 'potion')}
                    className="py-2.5 px-3 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-550/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                  >
                    🥤 +5 Strawberry Milks
                  </button>
                  <button
                    onClick={() => adminSummonItem('potion_mana', 'Matcha Milk Tea 🍵', 'potion')}
                    className="py-2.5 px-3 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-550/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                  >
                    🍵 +5 Matcha Teas
                  </button>
                  <button
                    onClick={() => adminSummonItem('weapon_golden', 'Golden Ruler Sword ⚔️', 'weapon')}
                    className="py-2.5 px-3 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-550/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                  >
                    ⚔️ Summon Golden Ruler
                  </button>
                  <button
                    onClick={() => adminSummonItem('wand_cosmic', 'Cosmic Star Wand ⭐', 'weapon')}
                    className="py-2.5 px-3 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-550/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                  >
                    ⭐ Summon Cosmic Wand
                  </button>
                </div>
              )}

              {/* Ghosts/quest tab handles */}
              {activeAdminTab === 'ghosts' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={adminClearGhosts}
                    className="py-3 px-4 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-555/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Flame className="w-4.5 h-4.5 text-red-550" />
                    <span>Purge Corridors Hallway Ghosts</span>
                  </button>
                  <button
                    onClick={adminRespawnGhosts}
                    className="py-3 px-4 bg-slate-950/50 hover:bg-slate-950 rounded-xl border border-red-555/20 hover:border-red-500/50 text-[10px] text-red-400 font-bold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4.5 h-4.5 text-red-550 animate-pulse" />
                    <span>Materialize Hallway Ghosts</span>
                  </button>
                </div>
              )}

            </div>
          )}
        </div>

      </div>

      {/* ================= ALCHEMY CAULDRON DIALOG ================= */}
      {isCauldronOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md pointer-events-auto p-4">
          <div className="w-full max-w-lg bg-slate-950/95 border border-purple-500/30 rounded-[32px] p-6 md:p-8 shadow-glow-indigo relative overflow-hidden animate-float">
            {/* Soft ambient backgrounds */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <h3 className="text-xl font-black font-serif text-amber-300 uppercase tracking-widest text-center border-b border-slate-800 pb-4 mb-6 flex items-center justify-center gap-2.5 z-10 relative">
              <Sparkles className="w-6 h-6 text-amber-400 animate-spin" />
              <span>Merlin's Cauldron Area</span>
            </h3>

            {/* Sub details: Crystals & Gold count */}
            <div className="flex justify-between items-center bg-slate-900/60 p-4 rounded-2xl border border-slate-800 mb-6 z-10 relative">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 uppercase font-bold">My Gold:</span>
                <span className="text-sm font-black text-amber-300">{coins} 💰</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 uppercase font-bold">My Crystals:</span>
                <span className="text-sm font-black text-purple-305">{crystalCount} 🔮</span>
              </div>
            </div>

            {/* Potion List */}
            <div className="flex flex-col gap-3.5 z-10 relative">
              {/* Giant Elixir */}
              <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 flex justify-between items-center gap-4 hover:border-slate-700 transition-all">
                <div className="text-left">
                  <h4 className="text-sm font-black text-red-300 flex items-center gap-1.5">
                    <span>🧪 Giant Elixir</span>
                    {activeBuffs.some(b => b.id === 'elixir_giant') && (
                      <span className="text-[8px] px-1.5 bg-red-950 text-red-400 rounded-full border border-red-900/50 animate-pulse">ACTIVE</span>
                    )}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Strength +15 & expands physical model scale size to 1.35x in 3D!</p>
                  <p className="text-[9px] text-amber-400 font-bold uppercase tracking-wide mt-1.5">Recipe: 3 Crystals 🔮 | 50 Gold 💰</p>
                </div>
                <button
                  onClick={() => alchemyBrew('elixir_giant')}
                  className="px-4 py-2 bg-gradient-to-r from-red-650 to-rose-500 hover:from-red-500 hover:to-rose-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-glow-gold hover:scale-105 active:scale-95 flex-shrink-0"
                >
                  Brew
                </button>
              </div>

              {/* Swiftness Elixir */}
              <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 flex justify-between items-center gap-4 hover:border-slate-700 transition-all">
                <div className="text-left">
                  <h4 className="text-sm font-black text-emerald-300 flex items-center gap-1.5">
                    <span>⚡ Swiftness Elixir</span>
                    {activeBuffs.some(b => b.id === 'elixir_swift') && (
                      <span className="text-[8px] px-1.5 bg-emerald-950 text-emerald-400 rounded-full border border-emerald-900/50 animate-pulse">ACTIVE</span>
                    )}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Agility +20 & speeds up athletic walking speeds in corridors!</p>
                  <p className="text-[9px] text-amber-400 font-bold uppercase tracking-wide mt-1.5">Recipe: 4 Crystals 🔮 | 60 Gold 💰</p>
                </div>
                <button
                  onClick={() => alchemyBrew('elixir_swift')}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-650 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-glow-gold hover:scale-105 active:scale-95 flex-shrink-0"
                >
                  Brew
                </button>
              </div>

              {/* Sage Elixir */}
              <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 flex justify-between items-center gap-4 hover:border-slate-700 transition-all">
                <div className="text-left">
                  <h4 className="text-sm font-black text-sky-300 flex items-center gap-1.5">
                    <span>🔮 Sage Elixir</span>
                    {activeBuffs.some(b => b.id === 'elixir_sage') && (
                      <span className="text-[8px] px-1.5 bg-sky-950 text-sky-400 rounded-full border border-sky-900/50 animate-pulse">ACTIVE</span>
                    )}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Intelligence +25 & expands spell explosion blast wave dimensions!</p>
                  <p className="text-[9px] text-amber-400 font-bold uppercase tracking-wide mt-1.5">Recipe: 5 Crystals 🔮 | 80 Gold 💰</p>
                </div>
                <button
                  onClick={() => alchemyBrew('elixir_sage')}
                  className="px-4 py-2 bg-gradient-to-r from-sky-650 to-indigo-500 hover:from-sky-500 hover:to-indigo-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-glow-gold hover:scale-105 active:scale-95 flex-shrink-0"
                >
                  Brew
                </button>
              </div>
            </div>

            {/* Active Buff Timers counting down list */}
            {activeBuffs.length > 0 && (
              <div className="mt-6 p-4 bg-slate-950/80 rounded-2xl border border-purple-550/20 z-10 relative">
                <h4 className="text-xs font-black text-purple-300 uppercase tracking-widest mb-2.5">Active Elixirs Effects</h4>
                <div className="flex flex-col gap-2">
                  {activeBuffs.map(b => (
                    <div key={b.id} className="flex justify-between items-center text-xs">
                      <span className="text-slate-350 font-semibold">{b.name} active</span>
                      <span className="text-amber-400 font-black tracking-wider">{b.duration}s remaining</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => {
                audio.playSFX('death');
                setIsCauldronOpen(false);
              }}
              className="mt-6 w-full bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold py-2.5 rounded-xl border border-slate-850 cursor-pointer text-[10px] uppercase tracking-widest z-10 relative"
            >
              Close Cauldron Area
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
