import React, { useState, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameState } from '../context/GameStateContext';
import * as THREE from 'three';

export default function EnemyController({ playerPos, onDamagePlayer }) {
  const { 
    quests, updateQuestProgress, addCoins, addXp, notify,
    activeSpell, activeSpellDirection, skillTriggered, resetSpellTrigger
  } = useGameState();

  // 1. STATE FOR CAMPUS HALLWAY GHOSTS (Simulated skeletons)
  const [skeletons, setSkeletons] = useState([
    { id: 1, name: 'Hallway Specter', x: -8, y: 0.5, z: -10, startX: -8, startZ: -10, hp: 40, maxHp: 40, state: 'patrol', isDead: false, respawnTimer: 0 },
    { id: 2, name: 'Corridor Spirit', x: -18, y: 0.5, z: -8, startX: -18, startZ: -8, hp: 40, maxHp: 40, state: 'patrol', isDead: false, respawnTimer: 0 },
    { id: 3, name: 'Library Ghost', x: -12, y: 0.5, z: -18, startX: -12, startZ: -18, hp: 40, maxHp: 40, state: 'patrol', isDead: false, respawnTimer: 0 }
  ]);

  // 2. STATE FOR FLAME DRAGON BOSS
  const [dragon, setDragon] = useState({
    name: 'Flame Dragon Boss',
    x: -21.5,
    y: 1.0,
    z: -21.5,
    hp: 180,
    maxHp: 180,
    isDead: false,
    attackCooldown: 0
  });

  const skeletonRefs = useRef([]);
  const dragonRef = useRef();

  // Listen to administrative event triggers dispatched from the Lobby console
  useEffect(() => {
    const handleClearGhosts = () => {
      setSkeletons(prev => prev.map(sk => ({
        ...sk,
        hp: 0,
        isDead: true,
        respawnTimer: 999999 // Stop automatic respawning
      })));
    };

    const handleRespawnGhosts = () => {
      setSkeletons(prev => prev.map(sk => ({
        ...sk,
        hp: sk.maxHp,
        isDead: false,
        respawnTimer: 0
      })));
    };

    window.addEventListener('admin-clear-ghosts', handleClearGhosts);
    window.addEventListener('admin-respawn-ghosts', handleRespawnGhosts);

    return () => {
      window.removeEventListener('admin-clear-ghosts', handleClearGhosts);
      window.removeEventListener('admin-respawn-ghosts', handleRespawnGhosts);
    };
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;

    // A. UPDATE FOREST GHOSTS AI
    setSkeletons(prevSkeletons => {
      return prevSkeletons.map((sk, idx) => {
        if (sk.isDead) {
          const newTimer = sk.respawnTimer - delta;
          if (newTimer <= 0) {
            notify(`${sk.name} has materialized in the hallway corridors!`);
            return {
              ...sk,
              hp: sk.maxHp,
              isDead: false,
              x: sk.startX,
              z: sk.startZ,
              state: 'patrol',
              respawnTimer: 0
            };
          }
          return { ...sk, respawnTimer: newTimer };
        }

        let nextX = sk.x;
        let nextZ = sk.z;
        let nextState = sk.state;

        const dx = playerPos.x - sk.x;
        const dz = playerPos.z - sk.z;
        const distanceToPlayer = Math.sqrt(dx*dx + dz*dz);

        if (distanceToPlayer < 6.0) {
          nextState = 'chase';
          const speed = 2.0;
          nextX += (dx / distanceToPlayer) * speed * delta;
          nextZ += (dz / distanceToPlayer) * speed * delta;

          if (distanceToPlayer < 0.9) {
            onDamagePlayer(8 * delta); // Ghosts tick damage
          }
        } else {
          nextState = 'patrol';
          const radius = 2.5;
          const patrolSpeed = 0.8;
          const theta = time * patrolSpeed + sk.id * 1.5;
          nextX = sk.startX + Math.cos(theta) * radius;
          nextZ = sk.startZ + Math.sin(theta) * radius;
        }

        const mesh = skeletonRefs.current[idx];
        if (mesh) {
          mesh.position.set(nextX, sk.y, nextZ);
          const dirX = nextX - sk.x;
          const dirZ = nextZ - sk.z;
          if (Math.abs(dirX) > 0.01 || Math.abs(dirZ) > 0.01) {
            mesh.rotation.y = Math.atan2(dirX, dirZ);
          }
          // Bob ghosts floating up and down
          mesh.position.y = 0.5 + Math.sin(time * 3 + sk.id) * 0.12;
        }

        // Damage by physical Ruler / Sword combos in range
        let currentHp = sk.hp;
        if (window.swordSwinging) {
          if (distanceToPlayer < 1.3) {
            currentHp -= 15 * delta;
            nextX -= (dx / distanceToPlayer) * 1.5 * delta;
            nextZ -= (dz / distanceToPlayer) * 1.5 * delta;
          }
        }

        // Damage by Magic Spells
        if (skillTriggered && activeSpell === 'fireball') {
          const spellDist = Math.sqrt(
            Math.pow(playerPos.x + activeSpellDirection.x * 2.5 - sk.x, 2) +
            Math.pow(playerPos.z + activeSpellDirection.z * 2.5 - sk.z, 2)
          );
          if (spellDist < 1.8) {
            currentHp -= 20;
            resetSpellTrigger();
          }
        }
        if (skillTriggered && activeSpell === 'ice') {
          if (distanceToPlayer < 3.2) {
            currentHp -= 12;
            resetSpellTrigger();
          }
        }

        if (currentHp <= 0) {
          notify(`You cleansed ${sk.name}! Got +20 XP and +10 Gold!`);
          addXp(20);
          addCoins(10);
          
          const rescuePrinceQuest = quests.find(q => q.id === 'rescue_prince');
          if (rescuePrinceQuest && rescuePrinceQuest.status === 'active') {
            updateQuestProgress('rescue_prince', 1);
          }

          return {
            ...sk,
            hp: 0,
            isDead: true,
            respawnTimer: 8.0
          };
        }

        return {
          ...sk,
          x: nextX,
          z: nextZ,
          state: nextState,
          hp: currentHp
        };
      });
    });

    // B. UPDATE DRAGON BOSS AI
    if (!dragon.isDead) {
      const dragonDist = Math.sqrt(
        Math.pow(playerPos.x - dragon.x, 2) +
        Math.pow(playerPos.z - dragon.z, 2)
      );

      let nextDragonHp = dragon.hp;

      if (window.swordSwinging && dragonDist < 1.8) {
        nextDragonHp -= 12 * delta;
      }

      if (skillTriggered && activeSpell === 'fireball' && dragonDist < 3.0) {
        nextDragonHp -= 18;
        resetSpellTrigger();
      }
      if (skillTriggered && activeSpell === 'ice' && dragonDist < 4.5) {
        nextDragonHp -= 10;
        resetSpellTrigger();
      }

      let nextCooldown = dragon.attackCooldown - delta;
      if (dragonDist < 8.0 && nextCooldown <= 0) {
        notify('Warning! The Flame Dragon breaths massive fireball waves!');
        onDamagePlayer(20);
        nextCooldown = 3.0;
      }

      if (dragonRef.current) {
        dragonRef.current.position.y = dragon.y + Math.sin(time * 3.0) * 0.15;
      }

      if (nextDragonHp <= 0) {
        notify('CONGRATULATIONS! You have vanquished the dungeon Flame Dragon!');
        addCoins(50);
        addXp(100);
        
        const dragonQuest = quests.find(q => q.id === 'slay_dragon');
        if (dragonQuest && dragonQuest.status === 'active') {
          updateQuestProgress('slay_dragon', 1);
        }

        setDragon(prev => ({ ...prev, hp: 0, isDead: true }));
      } else {
        setDragon(prev => ({
          ...prev,
          hp: nextDragonHp,
          attackCooldown: nextCooldown
        }));
      }
    }
  });

  return (
    <group>
      
      {/* A. RENDER patrolled translucent Hallway Ghosts */}
      {skeletons.map((sk, idx) => {
        if (sk.isDead) return null;
        return (
          <group 
            key={sk.id} 
            ref={el => skeletonRefs.current[idx] = el}
            position={[sk.x, sk.y, sk.z]}
          >
            {/* Ghost body (Translucent cyan floating dome) */}
            <mesh castShadow position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.2, 0.28, 0.52, 12]} />
              <meshStandardMaterial 
                color="#06b6d4" 
                roughness={0.2} 
                transparent 
                opacity={0.65} 
                emissive="#0891b2" 
                emissiveIntensity={0.8}
              />
            </mesh>
            {/* Ghost round Head */}
            <mesh position={[0, 0.72, 0]} castShadow>
              <sphereGeometry args={[0.15, 12, 12]} />
              <meshStandardMaterial 
                color="#22d3ee" 
                roughness={0.2} 
                transparent 
                opacity={0.65} 
                emissive="#0891b2" 
                emissiveIntensity={0.8}
              />
            </mesh>
            {/* Sinister glowing pink eyes */}
            <mesh position={[-0.05, 0.74, 0.11]}>
              <sphereGeometry args={[0.024, 4, 4]} />
              <meshBasicMaterial color="#ec4899" />
            </mesh>
            <mesh position={[0.05, 0.74, 0.11]}>
              <sphereGeometry args={[0.024, 4, 4]} />
              <meshBasicMaterial color="#ec4899" />
            </mesh>

            {/* Floating glowing ghost wisp fire instead of wood club */}
            <mesh position={[0.22, 0.35, 0.08]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshStandardMaterial color="#f472b6" emissive="#db2777" emissiveIntensity={1.5} />
            </mesh>
            <pointLight color="#f472b6" intensity={0.6} distance={1.8} position={[0.22, 0.35, 0.08]} />

            {/* Health billboard */}
            <group position={[0, 1.1, 0]}>
              <mesh>
                <planeGeometry args={[0.6, 0.08]} />
                <meshBasicMaterial color="#7f1d1d" />
              </mesh>
              <mesh position={[-0.3 + (sk.hp / sk.maxHp) * 0.3, 0, 0.001]}>
                <planeGeometry args={[(sk.hp / sk.maxHp) * 0.6, 0.08]} />
                <meshBasicMaterial color="#ec4899" />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* B. RENDER Flame Dragon Boss */}
      {!dragon.isDead && (
        <group 
          ref={dragonRef} 
          position={[dragon.x, dragon.y, dragon.z]} 
          rotation={[0, Math.PI / 4, 0]}
        >
          {/* Main heavy dragon torso (crimson cylinder) */}
          <mesh castShadow>
            <cylinderGeometry args={[0.6, 0.8, 1.4, 8]} />
            <meshStandardMaterial color="#be123c" roughness={0.3} metalness={0.2} />
          </mesh>

          {/* Dragon large head */}
          <mesh position={[0, 1.0, 0.6]} castShadow>
            <boxGeometry args={[0.6, 0.5, 0.7]} />
            <meshStandardMaterial color="#9f1239" roughness={0.3} />
          </mesh>

          {/* Golden horns */}
          <mesh position={[-0.2, 1.35, 0.4]} rotation={[-Math.PI / 6, 0, 0]}>
            <coneGeometry args={[0.08, 0.4, 6]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} />
          </mesh>
          <mesh position={[0.2, 1.35, 0.4]} rotation={[-Math.PI / 6, 0, 0]}>
            <coneGeometry args={[0.08, 0.4, 6]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} />
          </mesh>

          {/* Glowing yellow Dragon eyes */}
          <mesh position={[-0.2, 1.05, 0.96]}>
            <sphereGeometry args={[0.04, 4, 4]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>
          <mesh position={[0.2, 1.05, 0.96]}>
            <sphereGeometry args={[0.04, 4, 4]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>

          {/* Wings */}
          <mesh position={[-0.8, 0.4, -0.4]} rotation={[0, 0.5, -0.6]}>
            <boxGeometry args={[1.5, 0.8, 0.05]} />
            <meshStandardMaterial color="#9f1239" roughness={0.3} />
          </mesh>
          <mesh position={[0.8, 0.4, -0.4]} rotation={[0, -0.5, 0.6]}>
            <boxGeometry args={[1.5, 0.8, 0.05]} />
            <meshStandardMaterial color="#9f1239" roughness={0.3} />
          </mesh>

          {/* HP Bar */}
          <group position={[0, 1.8, 0]}>
            <mesh>
              <planeGeometry args={[1.5, 0.14]} />
              <meshBasicMaterial color="#7f1d1d" />
            </mesh>
            <mesh position={[-0.75 + (dragon.hp / dragon.maxHp) * 0.75, 0, 0.002]}>
              <planeGeometry args={[(dragon.hp / dragon.maxHp) * 1.5, 0.14]} />
              <meshBasicMaterial color="#e11d48" />
            </mesh>
          </group>

          <pointLight color="#f97316" intensity={2.0} distance={6} position={[0, 0.6, 1.0]} />
        </group>
      )}

    </group>
  );
}
