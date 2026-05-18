import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameState } from '../context/GameStateContext';

export default function NPCController({ playerPos, onOpenDialog }) {
  const { quests, updateQuestProgress, notify } = useGameState();
  const npcRef = useRef();
  const staffOrbRef = useRef();

  const [inRange, setInRange] = useState(false);

  // Position of the Principal Merlin NPC: near starting point (x: 4, z: 4)
  const npcPosition = { x: 4, y: 0.5, z: 4 };

  useFrame((state, delta) => {
    if (!npcRef.current) return;
    
    // 1. GENTLE BOBBING ANIMATION (Sine wave)
    const time = state.clock.elapsedTime;
    npcRef.current.position.y = npcPosition.y + Math.sin(time * 2.0) * 0.08;
    npcRef.current.rotation.y = time * 0.25; // Gentle rotation

    // 2. STAFF CRYSTAL PULSE
    if (staffOrbRef.current) {
      staffOrbRef.current.intensity = 1.0 + Math.sin(time * 4) * 0.4;
    }

    // 3. DISTANCE CALCULATION
    const dx = playerPos.x - npcPosition.x;
    const dz = playerPos.z - npcPosition.z;
    const distance = Math.sqrt(dx*dx + dz*dz);
    
    const wasInRange = inRange;
    const nowInRange = distance < 2.5;

    if (nowInRange !== wasInRange) {
      setInRange(nowInRange);
    }
  });

  // Dialogue tree selector based on academy quest milestones
  const handleTalk = () => {
    const talkWizardQuest = quests.find(q => q.id === 'talk_wizard');
    const rescuePrinceQuest = quests.find(q => q.id === 'rescue_prince');
    const magicStonesQuest = quests.find(q => q.id === 'magic_stones');

    let script = [];

    if (talkWizardQuest && talkWizardQuest.status === 'active') {
      script = [
        {
          speaker: 'Principal Merlin',
          text: 'Greetings, brave Chibi Apprentice! The Magic Academy is in grave danger! The ancient Flame Dragon has broken loose in the Dungeon, and translucent Hallway Ghosts are marching through our school corridors.',
          options: [{ text: 'How can I help, Headmaster?', next: 1 }]
        },
        {
          speaker: 'Principal Merlin',
          text: 'I must ask you to prove your magic growth. Vanquish 3 translucent Hallway Ghosts patrolling the library to open the pathway to the dungeon. Will you accept this magic trial?',
          options: [
            { 
              text: 'I accept! (Start Homework)', 
              action: () => {
                updateQuestProgress('talk_wizard'); // Completes talk, unlocks ghosts
              } 
            }
          ]
        }
      ];
    } else if (rescuePrinceQuest && rescuePrinceQuest.status === 'active') {
      script = [
        {
          speaker: 'Principal Merlin',
          text: `Cleanse the 3 Hallway Ghosts guarding the library corridors! You have vanquished (${rescuePrinceQuest.progress}/3). Keep fighting, apprentice! Swing your Ruler Saber [1] or shoot magic Fireballs [2]!`,
          options: [{ text: 'I am on it!', action: () => {} }]
        }
      ];
    } else if (rescuePrinceQuest && rescuePrinceQuest.status === 'completed' && magicStonesQuest && magicStonesQuest.status === 'locked') {
      script = [
        {
          speaker: 'Principal Merlin',
          text: 'Marvelous! You have cleared the hallway corridors. However, the Dungeon gate is locked by an academy seal. You must collect 5 Magic Spell Crystals scattered around the campus grounds!',
          options: [
            { 
              text: 'I will gather the spell crystals!', 
              action: () => {
                updateQuestProgress('rescue_prince', 0); 
              }
            }
          ]
        }
      ];
    } else if (magicStonesQuest && magicStonesQuest.status === 'active') {
      script = [
        {
          speaker: 'Principal Merlin',
          text: `Find 5 glowing purple spell crystals around the south-east lawn area. Progress: (${magicStonesQuest.progress}/5).`,
          options: [{ text: 'I will find them!', action: () => {} }]
        }
      ];
    } else {
      script = [
        {
          speaker: 'Principal Merlin',
          text: 'May the magic of Eldoria protect you on your journey, apprentice! Proceed into the Dungeon (glowing red portal in the north-west) once you are ready to face the Flame Dragon!',
          options: [{ text: 'Thank you, Principal Merlin!', action: () => {} }]
        }
      ];
    }

    onOpenDialog(script);
  };

  return (
    <group>
      {/* 3D NPC Principal Merlin procedural mesh */}
      <group ref={npcRef} position={[npcPosition.x, npcPosition.y, npcPosition.z]}>
        
        {/* Robe (blue cylinder) */}
        <mesh castShadow position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.2, 0.4, 0.9, 10]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.7} />
        </mesh>

        {/* Wizard Beard */}
        <mesh position={[0, 0.65, 0.12]}>
          <coneGeometry args={[0.1, 0.4, 6]} rotation={[0.1, 0, 0]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 0.98, 0]} castShadow>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.8} />
        </mesh>

        {/* Wizard hat */}
        <mesh position={[0, 1.25, 0]} castShadow>
          <coneGeometry args={[0.22, 0.6, 10]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.5} />
        </mesh>

        {/* Magic Staff */}
        <group position={[0.3, 0.4, 0.2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.03, 0.03, 1.4, 6]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <dodecahedronGeometry args={[0.09, 0]} />
            <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={1.5} />
          </mesh>
          <pointLight 
            ref={staffOrbRef} 
            color="#fbbf24" 
            intensity={1.2} 
            distance={4} 
            position={[0, 0.72, 0]} 
          />
        </group>

        {/* Floating star sparks */}
        <mesh position={[0, 1.7, 0]}>
          <octahedronGeometry args={[0.05, 0]} />
          <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Floating 2D Interaction Trigger plane */}
      {inRange && (
        <HtmlBillboard position={npcPosition} onTalk={handleTalk} />
      )}
    </group>
  );
}

function HtmlBillboard({ position, onTalk }) {
  return (
    <group position={[position.x, position.y + 1.8, position.z]}>
      <mesh>
        <boxGeometry args={[0.5, 0.25, 0.02]} />
        <meshBasicMaterial color="#ea580c" />
      </mesh>
      <mesh scale={[1.1, 1.1, 1]}>
        <ringGeometry args={[0.3, 0.35, 16]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.6} />
      </mesh>
      <pointLight color="#fbbf24" intensity={0.5} distance={2} />
      
      <mesh 
        onClick={onTalk}
        visible={false}
      >
        <sphereGeometry args={[1.5]} />
      </mesh>
    </group>
  );
}
