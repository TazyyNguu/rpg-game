import React, { useMemo } from 'react';
import * as THREE from 'three';

export default function TerrainMap() {
  
  // Seed procedural trees coordinates to ensure they stay identical on each render
  const forestTrees = useMemo(() => {
    const coords = [];
    const count = 40;
    // Generate scattered coordinates around the forest map
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 25 + 8; // Keep away from starting center (0,0)
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      // Avoid lake coordinates: x in [-25, -12], z in [12, 25]
      if (x > -25 && x < -10 && z > 10 && z < 25) {
        continue;
      }
      // Avoid castle coordinates: x in [12, 28], z in [-28, -12]
      if (x > 10 && x < 28 && z > -28 && z < -10) {
        continue;
      }

      coords.push({
        id: i,
        x,
        z,
        scale: Math.random() * 0.6 + 0.7,
        rotation: Math.random() * Math.PI
      });
    }
    return coords;
  }, []);

  // Floating platform coordinates for Secret Area
  const floatingSteps = useMemo(() => {
    return [
      { x: -5, y: 0.8, z: -15, width: 2, depth: 2 },
      { x: -8, y: 1.6, z: -17, width: 2, depth: 2 },
      { x: -11, y: 2.4, z: -15, width: 2, depth: 2 },
      { x: -14, y: 3.2, z: -17, width: 2, depth: 2 },
      { x: -17, y: 4.0, z: -15, width: 3, depth: 3 } // Secret crystal platform
    ];
  }, []);

  return (
    <group>
      {/* 1. GRASS TERRAIN GROUND */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.01, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#2d4a22" roughness={0.9} metalness={0.05} />
      </mesh>

      {/* Grid helper for retro fantasy RPG grid look */}
      <gridHelper args={[100, 50, '#5a823e', '#3c5a2c']} position={[0, 0.005, 0]} />

      {/* 2. ENCHANTED LAKE (Blue wave plane) */}
      {/* Lake is positioned at the top-left area: x: -18, z: 18 */}
      <group position={[-18, 0, 18]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial 
            color="#0ea5e9" 
            roughness={0.1} 
            metalness={0.8} 
            transparent 
            opacity={0.85} 
          />
        </mesh>
        {/* Animated lake rim / sandy shores */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <planeGeometry args={[13.5, 13.5]} />
          <meshStandardMaterial color="#d97706" roughness={0.9} />
        </mesh>
      </group>

      {/* 3. ROYAL CASTLE (Bottom-Right area: x: 18, z: -18) */}
      <group position={[20, 0, -20]}>
        {/* Main Castle Courtyard floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial color="#475569" roughness={0.8} />
        </mesh>

        {/* 4 Corner Watchtowers (Cylinders) */}
        {/* North-West */}
        <mesh position={[-7, 2, -7]} castShadow receiveShadow>
          <cylinderGeometry args={[1.2, 1.2, 4, 12]} />
          <meshStandardMaterial color="#64748b" roughness={0.7} />
        </mesh>
        <mesh position={[-7, 4.6, -7]}>
          <coneGeometry args={[1.5, 1.5, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.3} />
        </mesh>

        {/* North-East */}
        <mesh position={[7, 2, -7]} castShadow receiveShadow>
          <cylinderGeometry args={[1.2, 1.2, 4, 12]} />
          <meshStandardMaterial color="#64748b" roughness={0.7} />
        </mesh>
        <mesh position={[7, 4.6, -7]}>
          <coneGeometry args={[1.5, 1.5, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.3} />
        </mesh>

        {/* South-West */}
        <mesh position={[-7, 2, 7]} castShadow receiveShadow>
          <cylinderGeometry args={[1.2, 1.2, 4, 12]} />
          <meshStandardMaterial color="#64748b" roughness={0.7} />
        </mesh>
        <mesh position={[-7, 4.6, 7]}>
          <coneGeometry args={[1.5, 1.5, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.3} />
        </mesh>

        {/* South-East */}
        <mesh position={[7, 2, 7]} castShadow receiveShadow>
          <cylinderGeometry args={[1.2, 1.2, 4, 12]} />
          <meshStandardMaterial color="#64748b" roughness={0.7} />
        </mesh>
        <mesh position={[7, 4.6, 7]}>
          <coneGeometry args={[1.5, 1.5, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.3} />
        </mesh>

        {/* Castle Walls */}
        {/* Back wall */}
        <mesh position={[0, 1.5, -7]} castShadow>
          <boxGeometry args={[12.8, 3, 0.6]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>
        {/* Left wall */}
        <mesh position={[-7, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <boxGeometry args={[12.8, 3, 0.6]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>
        {/* Right wall */}
        <mesh position={[7, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <boxGeometry args={[12.8, 3, 0.6]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>

        {/* Central Keep Palace (Large box in middle) */}
        <mesh position={[0, 2.5, -2]} castShadow receiveShadow>
          <boxGeometry args={[5, 5, 5]} />
          <meshStandardMaterial color="#475569" roughness={0.7} />
        </mesh>
        <mesh position={[0, 5.6, -2]}>
          <coneGeometry args={[3.2, 1.8, 4]} rotation={[0, Math.PI / 4, 0]} />
          <meshStandardMaterial color="#d97706" roughness={0.3} />
        </mesh>
      </group>

      {/* 4. THE FOREST TREES */}
      {forestTrees.map((tree) => (
        <group key={tree.id} position={[tree.x, 0, tree.z]} scale={[tree.scale, tree.scale, tree.scale]}>
          {/* Trunk */}
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.22, 1.0, 8]} />
            <meshStandardMaterial color="#4b3525" roughness={0.9} />
          </mesh>
          {/* Leaves layers (three green cones) */}
          <mesh position={[0, 1.3, 0]} castShadow>
            <coneGeometry args={[0.7, 0.9, 8]} />
            <meshStandardMaterial color="#14532d" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.9, 0]} castShadow>
            <coneGeometry args={[0.55, 0.8, 8]} />
            <meshStandardMaterial color="#166534" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.4, 0]} castShadow>
            <coneGeometry args={[0.4, 0.7, 8]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* 5. DUNGEON ENTRANCE (Archway with a sinister red portal inside: x: -22, z: -22) */}
      <group position={[-22, 0, -22]} rotation={[0, Math.PI / 4, 0]}>
        {/* Left Pillar */}
        <mesh position={[-1.2, 1.25, 0]} castShadow>
          <boxGeometry args={[0.5, 2.5, 0.5]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        {/* Right Pillar */}
        <mesh position={[1.2, 1.25, 0]} castShadow>
          <boxGeometry args={[0.5, 2.5, 0.5]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        {/* Arch header */}
        <mesh position={[0, 2.65, 0]} castShadow>
          <boxGeometry args={[2.9, 0.5, 0.5]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>

        {/* Sinister Red Portal Gate */}
        <mesh position={[0, 1.2, -0.05]}>
          <planeGeometry args={[1.9, 2.2]} />
          <meshStandardMaterial 
            color="#ef4444" 
            emissive="#b91c1c" 
            emissiveIntensity={1.5} 
            transparent 
            opacity={0.8} 
          />
        </mesh>
        <pointLight position={[0, 1.2, 0.3]} intensity={1.5} color="#ef4444" distance={5} />
      </group>

      {/* 6. SECRET AREA (Floating platforms in the sky: x: -5 to -17, z: -15 to -17) */}
      {floatingSteps.map((step, idx) => (
        <mesh 
          key={idx} 
          position={[step.x, step.y, step.z]} 
          castShadow 
          receiveShadow
        >
          <boxGeometry args={[step.width, 0.25, step.depth]} />
          <meshStandardMaterial 
            color={idx === floatingSteps.length - 1 ? '#a855f7' : '#334155'} 
            emissive={idx === floatingSteps.length - 1 ? '#86198f' : '#000000'}
            emissiveIntensity={idx === floatingSteps.length - 1 ? 0.8 : 0}
            roughness={0.7} 
          />
        </mesh>
      ))}

      {/* Sparkly Crystal floating on the final secret platform */}
      <group position={[-17, 4.6, -15]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.25, 0]} />
          <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={1.2} />
        </mesh>
        <pointLight intensity={1.0} color="#a855f7" distance={3} />
      </group>

    </group>
  );
}
