import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Palette, Sparkles, Lock, Check } from 'lucide-react';
import * as THREE from 'three';

// Procedural 3D Chibi Preview mesh running in R3F inside the modal wardrobe
function ChibiPreview3D({ dressStyle, hairStyle, wingsStyle, accessoryStyle, glassesStyle }) {
  // Color palette functions matching the main game renderer
  const getDressColors = () => {
    if (dressStyle === 'uniform_classic') return { shirt: '#bae6fd', skirt: '#7c3aed', tie: '#dc2626' }; // Light blue shirt, Purple skirt, Red tie
    if (dressStyle === 'uniform_sport') return { shirt: '#f472b6', skirt: '#f8fafc', tie: '#ec4899' };   // Pink tracksuit, White shorts
    if (dressStyle === 'uniform_party') return { shirt: '#f43f5e', skirt: '#fda4af', tie: '#be123c' };   // Sparkling pink gown
    if (dressStyle === 'uniform_magic') return { shirt: '#4c1d95', skirt: '#31105e', tie: '#fbbf24' };   // Deep violet robes
    return { shirt: '#bae6fd', skirt: '#7c3aed', tie: '#dc2626' };
  };

  const getHairHex = () => {
    if (hairStyle === 'hair_ponytail') return '#1e293b'; // Sleek dark slate
    if (hairStyle === 'hair_bob') return '#0f172a';      // Raven black
    if (hairStyle === 'hair_twintails') return '#c2410c'; // Academy ginger/orange
    if (hairStyle === 'hair_long') return '#db2777';      // Vibrant rose locks
    return '#1e293b';
  };

  const getGlassesHex = () => {
    if (glassesStyle === 'round_black') return '#09090b';
    if (glassesStyle === 'glasses_gold') return '#fbbf24';
    if (glassesStyle === 'glasses_heart') return '#f43f5e';
    return null;
  };

  const getBackpackColors = () => {
    if (wingsStyle === 'backpack_school') return { main: '#7c2d12', trim: '#fbbf24' }; // Leather brown, gold strap
    if (wingsStyle === 'backpack_cat') return { main: '#f472b6', trim: '#ffffff' };    // Cute pink cat bag
    if (wingsStyle === 'wings_fairy') return { main: '#06b6d4', trim: '#38bdf8' };     // Ethereal magic wings
    return { main: '#7c2d12', trim: '#fbbf24' };
  };

  const colors = getDressColors();
  const hairHex = getHairHex();
  const glassesHex = getGlassesHex();
  const packColors = getBackpackColors();

  return (
    <group position={[0, -1.0, 0]}>
      {/* 1. Sneakers (Two red-and-white rounded cylinders) */}
      <mesh castShadow position={[-0.2, 0.08, 0]}>
        <boxGeometry args={[0.18, 0.16, 0.28]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} />
      </mesh>
      <mesh position={[-0.2, 0.14, 0.06]}>
        <boxGeometry args={[0.12, 0.06, 0.16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      <mesh castShadow position={[0.2, 0.08, 0]}>
        <boxGeometry args={[0.18, 0.16, 0.28]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} />
      </mesh>
      <mesh position={[0.2, 0.14, 0.06]}>
        <boxGeometry args={[0.12, 0.06, 0.16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* 2. Crew Socks (White cylinders) */}
      <mesh castShadow position={[-0.2, 0.28, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.28, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.2, 0.28, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.28, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>

      {/* 3. Pleated Purple Skirt (Sweeping cone / cylinder) */}
      <mesh castShadow position={[0, 0.62, 0]}>
        <coneGeometry args={[0.54, 0.44, 16, 1, false]} />
        <meshStandardMaterial color={colors.skirt} roughness={0.4} />
      </mesh>

      {/* 4. Torso - Short-sleeve light blue shirt (Cylinder) */}
      <mesh castShadow position={[0, 0.98, 0]}>
        <cylinderGeometry args={[0.26, 0.28, 0.42, 12]} />
        <meshStandardMaterial color={colors.shirt} roughness={0.7} />
      </mesh>
      {/* Short sleeves */}
      <mesh castShadow position={[-0.32, 1.04, 0]} rotation={[0, 0, 0.35]}>
        <cylinderGeometry args={[0.08, 0.09, 0.18, 8]} />
        <meshStandardMaterial color={colors.shirt} />
      </mesh>
      <mesh castShadow position={[0.32, 1.04, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.08, 0.09, 0.18, 8]} />
        <meshStandardMaterial color={colors.shirt} />
      </mesh>

      {/* 5. Glowing Red Ribbon Bowtie */}
      <group position={[0, 1.1, 0.18]}>
        <mesh castShadow>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color={colors.tie} roughness={0.2} emissive={colors.tie} emissiveIntensity={0.2} />
        </mesh>
        {/* Bow Wings */}
        <mesh position={[-0.08, 0, -0.02]} rotation={[0, 0.2, 0.4]}>
          <coneGeometry args={[0.06, 0.14, 4]} />
          <meshStandardMaterial color={colors.tie} />
        </mesh>
        <mesh position={[0.08, 0, -0.02]} rotation={[0, -0.2, -0.4]}>
          <coneGeometry args={[0.06, 0.14, 4]} />
          <meshStandardMaterial color={colors.tie} />
        </mesh>
      </group>

      {/* 6. Chibi Head (Big peach sphere) */}
      <mesh castShadow position={[0, 1.39, 0]}>
        <sphereGeometry args={[0.34, 24, 24]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.8} />
      </mesh>

      {/* 7. Cute Big Brown Eyes */}
      <mesh position={[-0.14, 1.42, 0.29]} rotation={[0.05, 0.2, 0]}>
        <circleGeometry args={[0.08, 16]} />
        <meshBasicMaterial color="#5c3a21" />
      </mesh>
      <mesh position={[0.14, 1.42, 0.29]} rotation={[0.05, -0.2, 0]}>
        <circleGeometry args={[0.08, 16]} />
        <meshBasicMaterial color="#5c3a21" />
      </mesh>
      {/* Eye highlights */}
      <mesh position={[-0.11, 1.45, 0.3]}>
        <circleGeometry args={[0.02, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.17, 1.45, 0.3]}>
        <circleGeometry args={[0.02, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Rosy Cheeks */}
      <mesh position={[-0.24, 1.34, 0.24]}>
        <circleGeometry args={[0.045, 8]} />
        <meshBasicMaterial color="#f472b6" transparent opacity={0.4} />
      </mesh>
      <mesh position={[0.24, 1.34, 0.24]}>
        <circleGeometry args={[0.045, 8]} />
        <meshBasicMaterial color="#f472b6" transparent opacity={0.4} />
      </mesh>

      {/* 8. Eyeglasses Frames */}
      {glassesHex && (
        <group position={[0, 1.42, 0.285]}>
          {/* Left Lens ring */}
          <mesh position={[-0.15, 0, 0.02]}>
            <torusGeometry args={[0.12, 0.018, 6, 24]} />
            <meshStandardMaterial color={glassesHex} roughness={0.2} />
          </mesh>
          {/* Right Lens ring */}
          <mesh position={[0.15, 0, 0.02]}>
            <torusGeometry args={[0.12, 0.018, 6, 24]} />
            <meshStandardMaterial color={glassesHex} roughness={0.2} />
          </mesh>
          {/* Bridge connector */}
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.12, 0.02, 0.02]} />
            <meshStandardMaterial color={glassesHex} />
          </mesh>
        </group>
      )}

      {/* 9. Hair Styling */}
      {/* Main skull cap box overlay */}
      <mesh castShadow position={[0, 1.5, -0.06]}>
        <boxGeometry args={[0.72, 0.3, 0.68]} />
        <meshStandardMaterial color={hairHex} roughness={0.6} />
      </mesh>

      {/* High Ponytail with red bow clip */}
      {hairStyle === 'hair_ponytail' && (
        <group>
          {/* Ponytail extension box angled out */}
          <mesh castShadow position={[0.28, 1.54, -0.32]} rotation={[0.2, 0.4, -0.3]}>
            <boxGeometry args={[0.18, 0.45, 0.18]} />
            <meshStandardMaterial color={hairHex} roughness={0.6} />
          </mesh>
          {/* Red Ribbon Sphere Clip */}
          <mesh position={[0.24, 1.64, -0.26]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#dc2626" emissive="#b91c1c" emissiveIntensity={0.2} />
          </mesh>
          {/* Barrettes clips on the side (like image) */}
          <group position={[-0.26, 1.54, 0.18]} rotation={[0.2, 0, -0.4]}>
            {/* Pink barrette */}
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[0.1, 0.02, 0.02]} />
              <meshBasicMaterial color="#f472b6" />
            </mesh>
            {/* Yellow barrette */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.1, 0.02, 0.02]} />
              <meshBasicMaterial color="#fbbf24" />
            </mesh>
          </group>
        </group>
      )}

      {/* Cute Bob Cut Hair */}
      {hairStyle === 'hair_bob' && (
        <group>
          {/* Side hair flaps hanging down cheek */}
          <mesh castShadow position={[-0.34, 1.34, 0.1]}>
            <boxGeometry args={[0.08, 0.35, 0.38]} />
            <meshStandardMaterial color={hairHex} />
          </mesh>
          <mesh castShadow position={[0.34, 1.34, 0.1]}>
            <boxGeometry args={[0.08, 0.35, 0.38]} />
            <meshStandardMaterial color={hairHex} />
          </mesh>
        </group>
      )}

      {/* Academy Twintails hair */}
      {hairStyle === 'hair_twintails' && (
        <group>
          {/* Left twin braid */}
          <mesh castShadow position={[-0.36, 1.38, -0.1]} rotation={[0, 0, 0.5]}>
            <cylinderGeometry args={[0.06, 0.03, 0.42, 8]} />
            <meshStandardMaterial color={hairHex} />
          </mesh>
          {/* Right twin braid */}
          <mesh castShadow position={[0.36, 1.38, -0.1]} rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.06, 0.03, 0.42, 8]} />
            <meshStandardMaterial color={hairHex} />
          </mesh>
        </group>
      )}

      {/* Long Flowing braids */}
      {hairStyle === 'hair_long' && (
        <group>
          <mesh castShadow position={[-0.24, 1.15, -0.22]}>
            <cylinderGeometry args={[0.06, 0.04, 0.62, 8]} />
            <meshStandardMaterial color={hairHex} />
          </mesh>
          <mesh castShadow position={[0.24, 1.15, -0.22]}>
            <cylinderGeometry args={[0.06, 0.04, 0.62, 8]} />
            <meshStandardMaterial color={hairHex} />
          </mesh>
        </group>
      )}

      {/* 10. Schoolbag / Backpack on Back */}
      {wingsStyle !== 'wings_fairy' && wingsStyle !== 'none' && (
        <group position={[0, 0.94, -0.28]}>
          {/* Backpack Main pouch */}
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.44, 0.18]} />
            <meshStandardMaterial color={packColors.main} roughness={0.4} />
          </mesh>
          {/* Cute cat ears decoration if Kitten Daypack */}
          {wingsStyle === 'backpack_cat' && (
            <group position={[0, 0.22, 0]}>
              <mesh position={[-0.11, 0, 0.04]} rotation={[0, 0, 0.5]}>
                <coneGeometry args={[0.06, 0.1, 4]} />
                <meshStandardMaterial color={packColors.main} />
              </mesh>
              <mesh position={[0.11, 0, 0.04]} rotation={[0, 0, -0.5]}>
                <coneGeometry args={[0.06, 0.1, 4]} />
                <meshStandardMaterial color={packColors.main} />
              </mesh>
            </group>
          )}
          {/* Straps */}
          <mesh position={[-0.14, 0, 0.1]}>
            <boxGeometry args={[0.04, 0.38, 0.06]} />
            <meshStandardMaterial color={packColors.trim} />
          </mesh>
          <mesh position={[0.14, 0, 0.1]}>
            <boxGeometry args={[0.04, 0.38, 0.06]} />
            <meshStandardMaterial color={packColors.trim} />
          </mesh>
        </group>
      )}

      {/* Magic Fairy Wings */}
      {wingsStyle === 'wings_fairy' && (
        <group position={[0, 1.05, -0.2]}>
          <mesh position={[-0.32, 0, 0]} rotation={[0.1, 0.4, -0.4]}>
            <boxGeometry args={[0.48, 0.28, 0.02]} />
            <meshStandardMaterial 
              color={packColors.main} 
              emissive={packColors.main} 
              emissiveIntensity={0.8} 
              transparent 
              opacity={0.7} 
            />
          </mesh>
          <mesh position={[0.32, 0, 0]} rotation={[0.1, -0.4, 0.4]}>
            <boxGeometry args={[0.48, 0.28, 0.02]} />
            <meshStandardMaterial 
              color={packColors.main} 
              emissive={packColors.main} 
              emissiveIntensity={0.8} 
              transparent 
              opacity={0.7} 
            />
          </mesh>
        </group>
      )}

      {/* 11. Head accessory overrides (Tiara, Flower, Angel Halo) */}
      {accessoryStyle === 'tiara' && (
        <mesh position={[0, 1.72, 0]} rotation={[Math.PI / 8, 0, 0]}>
          <torusGeometry args={[0.14, 0.02, 8, 16]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
        </mesh>
      )}
      {accessoryStyle === 'barrettes_cute' && (
        <group position={[0, 1.7, 0]}>
          {/* Mini golden star floating above crown */}
          <mesh position={[0, 0.06, 0.12]}>
            <octahedronGeometry args={[0.05]} />
            <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.8} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function CustomizationModal({ onClose, onOpenShop }) {
  const { 
    activeDress, activeHair, activeWings, activeAccessory, activeGlasses,
    unlockedSkins, selectSkin 
  } = useGameState();

  const [activeCategory, setActiveCategory] = useState('dress');

  // School-themed cosmetics lists
  const COSMETICS = {
    dress: [
      { id: 'uniform_classic', name: 'Academy Uniform', colorHex: '#bae6fd', desc: 'Classic blue shirt, purple pleated skirt, red bowtie' },
      { id: 'uniform_sport', name: 'Tracksuit Athletic', colorHex: '#f472b6', desc: 'Vibrant pink zip-up jersey and gym activewear' },
      { id: 'uniform_party', name: 'Prom Gala Dress', colorHex: '#f43f5e', desc: 'Shining red gala gown with starry laces' },
      { id: 'uniform_magic', name: 'Spellweaver Robe', colorHex: '#4c1d95', desc: 'Deep violet magical academic velvet tunic' }
    ],
    hair: [
      { id: 'hair_ponytail', name: 'High Ponytail', colorHex: '#1e293b', desc: 'Raven dark ponytail with a neat red ribbon bow' },
      { id: 'hair_bob', name: 'Cute Bob Cut', colorHex: '#0f172a', desc: 'Short tidy bob hairstyle with hairclips' },
      { id: 'hair_twintails', name: 'Twin Ribbons', colorHex: '#c2410c', desc: 'Dual curly ginger pigtails matching high energy' },
      { id: 'hair_long', name: 'Flowing Locks', colorHex: '#db2777', desc: 'Vibrant rose pink long locks streaming down' }
    ],
    wings: [
      { id: 'backpack_school', name: 'Satchel Backpack', colorHex: '#7c2d12', desc: 'Sturdy leather book backpack with gold buckles' },
      { id: 'backpack_cat', name: 'Kitten Daypack', colorHex: '#f472b6', desc: 'Fluffy pink canvas backpack with cute cat ears' },
      { id: 'wings_fairy', name: 'Fairy Wings', colorHex: '#06b6d4', desc: 'Ethereal glowing turquoise crystal butterfly wings' }
    ],
    glasses: [
      { id: 'round_black', name: 'Round Specs', colorHex: '#09090b', desc: 'Chic round black-framed smart eyeglasses' },
      { id: 'glasses_gold', name: 'Golden Wireframes', colorHex: '#fbbf24', desc: 'Dignified thin golden rectangular reading specs' },
      { id: 'glasses_heart', name: 'Heart Sunglasses', colorHex: '#f43f5e', desc: 'Cool retro pink heart-shaped shades' },
      { id: 'glasses_none', name: 'No Glasses', colorHex: '#64748b', desc: 'Remove all eyeglasses for a clean profile view' }
    ]
  };

  const activeOptionId = {
    dress: activeDress,
    hair: activeHair,
    wings: activeWings,
    glasses: activeGlasses
  }[activeCategory];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm pointer-events-auto">
      <div className="w-full max-w-3xl glass-panel rounded-3xl p-6 relative border border-amber-500/20 shadow-glow-indigo overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header decoration */}
        <div className="flex items-center gap-2.5 border-b border-slate-800/80 pb-4 mb-4">
          <Palette className="w-6 h-6 text-amber-400 animate-float" />
          <h2 className="text-xl font-bold tracking-wider text-amber-300 uppercase font-serif glow-gold-text">
            Academy Wardrobe
          </h2>
          <button 
            onClick={onClose}
            className="ml-auto text-slate-400 hover:text-slate-200 cursor-pointer p-1 text-sm bg-slate-900 border border-slate-800 rounded-lg px-2"
          >
            Close ✕
          </button>
        </div>

        {/* Core Layout: Left is 3D Canvas, Right is Cosmetics grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 overflow-y-auto pr-1">
          
          {/* Left Column: Interactive 3D preview viewport */}
          <div className="md:col-span-5 h-[280px] md:h-auto min-h-[250px] bg-slate-950/80 rounded-2xl border border-slate-850 relative flex flex-col shadow-inner overflow-hidden">
            <span className="absolute top-2 left-2 z-10 text-[8px] uppercase tracking-widest font-black text-slate-500 bg-slate-950/60 px-2 py-0.5 rounded border border-slate-850">
              Chibi 3D Fitting Room
            </span>

            {/* Canvas wrapper */}
            <div className="w-full h-full flex-1">
              <Canvas camera={{ position: [0, 0.5, 1.8], fov: 50 }}>
                <color attach="background" args={['#030307']} />
                <ambientLight intensity={0.9} />
                <directionalLight position={[2, 3, 4]} intensity={1.5} castShadow />
                <pointLight position={[-2, 1, -2]} intensity={0.6} />
                
                <ChibiPreview3D 
                  dressStyle={activeDress}
                  hairStyle={activeHair}
                  wingsStyle={activeWings}
                  accessoryStyle={activeAccessory}
                  glassesStyle={activeGlasses}
                />
                
                <OrbitControls 
                  enableZoom={false} 
                  maxPolarAngle={Math.PI / 2} 
                  minPolarAngle={Math.PI / 4}
                  autoRotate
                  autoRotateSpeed={1.5}
                />
              </Canvas>
            </div>

            <span className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 text-[8px] text-slate-500 font-bold tracking-wider">
              Drag on screen to spin chibi preview
            </span>
          </div>

          {/* Right Column: Fitting room controls */}
          <div className="md:col-span-7 flex flex-col justify-between">
            
            {/* Customizer Tabs */}
            <div className="flex gap-1.5 border-b border-slate-800/50 pb-2 mb-4 text-[10px] md:text-xs font-bold uppercase tracking-wider">
              {['dress', 'hair', 'wings', 'glasses'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg border capitalize cursor-pointer transition-all ${activeCategory === cat ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-glow-gold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'}`}
                >
                  {cat === 'dress' ? '👚 Outfits' : cat === 'hair' ? '💇 Hair' : cat === 'wings' ? '🎒 Bags' : '👓 Glasses'}
                </button>
              ))}
            </div>

            {/* List options */}
            <div className="space-y-3 bg-slate-950/40 border border-slate-850/80 rounded-2xl p-4 min-h-[220px] max-h-[300px] overflow-y-auto">
              {COSMETICS[activeCategory].map((opt) => {
                const isUnlocked = unlockedSkins.has(opt.id) || opt.id === 'glasses_none';
                const isActive = activeOptionId === opt.id;

                return (
                  <div
                    key={opt.id}
                    onClick={() => {
                      if (isUnlocked) selectSkin(opt.id, activeCategory);
                    }}
                    className={`flex items-center gap-4 p-3 rounded-xl border transition-all ${isActive ? 'bg-amber-500/10 border-amber-400 shadow-glow-gold' : isUnlocked ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700 cursor-pointer' : 'bg-slate-950/20 border-slate-900 opacity-60'}`}
                  >
                    {/* Circle preview swatch */}
                    <div 
                      className="w-8 h-8 rounded-full border border-slate-750 flex items-center justify-center text-xs font-black shadow-inner shadow-black/80"
                      style={{ backgroundColor: opt.colorHex }}
                    >
                      {isActive && <Check className="w-4 h-4 text-slate-950 bg-white rounded-full p-0.5" />}
                    </div>

                    {/* Meta info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">{opt.name}</span>
                        {!isUnlocked && (
                          <span className="bg-slate-950 border border-slate-850 text-[7px] text-amber-400 font-bold uppercase px-1 py-0.5 rounded flex items-center gap-0.5">
                            <Lock className="w-2 h-2" />
                            <span>Locked</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">{opt.desc}</p>
                    </div>

                    {/* Actions button */}
                    {!isUnlocked ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onClose();
                          onOpenShop();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 hover:border-amber-400 text-amber-400 hover:text-amber-300 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                      >
                        Buy In Shop
                      </button>
                    ) : (
                      !isActive && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            selectSkin(opt.id, activeCategory);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border border-slate-800"
                        >
                          Wear
                        </button>
                      )
                    )}

                  </div>
                );
              })}
            </div>

            {/* Bottom info tip */}
            <div className="mt-4 text-[10px] text-slate-500 flex items-center justify-between">
              <span>🌟 High-grade academy wear can be unlocked from the boutique vendor using coins.</span>
              <button
                onClick={() => {
                  onClose();
                  onOpenShop();
                }}
                className="text-amber-400 underline font-semibold cursor-pointer"
              >
                Go to Boutique Shop
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
