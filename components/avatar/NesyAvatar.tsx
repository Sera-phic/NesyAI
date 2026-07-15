/**
 * NeSy 3D Avatar Component
 * Renders a Ready Player Me avatar with idle and speaking animations
 */

'use client';

import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useAvatarStore } from '@/store/avatar-store';
import { motion } from 'framer-motion';
import { COLORS, ANIMATION } from '@/lib/constants';
import * as THREE from 'three';

/**
 * Avatar Model Component
 * Loads and animates the Ready Player Me GLB model
 */
function AvatarModel() {
  const groupRef = useRef<THREE.Group>(null);
  const { animationState, audioAmplitude } = useAvatarStore();
  
  // Load the Ready Player Me model
  // For now, we'll use a placeholder - you'll replace this with your actual RPM model
  const gltf = useLoader(GLTFLoader, '/models/nesy-avatar.glb');
  
  // Animation loop
  useFrame((state) => {
    if (!groupRef.current) return;
    
    const time = state.clock.getElapsedTime();
    
    if (animationState === 'idle') {
      // Subtle breathing animation
      groupRef.current.position.y = Math.sin(time * 0.5) * 0.02;
      
      // Gentle head rotation
      if (groupRef.current.children[0]) {
        groupRef.current.children[0].rotation.y = Math.sin(time * 0.3) * 0.05;
      }
    } else if (animationState === 'speaking') {
      // More dynamic movement when speaking
      groupRef.current.position.y = Math.sin(time * 2) * 0.05;
      
      // Head bob based on audio amplitude
      if (groupRef.current.children[0]) {
        const head = groupRef.current.children[0];
        
        head.rotation.y = Math.sin(time * 3) * audioAmplitude * 0.1;
        head.rotation.x = Math.sin(time * 2.5) * audioAmplitude * 0.05;
        
        // Tell TypeScript this object is a Mesh
        // Mouth animation will be added after the Ready Player Me model is finalized.
      }
    }
  });
  
  return (
    <group ref={groupRef}>
      <primitive object={gltf.scene} scale={1.5} />
    </group>
  );
}

/**
 * Scene Component
 * Sets up lighting and camera for the avatar
 */
function Scene() {
  return (
    <>
      {/* Camera */}
      <PerspectiveCamera makeDefault position={[0, 0, 3]} fov={50} />
      
      {/* Lighting */}
      <ambientLight intensity={0.6} color={COLORS.LIGHT_SURFACE} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={0.8}
        castShadow
        color={COLORS.CALM_POSITIVE}
      />
      <directionalLight
        position={[-5, 3, -5]}
        intensity={0.4}
        color={COLORS.PRIMARY_ACCENT}
      />
      
      {/* Avatar Model */}
      <AvatarModel />
      
      {/* Optional: OrbitControls for development (remove in production) */}
      {/* <OrbitControls enableZoom={false} enablePan={false} /> */}
    </>
  );
}

/**
 * Main NeSy Avatar Component
 * Wrapper with motion animations for position transitions
 */
export default function NesyAvatar() {
  const { position } = useAvatarStore();
  
  // Position variants for Framer Motion
  const variants = {
    center: {
      top: '50%',
      left: '50%',
      x: '-50%',
      y: '-50%',
      width: '600px',
      height: '600px',
      scale: 1,
    },
    'top-right': {
      top: '20px',
      right: '20px',
      x: '0%',
      y: '0%',
      width: '200px',
      height: '200px',
      scale: 0.4,
    },
  };
  
  return (
    <motion.div
      className="fixed z-10 pointer-events-none"
      initial="center"
      animate={position}
      variants={variants}
      transition={{
        duration: ANIMATION.AVATAR_TRANSITION / 1000,
        ease: [0.22, 1, 0.36, 1], // Custom easing for smooth transition
      }}
      style={{
        filter: 'drop-shadow(0 10px 30px rgba(59, 90, 128, 0.3))',
      }}
    >
      <Canvas
        style={{
          width: '100%',
          height: '100%',
          background: 'transparent',
        }}
        shadows
        gl={{ alpha: true, antialias: true }}
      >
        <Scene />
      </Canvas>
    </motion.div>
  );
}
