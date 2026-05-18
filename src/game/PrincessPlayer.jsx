import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameState } from '../context/GameStateContext';
import * as THREE from 'three';
import { FireballVFX, ShieldVFX, HealVFX, IceVFX } from './MagicVFX';
import { audio } from '../utils/audio';

export default function PrincessPlayer({ positionRef }) {
  const { 
    username, activeDress, activeHair, activeWings, activeAccessory, activeGlasses,
    hp, maxHp, mp, skillCooldowns, skillTriggered, activeSpell,
    activeSpellDirection, triggerSkill, usePotion, inventory,
    totalAgility, activeBuffs
  } = useGameState();

  const playerGroup = useRef();
  const swordRef = useRef();
  
  // Local physics variables
  const [pos, setPos] = useState({ x: 0, y: 0.1, z: 0 });
  const velocity = useRef(new THREE.Vector3());
  const isJumping = useRef(false);
  const isSwimming = useRef(false);
  const swordAngle = useRef(0);
  const [isSlashing, setIsSlashing] = useState(false);

  // Keyboard input states
  const keys = useRef({ w: false, a: false, s: false, d: false, Space: false });

  // Floating platform coordinates for collision checks
  const floatingSteps = [
    { x: -5, y: 0.8, z: -15, width: 2, depth: 2 },
    { x: -8, y: 1.6, z: -17, width: 2, depth: 2 },
    { x: -11, y: 2.4, z: -15, width: 2, depth: 2 },
    { x: -14, y: 3.2, z: -17, width: 2, depth: 2 },
    { x: -17, y: 4.0, z: -15, width: 3, depth: 3 }
  ];

  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeElement = document.activeElement;
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.current.w = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.current.a = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.current.s = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.current.d = true;
      if (e.code === 'Space') keys.current.Space = true;
    };

    const handleKeyUp = (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.current.w = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.current.a = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.current.s = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.current.d = false;
      if (e.code === 'Space') keys.current.Space = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Frame tick animation loop running at 60 FPS
  useFrame((state, delta) => {
    if (!playerGroup.current) return;

    const time = state.clock.elapsedTime;
    const currentPos = playerGroup.current.position;

    // 1. COMBINE KEYBOARD + JOYSTICK INPUTS
    let moveX = 0;
    let moveZ = 0;

    if (keys.current.w) moveZ = -1;
    if (keys.current.s) moveZ = 1;
    if (keys.current.a) moveX = -1;
    if (keys.current.d) moveX = 1;

    if (window.joystickInput) {
      if (Math.abs(window.joystickInput.x) > 0.05) moveX = window.joystickInput.x;
      if (Math.abs(window.joystickInput.y) > 0.05) moveZ = -window.joystickInput.y;
      if (window.joystickInput.jump && !isJumping.current) {
        keys.current.Space = true;
      }
    }

    // 2. CHECK TERRAIN SWIMMING AREA
    const inLake = (currentPos.x > -24 && currentPos.x < -12 && currentPos.z > 12 && currentPos.z < 24);
    isSwimming.current = inLake;

    // Run speed dynamically scales with totalAgility points!
    let moveSpeed = isSwimming.current 
      ? 2.0 + totalAgility * 0.04 
      : 4.0 + totalAgility * 0.06;
    
    // Compute movement aligned with follow camera orbital angle
    const camRotationY = state.camera.rotation.y;
    const direction = new THREE.Vector3(moveX, 0, moveZ).normalize();
    direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), camRotationY);

    if (direction.length() > 0.05) {
      velocity.current.x = direction.x * moveSpeed;
      velocity.current.z = direction.z * moveSpeed;

      const targetAngle = Math.atan2(direction.x, direction.z);
      playerGroup.current.rotation.y = THREE.MathUtils.lerp(
        playerGroup.current.rotation.y,
        targetAngle,
        10 * delta
      );
    } else {
      velocity.current.x = THREE.MathUtils.lerp(velocity.current.x, 0, 12 * delta);
      velocity.current.z = THREE.MathUtils.lerp(velocity.current.z, 0, 12 * delta);
    }

    // 3. JUMP PHYSICS
    let gravity = isSwimming.current ? 4.0 : 15.0;
    
    if (keys.current.Space && !isJumping.current) {
      velocity.current.y = isSwimming.current ? 2.5 : 5.8;
      isJumping.current = true;
      audio.playSFX('jump');
    }

    velocity.current.y -= gravity * delta;
    currentPos.x += velocity.current.x * delta;
    currentPos.y += velocity.current.y * delta;
    currentPos.z += velocity.current.z * delta;

    // 4. PLATFORM COLLISION
    let landedOnPlatform = false;
    for (const step of floatingSteps) {
      const halfW = step.width / 2;
      const halfD = step.depth / 2;
      
      if (
        currentPos.x >= step.x - halfW && currentPos.x <= step.x + halfW &&
        currentPos.z >= step.z - halfD && currentPos.z <= step.z + halfD
      ) {
        if (velocity.current.y <= 0 && currentPos.y >= step.y - 0.2 && currentPos.y <= step.y + 0.3) {
          currentPos.y = step.y + 0.1;
          velocity.current.y = 0;
          isJumping.current = false;
          landedOnPlatform = true;
          break;
        }
      }
    }

    // 5. TERRAIN FLOOR COLLISION
    let floorLevel = isSwimming.current ? -0.1 : 0.05;
    if (!landedOnPlatform && currentPos.y <= floorLevel) {
      currentPos.y = floorLevel;
      velocity.current.y = 0;
      isJumping.current = false;
    }

    currentPos.x = THREE.MathUtils.clamp(currentPos.x, -48, 48);
    currentPos.z = THREE.MathUtils.clamp(currentPos.z, -48, 48);

    // 6. CASTLE COLLISION sweeps
    if (currentPos.x > 13.0 && currentPos.x < 27.0 && currentPos.z > -27.0 && currentPos.z < -13.0) {
      const distL = currentPos.x - 13.0;
      const distR = 27.0 - currentPos.x;
      const distT = currentPos.z - (-27.0);
      const distB = (-13.0) - currentPos.z;
      
      const minDist = Math.min(distL, distR, distT, distB);
      if (minDist === distL) currentPos.x = 13.0;
      else if (minDist === distR) currentPos.x = 27.0;
      else if (minDist === distT) currentPos.z = -27.0;
      else currentPos.z = -13.0;
    }

    if (positionRef) {
      positionRef.current.set(currentPos.x, currentPos.y, currentPos.z);
    }
    setPos({ x: currentPos.x, y: currentPos.y, z: currentPos.z });

    // 7. WEAPON ATTACK ANGLE SLASHER
    if (skillTriggered && activeSpell === 'attack') {
      setIsSlashing(true);
      window.swordSwinging = true;
      swordAngle.current = 0;
    }

    if (isSlashing) {
      swordAngle.current += 15 * delta;
      if (swordRef.current) {
        swordRef.current.rotation.y = Math.sin(swordAngle.current) * 1.9;
        swordRef.current.rotation.z = Math.sin(swordAngle.current) * 0.8;
      }
      if (swordAngle.current >= Math.PI) {
        setIsSlashing(false);
        window.swordSwinging = false;
        if (swordRef.current) {
          swordRef.current.rotation.set(0, 0, 0);
        }
      }
    }

    // 8. ANIMATE PLEATED PANEL BOUNCES & WINGS FLUTTERS
    const scaleFactor = 1.0 + Math.sin(time * 8.0) * 0.03;
    const skirtGroup = playerGroup.current.getObjectByName('chibiSkirtGroup');
    if (skirtGroup) {
      skirtGroup.scale.set(1.0, scaleFactor, 1.0);
    }

    // Wing flutter loops (with dual-layer secondary flutters!)
    const wingL = playerGroup.current.getObjectByName('previewWingL');
    const wingR = playerGroup.current.getObjectByName('previewWingR');
    const wingL2 = playerGroup.current.getObjectByName('previewWingL2');
    const wingR2 = playerGroup.current.getObjectByName('previewWingR2');
    const wingSpeed = (isJumping.current || isSwimming.current) ? 18.0 : 6.0;
    
    if (wingL && wingR) {
      wingL.rotation.y = 0.4 + Math.sin(time * wingSpeed) * 0.35;
      wingR.rotation.y = -0.4 - Math.sin(time * wingSpeed) * 0.35;
    }
    if (wingL2 && wingR2) {
      wingL2.rotation.y = 0.35 + Math.sin(time * wingSpeed + 0.5) * 0.28;
      wingR2.rotation.y = -0.35 - Math.sin(time * wingSpeed + 0.5) * 0.28;
    }

    // Floating slowly rotating golden Torus Halo above head
    const halo = playerGroup.current.getObjectByName('playerHalo');
    if (halo) {
      halo.rotation.z = time * 0.8;
      halo.position.y = 1.15 + Math.sin(time * 2.5) * 0.04;
    }
    
    // Ponytail strand flutter
    const ponytail = playerGroup.current.getObjectByName('hairExtension');
    if (ponytail) {
      const ponytailFactor = Math.sin(time * 5.0) * 0.08;
      ponytail.rotation.z = -0.3 + ponytailFactor;
    }
  });

  // Mapped design selectors
  const getDressColors = () => {
    if (activeDress === 'uniform_classic') return { shirt: '#ffffff', skirt: '#8b5cf6', blazer: '#3b82f6', tie: '#ef4444' };
    if (activeDress === 'dress_royal') return { shirt: '#ffffff', skirt: '#047857', blazer: '#10b981', tie: '#eab308' };
    if (activeDress === 'outfit_track') return { shirt: '#f1f5f9', skirt: '#db2777', blazer: '#ec4899', tie: '#ffffff' };
    if (activeDress === 'uniform_magic') return { shirt: '#1e1b4b', skirt: '#4c1d95', blazer: '#6d28d9', tie: '#fbbf24' };
    return { shirt: '#ffffff', skirt: '#8b5cf6', blazer: '#3b82f6', tie: '#ef4444' };
  };

  const getHairHex = () => {
    if (activeHair === 'hair_ponytail') return '#1e1b4b'; // Deep dark navy-indigo
    if (activeHair === 'hair_bob') return '#f59e0b';      // Gold yellow
    if (activeHair === 'hair_twintails') return '#a855f7'; // Purple twintails
    if (activeHair === 'hair_long') return '#ec4899';      // Hot pink
    return '#1e1b4b';
  };

  const getGlassesHex = () => {
    if (activeGlasses === 'round_black') return '#1e293b';
    if (activeGlasses === 'glasses_gold') return '#f59e0b';
    if (activeGlasses === 'glasses_pink') return '#ec4899';
    return null;
  };

  const getBackpackColors = () => {
    if (activeWings === 'backpack_school') return { main: '#dc2626', trim: '#475569' };
    if (activeWings === 'backpack_cat') return { main: '#f472b6', trim: '#ffffff' };
    if (activeWings === 'wings_fairy') return { main: '#67e8f9', trim: '#22d3ee' };
    return { main: '#dc2626', trim: '#475569' };
  };

  const colors = getDressColors();
  const hairHex = getHairHex();
  const glassesHex = getGlassesHex();
  const packColors = getBackpackColors();

  // Selected equipped weapon details
  const equippedWeapon = inventory?.find(item => item.item_type === 'weapon' && item.is_equipped);
  const weaponType = equippedWeapon ? equippedWeapon.item_id : 'wooden_ruler';

  const isGiant = activeBuffs?.some(b => b.id === 'elixir_giant');
  const scaleVal = isGiant ? 1.35 : 1.0;

  return (
    <group>
      {/* upgraded procedural player mesh */}
      <group ref={playerGroup} position={[0, 0.05, 0]} scale={[scaleVal, scaleVal, scaleVal]}>
        
        {/* A. Sneakers with distinct sole pads (Left/Right) */}
        {/* Left Shoe */}
        <group position={[-0.14, 0.04, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.09, 0.08, 0.16]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <boxGeometry args={[0.1, 0.02, 0.17]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
        {/* Left socks */}
        <mesh position={[-0.14, 0.13, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
        {/* Left lower leg */}
        <mesh position={[-0.14, 0.23, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.12, 12]} />
          <meshStandardMaterial color="#fed7aa" />
        </mesh>

        {/* Right Shoe */}
        <group position={[0.14, 0.04, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.09, 0.08, 0.16]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <boxGeometry args={[0.1, 0.02, 0.17]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
        {/* Right socks */}
        <mesh position={[0.14, 0.13, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
        {/* Right lower leg */}
        <mesh position={[0.14, 0.23, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.12, 12]} />
          <meshStandardMaterial color="#fed7aa" />
        </mesh>

        {/* B. Highly realistic 12-pleated panel skirt */}
        <group name="chibiSkirtGroup" position={[0, 0.35, 0]}>
          {[...Array(12)].map((_, idx) => {
            const angle = (idx * Math.PI * 2) / 12;
            return (
              <mesh 
                key={idx}
                position={[Math.sin(angle) * 0.16, 0, Math.cos(angle) * 0.16]}
                rotation={[0.1, -angle, 0.25]}
                castShadow
              >
                <boxGeometry args={[0.08, 0.15, 0.02]} />
                <meshStandardMaterial color={colors.skirt} roughness={0.7} />
              </mesh>
            );
          })}
        </group>

        {/* C. Layered Torso Shirt + Blazer Vest */}
        <group position={[0, 0.56, 0]}>
          {/* Under white shirt */}
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.14, 0.24, 16]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {/* Outer blazer vest wrapper */}
          <mesh castShadow position={[0, 0.01, 0]} scale={[1.05, 1.02, 1.05]}>
            <cylinderGeometry args={[0.14, 0.14, 0.2, 16]} />
            <meshStandardMaterial color={colors.blazer} roughness={0.5} />
          </mesh>
        </group>

        {/* Articulated arm joints */}
        {/* Left arm */}
        <mesh castShadow position={[-0.22, 0.58, 0]} rotation={[0, 0, 0.35]}>
          <cylinderGeometry args={[0.04, 0.04, 0.18, 8]} />
          <meshStandardMaterial color={colors.blazer} />
        </mesh>
        <mesh position={[-0.26, 0.48, 0]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#fed7aa" />
        </mesh>
        {/* Right arm */}
        <mesh castShadow position={[0.22, 0.58, 0]} rotation={[0, 0, -0.35]}>
          <cylinderGeometry args={[0.04, 0.04, 0.18, 8]} />
          <meshStandardMaterial color={colors.blazer} />
        </mesh>
        <mesh position={[0.26, 0.48, 0]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#fed7aa" />
        </mesh>

        {/* D. Red Ribbon collared tie */}
        <group position={[0, 0.64, 0.14]}>
          <mesh castShadow>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color={colors.tie} />
          </mesh>
          <mesh position={[-0.04, -0.01, -0.01]} rotation={[0, 0.1, 0.35]}>
            <coneGeometry args={[0.02, 0.06, 4]} />
            <meshStandardMaterial color={colors.tie} />
          </mesh>
          <mesh position={[0.04, -0.01, -0.01]} rotation={[0, -0.1, -0.35]}>
            <coneGeometry args={[0.02, 0.06, 4]} />
            <meshStandardMaterial color={colors.tie} />
          </mesh>
        </group>

        {/* E. High-quality Chibi Head face */}
        <group position={[0, 0.78, 0.01]}>
          <mesh castShadow>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#fed7aa" roughness={0.6} />
          </mesh>

          {/* Glowing anime eyes with double premium glint highlights */}
          <group position={[-0.075, 0.02, 0.15]}>
            <mesh>
              <sphereGeometry args={[0.032, 8, 8]} />
              <meshBasicMaterial color="#1e1b4b" />
            </mesh>
            <mesh position={[0.01, 0.01, 0.02]}>
              <sphereGeometry args={[0.01, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.008, -0.008, 0.02]}>
              <sphereGeometry args={[0.005, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
          <group position={[0.075, 0.02, 0.15]}>
            <mesh>
              <sphereGeometry args={[0.032, 8, 8]} />
              <meshBasicMaterial color="#1e1b4b" />
            </mesh>
            <mesh position={[0.01, 0.01, 0.02]}>
              <sphereGeometry args={[0.01, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.008, -0.008, 0.02]}>
              <sphereGeometry args={[0.005, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Eyeglasses Frame */}
          {glassesHex && (
            <group position={[0, 0.01, 0.16]}>
              <mesh position={[-0.08, 0, 0.01]}>
                <torusGeometry args={[0.055, 0.008, 4, 16]} />
                <meshStandardMaterial color={glassesHex} />
              </mesh>
              <mesh position={[0.08, 0, 0.01]}>
                <torusGeometry args={[0.055, 0.008, 4, 16]} />
                <meshStandardMaterial color={glassesHex} />
              </mesh>
              <mesh position={[0, 0, 0.01]}>
                <boxGeometry args={[0.05, 0.01, 0.01]} />
                <meshStandardMaterial color={glassesHex} />
              </mesh>
            </group>
          )}
        </group>

        {/* F. Hair configurations */}
        <mesh position={[0, 0.81, -0.01]}>
          <boxGeometry args={[0.4, 0.16, 0.38]} />
          <meshStandardMaterial color={hairHex} roughness={0.6} />
        </mesh>

        {/* Ponytail extension */}
        {activeHair === 'hair_ponytail' && (
          <group>
            {/* Swinging tail */}
            <mesh name="hairExtension" castShadow position={[0.15, 0.83, -0.16]} rotation={[0.2, 0.35, -0.2]}>
              <boxGeometry args={[0.08, 0.24, 0.08]} />
              <meshStandardMaterial color={hairHex} roughness={0.6} />
            </mesh>
            {/* Red bow spheres */}
            <mesh position={[0.13, 0.88, -0.13]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
            {/* Tiny hair barrette side clips */}
            <group position={[-0.14, 0.83, 0.09]} rotation={[0.2, 0, -0.4]}>
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[0.04, 0.01, 0.01]} />
                <meshBasicMaterial color="#ec4899" />
              </mesh>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.04, 0.01, 0.01]} />
                <meshBasicMaterial color="#fbbf24" />
              </mesh>
            </group>
          </group>
        )}

        {/* Cute bob cuts */}
        {activeHair === 'hair_bob' && (
          <group>
            <mesh castShadow position={[-0.19, 0.72, 0.05]}>
              <boxGeometry args={[0.03, 0.2, 0.2]} />
              <meshStandardMaterial color={hairHex} />
            </mesh>
            <mesh castShadow position={[0.19, 0.72, 0.05]}>
              <boxGeometry args={[0.03, 0.2, 0.2]} />
              <meshStandardMaterial color={hairHex} />
            </mesh>
          </group>
        )}

        {/* Twintails */}
        {activeHair === 'hair_twintails' && (
          <group>
            <mesh castShadow position={[-0.19, 0.74, -0.05]} rotation={[0, 0, 0.4]}>
              <cylinderGeometry args={[0.03, 0.012, 0.22, 8]} />
              <meshStandardMaterial color={hairHex} />
            </mesh>
            <mesh castShadow position={[0.19, 0.74, -0.05]} rotation={[0, 0, -0.4]}>
              <cylinderGeometry args={[0.03, 0.012, 0.22, 8]} />
              <meshStandardMaterial color={hairHex} />
            </mesh>
          </group>
        )}

        {/* Long cascading braids */}
        {activeHair === 'hair_long' && (
          <group>
            <mesh castShadow position={[-0.12, 0.62, -0.1]}>
              <cylinderGeometry args={[0.03, 0.02, 0.32, 8]} />
              <meshStandardMaterial color={hairHex} />
            </mesh>
            <mesh castShadow position={[0.12, 0.62, -0.1]}>
              <cylinderGeometry args={[0.03, 0.02, 0.32, 8]} />
              <meshStandardMaterial color={hairHex} />
            </mesh>
          </group>
        )}

        {/* Accessories clips */}
        {activeAccessory === 'tiara' && (
          <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 8, 0, 0]}>
            <torusGeometry args={[0.08, 0.009, 8, 16]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
          </mesh>
        )}
        {activeAccessory === 'barrettes_cute' && (
          <mesh position={[0, 0.92, 0.06]}>
            <octahedronGeometry args={[0.024]} />
            <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.6} />
          </mesh>
        )}

        {/* G. Backpack / Wings overlay */}
        {activeWings !== 'wings_fairy' && activeWings !== 'none' && (
          <group position={[0, 0.52, -0.15]}>
            <mesh castShadow>
              <boxGeometry args={[0.19, 0.22, 0.09]} />
              <meshStandardMaterial color={packColors.main} />
            </mesh>
            {activeWings === 'backpack_cat' && (
              <group position={[0, 0.11, 0]}>
                <mesh position={[-0.05, 0, 0.02]} rotation={[0, 0, 0.5]}>
                  <coneGeometry args={[0.025, 0.05, 4]} />
                  <meshStandardMaterial color={packColors.main} />
                </mesh>
                <mesh position={[0.05, 0, 0.02]} rotation={[0, 0, -0.5]}>
                  <coneGeometry args={[0.025, 0.05, 4]} />
                  <meshStandardMaterial color={packColors.main} />
                </mesh>
              </group>
            )}
            <mesh position={[-0.08, 0, 0.05]}>
              <boxGeometry args={[0.02, 0.18, 0.03]} />
              <meshStandardMaterial color={packColors.trim} />
            </mesh>
            <mesh position={[0.08, 0, 0.05]}>
              <boxGeometry args={[0.02, 0.18, 0.03]} />
              <meshStandardMaterial color={packColors.trim} />
            </mesh>
          </group>
        )}

        {/* Fairy wings */}
        {activeWings === 'wings_fairy' && (
          <group position={[0, 0.55, -0.1]}>
            {/* Left Upper Wing */}
            <mesh name="previewWingL" position={[-0.18, 0.08, 0]} rotation={[0, 0.4, -0.4]}>
              <boxGeometry args={[0.26, 0.14, 0.01]} />
              <meshStandardMaterial 
                color={packColors.main} 
                emissive={packColors.main} 
                emissiveIntensity={0.8} 
                transparent 
                opacity={0.7} 
              />
            </mesh>
            {/* Left Lower Wing */}
            <mesh name="previewWingL2" position={[-0.14, -0.06, 0.01]} rotation={[0, 0.35, -0.65]}>
              <boxGeometry args={[0.18, 0.1, 0.01]} />
              <meshStandardMaterial 
                color={packColors.trim} 
                emissive={packColors.trim} 
                emissiveIntensity={0.6} 
                transparent 
                opacity={0.65} 
              />
            </mesh>
            {/* Right Upper Wing */}
            <mesh name="previewWingR" position={[0.18, 0.08, 0]} rotation={[0, -0.4, 0.4]}>
              <boxGeometry args={[0.26, 0.14, 0.01]} />
              <meshStandardMaterial 
                color={packColors.main} 
                emissive={packColors.main} 
                emissiveIntensity={0.8} 
                transparent 
                opacity={0.7} 
              />
            </mesh>
            {/* Right Lower Wing */}
            <mesh name="previewWingR2" position={[0.14, -0.06, 0.01]} rotation={[0, -0.35, 0.65]}>
              <boxGeometry args={[0.18, 0.1, 0.01]} />
              <meshStandardMaterial 
                color={packColors.trim} 
                emissive={packColors.trim} 
                emissiveIntensity={0.6} 
                transparent 
                opacity={0.65} 
              />
            </mesh>
          </group>
        )}

        {/* Floating slowly spinning golden Torus Halo above head */}
        <mesh name="playerHalo" position={[0, 1.15, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.13, 0.012, 8, 24]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.5} roughness={0.1} />
        </mesh>

        {/* H. Equipped Weapons attachments */}
        <group ref={swordRef} position={[0.18, 0.4, 0.06]}>
          {weaponType === 'wooden_ruler' && (
            <group rotation={[0, 0, -Math.PI / 4]}>
              <mesh castShadow position={[0, 0.14, 0]}>
                <boxGeometry args={[0.04, 0.44, 0.015]} />
                <meshStandardMaterial color="#ea580c" roughness={0.6} />
              </mesh>
              <mesh position={[0.01, 0.14, 0.009]}>
                <boxGeometry args={[0.012, 0.38, 0.002]} />
                <meshStandardMaterial color="#451a03" />
              </mesh>
            </group>
          )}

          {weaponType === 'saber_steel' && (
            <group rotation={[0, 0, -Math.PI / 4]}>
              <mesh castShadow position={[0, 0.16, 0]}>
                <boxGeometry args={[0.045, 0.52, 0.015]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
              </mesh>
              <mesh position={[0, -0.1, 0]}>
                <boxGeometry args={[0.12, 0.024, 0.03]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.8} />
              </mesh>
              <mesh position={[0, -0.16, 0]}>
                <cylinderGeometry args={[0.016, 0.016, 0.1, 8]} />
                <meshStandardMaterial color="#1e293b" roughness={0.8} />
              </mesh>
            </group>
          )}

          {weaponType === 'wand_magic' && (
            <group rotation={[0, 0, -Math.PI / 4]}>
              <mesh castShadow position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.015, 0.018, 0.42, 8]} />
                <meshStandardMaterial color="#7c3aed" emissive="#6d28d9" emissiveIntensity={0.6} />
              </mesh>
              <mesh position={[0, 0.38, 0]}>
                <octahedronGeometry args={[0.055]} />
                <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={1.4} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0.28, 0]}>
                <boxGeometry args={[0.08, 0.02, 0.02]} />
                <meshStandardMaterial color="#bae6fd" />
              </mesh>
            </group>
          )}

          {weaponType === 'weapon_golden' && (
            <group rotation={[0, 0, -Math.PI / 4]}>
              <mesh castShadow position={[0, 0.18, 0]}>
                <boxGeometry args={[0.04, 0.6, 0.025]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} emissive="#f59e0b" emissiveIntensity={0.3} />
              </mesh>
              <mesh position={[0, -0.12, 0]}>
                <boxGeometry args={[0.14, 0.03, 0.04]} />
                <meshStandardMaterial color="#ea580c" metalness={0.8} />
              </mesh>
            </group>
          )}

          {weaponType === 'wand_cosmic' && (
            <group rotation={[0, 0, -Math.PI / 4]}>
              <mesh castShadow position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.015, 0.015, 0.42, 8]} />
                <meshStandardMaterial color="#0284c7" />
              </mesh>
              <mesh position={[0, 0.38, 0]} rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[0.08, 0.08, 0.03]} />
                <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={1.0} />
              </mesh>
            </group>
          )}
        </group>

      </group>

      {/* Magic VFX Emitters */}
      <FireballVFX 
        active={skillTriggered && activeSpell === 'fireball'} 
        startPos={pos}
        direction={activeSpellDirection}
      />
      <ShieldVFX 
        active={skillCooldowns.shield} 
        playerPos={pos}
      />
      <HealVFX 
        active={skillTriggered && activeSpell === 'heal'} 
        playerPos={pos}
      />
      <IceVFX 
        active={skillTriggered && activeSpell === 'ice'} 
        playerPos={pos}
      />

    </group>
  );
}
