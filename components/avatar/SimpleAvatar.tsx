/**
 * Simple 2D Avatar Component
 * CSS/SVG-based avatar that works without WebGL
 * Temporary solution until React Three Fiber compatibility is resolved
 */

'use client';

import { useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useAvatarStore } from '@/store/avatar-store';
import { COLORS, ANIMATION } from '@/lib/constants';

export default function SimpleAvatar() {
  const { position, animationState, audioAmplitude } = useAvatarStore();
  const controls = useAnimation();
  const mouthRef = useRef<SVGEllipseElement>(null);
  
  // Position variants
  const variants = {
    center: {
      top: '50%',
      left: '50%',
      x: '-50%',
      y: '-50%',
      scale: 1,
    },
    'top-right': {
      top: '20px',
      right: '20px',
      x: '0%',
      y: '0%',
      scale: 0.4,
    },
  };
  
  // Animate based on state
  useEffect(() => {
    if (animationState === 'idle') {
      controls.start({
        y: [0, -5, 0],
        transition: {
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        },
      });
    } else if (animationState === 'speaking') {
      controls.start({
        y: [0, -10, 0, -8, 0],
        transition: {
          duration: 0.5,
          repeat: Infinity,
          ease: 'easeInOut',
        },
      });
    }
  }, [animationState, controls]);
  
  // Animate mouth based on audio amplitude
  useEffect(() => {
    if (mouthRef.current && animationState === 'speaking') {
      const interval = setInterval(() => {
        if (mouthRef.current) {
          const baseHeight = 8;
          const newHeight = baseHeight + audioAmplitude * 15;
          mouthRef.current.setAttribute('ry', String(newHeight));
        }
      }, 50);
      
      return () => clearInterval(interval);
    } else if (mouthRef.current) {
      mouthRef.current.setAttribute('ry', '8');
    }
  }, [animationState, audioAmplitude]);
  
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
    >
      <motion.div
        animate={controls}
        className="relative"
        style={{
          width: '300px',
          height: '300px',
          filter: 'drop-shadow(0 10px 30px rgba(59, 90, 128, 0.3))',
        }}
      >
        {/* SVG Avatar */}
        <svg
          viewBox="0 0 200 200"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Gradient definitions */}
          <defs>
            <linearGradient id="headGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.PRIMARY_ACCENT} />
              <stop offset="100%" stopColor="#2a4560" />
            </linearGradient>
            <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.PRIMARY_ACCENT} />
              <stop offset="100%" stopColor="#1e3550" />
            </linearGradient>
            <radialGradient id="eyeGradient">
              <stop offset="0%" stopColor={COLORS.LIGHT_SURFACE} />
              <stop offset="100%" stopColor="#b8c9dc" />
            </radialGradient>
          </defs>
          
          {/* Body */}
          <ellipse
            cx="100"
            cy="160"
            rx="60"
            ry="40"
            fill="url(#bodyGradient)"
          />
          
          {/* Head */}
          <circle
            cx="100"
            cy="80"
            r="50"
            fill="url(#headGradient)"
          />
          
          {/* Left Eye */}
          <circle
            cx="80"
            cy="70"
            r="12"
            fill="url(#eyeGradient)"
          />
          <circle
            cx="82"
            cy="70"
            r="6"
            fill={COLORS.BACKGROUND_DARK}
          >
            {/* Blink animation */}
            {animationState === 'idle' && (
              <animate
                attributeName="r"
                values="6;6;0;6"
                dur="4s"
                repeatCount="indefinite"
              />
            )}
          </circle>
          
          {/* Right Eye */}
          <circle
            cx="120"
            cy="70"
            r="12"
            fill="url(#eyeGradient)"
          />
          <circle
            cx="122"
            cy="70"
            r="6"
            fill={COLORS.BACKGROUND_DARK}
          >
            {/* Blink animation */}
            {animationState === 'idle' && (
              <animate
                attributeName="r"
                values="6;6;0;6"
                dur="4s"
                repeatCount="indefinite"
              />
            )}
          </circle>
          
          {/* Smile */}
          <ellipse
            ref={mouthRef}
            cx="100"
            cy="95"
            rx="20"
            ry="8"
            fill={COLORS.CALM_POSITIVE}
          />
          
          {/* Decorative elements */}
          <circle
            cx="60"
            cy="60"
            r="8"
            fill={COLORS.CALM_POSITIVE}
            opacity="0.3"
          />
          <circle
            cx="140"
            cy="60"
            r="8"
            fill={COLORS.CALM_POSITIVE}
            opacity="0.3"
          />
        </svg>
        
        {/* Name tag */}
        {position === 'top-right' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-medium whitespace-nowrap px-3 py-1 rounded-full"
            style={{
              background: `${COLORS.PRIMARY_ACCENT}99`,
              color: COLORS.LIGHT_SURFACE,
              backdropFilter: 'blur(10px)',
            }}
          >
            NeSy
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
