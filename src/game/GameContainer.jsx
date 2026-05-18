import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGameState } from '../context/GameStateContext';
import * as THREE from 'three';

import TerrainMap from './TerrainMap';
import PrincessPlayer from './PrincessPlayer';
import CameraFollow from './CameraFollow';
import NPCController from './NPCController';
import EnemyController from './EnemyController';
import { audio } from '../utils/audio';

export default function GameContainer({ onOpenDialog }) {
  const { quests, updateQuestProgress, notify, reduceHp, addItem } = useGameState();
  
  // Shared ref holding player coordinate vectors
  const playerPositionRef = useRef(new THREE.Vector3(0, 0.1, 0));

  // Magic Spell Crystals coordinates scattered around the academy grounds (south-east lawn)
  const [magicStones, setMagicStones] = useState([
    { id: 1, x: 16, y: 0.15, z: -16, collected: false },
    { id: 2, x: 24, y: 0.15, z: -16, collected: false },
    { id: 3, x: 16, y: 0.15, z: -24, collected: false },
    { id: 4, x: 24, y: 0.15, z: -24, collected: false },
    { id: 5, x: 20, y: 0.15, z: -20, collected: false }
  ]);

  useEffect(() => {
    const checkCollection = setInterval(() => {
      const pPos = playerPositionRef.current;
      const stonesQuest = quests.find(q => q.id === 'magic_stones');
      
      if (!stonesQuest || stonesQuest.status !== 'active') return;

      setMagicStones(prevStones => {
        return prevStones.map(stone => {
          if (stone.collected) return stone;

          const dx = pPos.x - stone.x;
          const dz = pPos.z - stone.z;
          const distance = Math.sqrt(dx*dx + dz*dz);

          if (distance < 1.3) {
            audio.playSFX('heal');
            notify('You collected an Academy Spell Crystal! 🔮');
            addItem('spell_crystal', 'Spell Crystal 🔮', 'material', 1);
            updateQuestProgress('magic_stones', 1);
            return { ...stone, collected: true };
          }
          return stone;
        });
      });
    }, 150);

    return () => clearInterval(checkCollection);
  }, [quests, updateQuestProgress]);

  const handleDamagePlayer = (amt) => {
    reduceHp(amt);
  };

  return (
    <div className="w-full h-full relative pointer-events-auto bg-slate-950">
      
      {/* 3D Canvas Viewport */}
      <Canvas 
        shadows 
        camera={{ position: [0, 5, 8], fov: 60 }}
        gl={{ antialias: true, logarithmicDepthBuffer: true }}
      >
        <fog attach="fog" args={['#030307', 8, 48]} />
        <color attach="background" args={['#020205']} />

        <ambientLight intensity={0.4} />

        <directionalLight 
          position={[10, 20, 10]} 
          intensity={1.2} 
          castShadow 
          shadow-mapSize-width={1024} 
          shadow-mapSize-height={1024}
          shadow-bias={-0.0002}
        />
        <pointLight position={[-15, 8, -15]} intensity={0.4} color="#38bdf8" />

        {/* 1. MAP TERRAIN */}
        <TerrainMap />

        {/* 2. CRYSTALS */}
        {magicStones.map(stone => {
          if (stone.collected) return null;
          return (
            <group key={stone.id} position={[stone.x, stone.y, stone.z]}>
              <mesh castShadow>
                <octahedronGeometry args={[0.18, 0]} />
                <meshStandardMaterial color="#c084fc" emissive="#c084fc" emissiveIntensity={0.6} />
              </mesh>
              <pointLight color="#a855f7" intensity={0.8} distance={2.5} />
            </group>
          );
        })}

        {/* 3. HEADMASTER Merlin NPC */}
        <NPCController 
          playerPos={playerPositionRef.current} 
          onOpenDialog={onOpenDialog} 
        />

        {/* 4. HALLWAY GHOSTS & DRAGON BOSS */}
        <EnemyController 
          playerPos={playerPositionRef.current} 
          onDamagePlayer={handleDamagePlayer}
        />

        {/* 5. PLAYER */}
        <PrincessPlayer positionRef={playerPositionRef} />

        {/* 6. ORBIT CONTROLLER CAMERA */}
        <CameraFollow playerPos={playerPositionRef.current} />

      </Canvas>

      {/* Directives Controls Overlay */}
      <div className="absolute top-24 left-4 z-20 pointer-events-none text-[8px] md:text-[9px] text-slate-500 bg-slate-950/70 border border-slate-900/60 p-2 rounded-xl backdrop-blur max-w-[180px] uppercase font-bold tracking-widest leading-relaxed select-none">
        <p className="text-amber-400">Controls:</p>
        <p>• Move: Keyboard W, A, S, D</p>
        <p>• Jump: Space bar</p>
        <p>• Swing Ruler: Key [1]</p>
        <p>• Cast Fireball: Key [2]</p>
        <p>• Strawberry Milk: Key [3]</p>
        <p>• Frost Wave: Key [4]</p>
        <p>• Prism Shield: Key [5]</p>
      </div>

    </div>
  );
}
