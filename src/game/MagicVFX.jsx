import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// 1. FIREBALL SPELL: Flying orange sphere
export function FireballVFX({ active, startPos, direction }) {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (!meshRef.current || !active) return;
    // Fly forward in direction
    meshRef.current.position.x += direction.x * 12 * delta;
    meshRef.current.position.y += direction.y * 12 * delta;
    meshRef.current.position.z += direction.z * 12 * delta;

    // Rotate fireball
    meshRef.current.rotation.y += 5 * delta;
    meshRef.current.rotation.x += 2 * delta;
  });

  if (!active) return null;

  return (
    <group ref={meshRef} position={[startPos.x, startPos.y + 0.3, startPos.z]}>
      {/* Central fiery core */}
      <mesh castShadow>
        <dodecahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={2.5} />
      </mesh>
      {/* Outer energy corona */}
      <mesh>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshBasicMaterial color="#eab308" transparent opacity={0.4} wireframe />
      </mesh>
      <pointLight color="#ea580c" intensity={2.0} distance={5} />
    </group>
  );
}

// 2. SHIELD SPELL: Holographic glowing bubble around Princess
export function ShieldVFX({ active, playerPos }) {
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (!groupRef.current || !active) return;
    // Sync position with player
    groupRef.current.position.set(playerPos.x, playerPos.y + 0.5, playerPos.z);
    
    // Slow pulse scaling
    const scale = 1.0 + Math.sin(state.clock.elapsedTime * 8) * 0.05;
    groupRef.current.scale.set(scale, scale, scale);
    groupRef.current.rotation.y += 1 * delta;
  });

  if (!active) return null;

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[0.85, 2]} />
        <meshStandardMaterial 
          color="#06b6d4" 
          emissive="#0891b2" 
          emissiveIntensity={1.5}
          transparent 
          opacity={0.3} 
          wireframe
        />
      </mesh>
      {/* Secondary solid inner layer */}
      <mesh>
        <sphereGeometry args={[0.78, 16, 16]} />
        <meshBasicMaterial 
          color="#06b6d4" 
          transparent 
          opacity={0.12} 
        />
      </mesh>
    </group>
  );
}

// 3. HEALING AURORA: Rising green particles
export function HealVFX({ active, playerPos }) {
  const particlesRef = useRef([]);
  const groupRef = useRef();

  // Seed particles
  const particles = React.useMemo(() => {
    const arr = [];
    for (let i = 0; i < 15; i++) {
      arr.push({
        id: i,
        x: (Math.random() - 0.5) * 0.9,
        z: (Math.random() - 0.5) * 0.9,
        y: Math.random() * 0.5,
        speedY: Math.random() * 0.6 + 0.4,
        scale: Math.random() * 0.04 + 0.02
      });
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current || !active) return;
    groupRef.current.position.set(playerPos.x, playerPos.y, playerPos.z);

    // Anim particles floating up
    particlesRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.y += particles[idx].speedY * delta;
      
      // Reset if floated too high
      if (mesh.position.y > 1.8) {
        mesh.position.y = 0;
      }
    });
  });

  if (!active) return null;

  return (
    <group ref={groupRef}>
      {particles.map((p, idx) => (
        <mesh 
          key={p.id} 
          ref={el => particlesRef.current[idx] = el}
          position={[p.x, p.y, p.z]}
        >
          <sphereGeometry args={[p.scale, 4, 4]} />
          <meshBasicMaterial color="#10b981" transparent opacity={0.8} />
        </mesh>
      ))}
      <pointLight color="#10b981" intensity={1.5} distance={3} position={[0, 0.5, 0]} />
    </group>
  );
}

// 4. ICE WAVE: Expanding frost ring on ground
export function IceVFX({ active, playerPos }) {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (!meshRef.current || !active) return;
    // Fast scale expanding outward
    meshRef.current.scale.x += 5 * delta;
    meshRef.current.scale.y += 5 * delta;
    
    // Position sync
    meshRef.current.position.set(playerPos.x, playerPos.y + 0.05, playerPos.z);
  });

  if (!active) return null;

  return (
    <mesh 
      ref={meshRef} 
      rotation={[-Math.PI / 2, 0, 0]} 
      scale={[0.1, 0.1, 1]}
    >
      <ringGeometry args={[0.8, 1.0, 16]} />
      <meshBasicMaterial 
        color="#38bdf8" 
        transparent 
        opacity={0.6} 
        side={THREE.DoubleSide} 
      />
    </mesh>
  );
}
