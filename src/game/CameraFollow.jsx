import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function CameraFollow({ playerPos }) {
  const cameraAngleX = useRef(0.0); // Yaw angle
  const cameraAngleY = useRef(0.4); // Pitch angle
  const cameraDistance = useRef(4.0); // Offset distance
  
  const targetCamPos = useRef(new THREE.Vector3());
  const currentCamPos = useRef(new THREE.Vector3());

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Rotate camera only on left-mouse-click dragging or touch swipes
      if (e.buttons === 1 || e.buttons === 2 || e.touches) {
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        
        // Simple drag factor
        cameraAngleX.current -= e.movementX * 0.005;
        cameraAngleY.current = THREE.MathUtils.clamp(
          cameraAngleY.current + e.movementY * 0.004,
          0.1, // Minimum elevation
          Math.PI / 3 // Maximum elevation (clamped to prevent flipping)
        );
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame((state, delta) => {
    if (!playerPos) return;

    // 1. Calculate desired camera position vector based on spherical coordinates
    const offset = new THREE.Vector3(
      Math.sin(cameraAngleX.current) * Math.cos(cameraAngleY.current),
      Math.sin(cameraAngleY.current),
      Math.cos(cameraAngleX.current) * Math.cos(cameraAngleY.current)
    ).multiplyScalar(cameraDistance.current);

    // Target position is player position plus computed offset vector
    targetCamPos.current.set(
      playerPos.x + offset.x,
      playerPos.y + offset.y + 0.8, // Lift target to chest level
      playerPos.z + offset.z
    );

    // Collision Preventer: prevent camera from slipping underneath terrain ground (y=0)
    if (targetCamPos.current.y < 0.6) {
      targetCamPos.current.y = 0.6;
    }

    // 2. Smoothly lerp/interpolate the camera position (Spring damping)
    const lerpSpeed = 7 * delta;
    state.camera.position.lerp(targetCamPos.current, THREE.MathUtils.clamp(lerpSpeed, 0, 1));

    // 3. Make camera look at player's torso chest
    state.camera.lookAt(playerPos.x, playerPos.y + 0.6, playerPos.z);
  });

  return null;
}
