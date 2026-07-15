/**
 * Placeholder Avatar Component
 * Used when the Ready Player Me model is not yet available
 */

'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Sphere, Torus } from '@react-three/drei';
import { useAvatarStore } from '@/store/avatar-store';
import { motion } from 'framer-motion';
import { COLORS, ANIMATION } from '@/lib/constants';
import * as THREE from 'three';

/**
 * Placeholder 3D Character
 * Simple geometric representation of a head
 */
function PlaceholderCharacter() {
  const headRef = useRef<THREE.Mesh>(null);
  const { animationState, audioAmplitude } = useAvatarStore();
  
  useFrame((state) => {
    if (!headRef.current) return;
    
    const time = state.clock.getElapsedTime();
    
    if (animationState === 'idle') {
      // Gentle bobbing
      headRef.current.position.y = Math.sin(time * 0.5) * 0.1;
      headRef.current.rotation.y = Math.sin(time * 0.3) * 0.1;
    } else if (animationState === 'speaking') {
      // More active movement
      headRef.current.position.y = Math.sin(time * 2) * 0.15;
      headRef.current.rotation.y = Math.sin(time * 3) * audioAmplitude * 0.2;
      headRef.current.rotation.z = Math.sin(time * 2.5) * audioAmplitude * 0.1;
      headRef.current.scale.setScalar(1 + audioAmplitude * 0.05);
    }
  });
  
  return (
    <group position={[0, 0, 0]}>
      {/* Head */}
      <Sphere ref={headRef} args={[1, 32, 32]} position={[0, 0.5, 0]}>
        <meshStandardMaterial
          color={COLORS.PRIMARY_ACCENT}
          metalness={0.2}
          roughness={0.8}
        />
      </Sphere>
      
      {/* Eyes */}
      <Sphere args={[0.15, 16, 16]} position={[-0.3, 0.7, 0.8]}>
        <meshStandardMaterial color={COLORS.LIGHT_SURFACE} />
      </Sphere>
      <Sphere args={[0.15, 16, 16]} position={[0.3, 0.7, 0.8]}>
        <meshStandardMaterial color={COLORS.LIGHT_SURFACE} />
      </Sphere>
      
      {/* Pupils */}
      <Sphere args={[0.08, 16, 16]} position={[-0.3, 0.7, 0.9]}>
        <meshStandardMaterial color={COLORS.BACKGROUND_DARK} />
      </Sphere>
      <Sphere args={[0.08, 16, 16]} position={[0.3, 0.7, 0.9]}>
        <meshStandardMaterial color={COLORS.BACKGROUND_DARK} />
      </Sphere>
      
      {/* Mouth (torus for a smile) */}
      <Torus
        args={[0.25, 0.05, 8, 16]}
        position={[0, 0.2, 0.8]}
        rotation={[Math.PI, 0, 0]}
      >
        <meshStandardMaterial color={COLORS.CALM_POSITIVE} />
      </Torus>
      
      {/* Body (simple cylinder) */}
      <mesh position={[0, -1, 0]}>
        <cylinderGeometry args={[0.8, 1, 1.5, 32]} />
        <meshStandardMaterial
          color={COLORS.PRIMARY_ACCENT}
          metalness={0.2}
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

/**
 * Scene with lighting
 */
function Scene() {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />
      
      <ambientLight intensity={0.6} color={COLORS.LIGHT_SURFACE} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={0.8}
        color={COLORS.CALM_POSITIVE}
      />
      <directionalLight
        position={[-5, 3, -5]}
        intensity={0.4}
        color={COLORS.PRIMARY_ACCENT}
      />
      
      <PlaceholderCharacter />
    </>
  );
}

/**
 * Main Placeholder Avatar Component
 */
export default function PlaceholderAvatar() {
  const { position } = useAvatarStore();
  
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
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        filter: 'drop-shadow(0 10px 30px rgba(59, 90, 128, 0.3))',
      }}
    >
      <div className="absolute top-4 left-4 bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-lg text-sm backdrop-blur-sm">
        Using placeholder - Add your Ready Player Me avatar
      </div>
      
      <Canvas
        style={{
          width: '100%',
          height: '100%',
          background: 'transparent',
        }}
        gl={{ alpha: true, antialias: true }}
      >
        <Scene />
      </Canvas>
    </motion.div>
  );
}
