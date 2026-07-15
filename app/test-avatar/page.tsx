/**
 * Avatar Test Page
 * Demonstrates avatar states and transitions
 */

'use client';

import { useState } from 'react';
import SimpleAvatar from '@/components/avatar/SimpleAvatar';
import { useAvatarStore } from '@/store/avatar-store';
import { COLORS } from '@/lib/constants';

export default function TestAvatarPage() {
  const { position, animationState, audioAmplitude, setPosition, setAnimationState, setAudioAmplitude } =
    useAvatarStore();
  
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  
  // Simulate speaking with random amplitude
  const simulateSpeaking = () => {
    setAnimationState('speaking');
    setIsGeneratingAudio(true);
    
    const interval = setInterval(() => {
      setAudioAmplitude(Math.random() * 0.8 + 0.2);
    }, 100);
    
    setTimeout(() => {
      clearInterval(interval);
      setAnimationState('idle');
      setAudioAmplitude(0);
      setIsGeneratingAudio(false);
    }, 3000);
  };
  
  return (
    <div
      className="min-h-screen relative"
      style={{
        background: `linear-gradient(135deg, ${COLORS.BACKGROUND_DARK} 0%, #1a2940 100%)`,
      }}
    >
      {/* Avatar */}
      <SimpleAvatar />
      
      {/* Control Panel */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20">
        <div
          className="backdrop-blur-lg rounded-2xl p-6 shadow-2xl border"
          style={{
            background: `${COLORS.PRIMARY_ACCENT}33`,
            borderColor: `${COLORS.PRIMARY_ACCENT}66`,
          }}
        >
          <h2
            className="text-xl font-semibold mb-4 text-center"
            style={{ color: COLORS.LIGHT_SURFACE }}
          >
            Avatar Controls
          </h2>
          
          {/* Position Controls */}
          <div className="mb-4">
            <p className="text-sm mb-2" style={{ color: COLORS.SECONDARY_TEXT }}>
              Position
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPosition('center')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  position === 'center'
                    ? 'ring-2'
                    : 'opacity-60 hover:opacity-100'
                }`}
                style={{
                  background: COLORS.PRIMARY_ACCENT,
                  color: COLORS.LIGHT_SURFACE,
                }}
              >
                Center
              </button>
              <button
                onClick={() => setPosition('top-right')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  position === 'top-right'
                    ? 'ring-2'
                    : 'opacity-60 hover:opacity-100'
                }`}
                style={{
                  background: COLORS.PRIMARY_ACCENT,
                  color: COLORS.LIGHT_SURFACE,
                }}
              >
                Top Right
              </button>
            </div>
          </div>
          
          {/* Animation Controls */}
          <div className="mb-4">
            <p className="text-sm mb-2" style={{ color: COLORS.SECONDARY_TEXT }}>
              Animation
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setAnimationState('idle')}
                disabled={isGeneratingAudio}
                className={`px-4 py-2 rounded-lg transition-all ${
                  animationState === 'idle'
                    ? 'ring-2'
                    : 'opacity-60 hover:opacity-100'
                }`}
                style={{
                  background: COLORS.PRIMARY_ACCENT,
                  color: COLORS.LIGHT_SURFACE,
                }}
              >
                Idle
              </button>
              <button
                onClick={simulateSpeaking}
                disabled={isGeneratingAudio}
                className={`px-4 py-2 rounded-lg transition-all ${
                  animationState === 'speaking'
                    ? 'ring-2'
                    : 'opacity-60 hover:opacity-100'
                }`}
                style={{
                  background: COLORS.PRIMARY_ACCENT,
                  color: COLORS.LIGHT_SURFACE,
                }}
              >
                {isGeneratingAudio ? 'Speaking...' : 'Simulate Speaking'}
              </button>
            </div>
          </div>
          
          {/* Audio Amplitude Slider */}
          <div>
            <p className="text-sm mb-2" style={{ color: COLORS.SECONDARY_TEXT }}>
              Audio Amplitude: {audioAmplitude.toFixed(2)}
            </p>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={audioAmplitude}
              onChange={(e) => setAudioAmplitude(parseFloat(e.target.value))}
              disabled={isGeneratingAudio}
              className="w-full"
              style={{
                accentColor: COLORS.CALM_POSITIVE,
              }}
            />
          </div>
        </div>
      </div>
      
      {/* Instructions */}
      <div className="fixed top-8 left-8 max-w-md z-20">
        <div
          className="backdrop-blur-lg rounded-2xl p-6 shadow-2xl border"
          style={{
            background: `${COLORS.PRIMARY_ACCENT}33`,
            borderColor: `${COLORS.PRIMARY_ACCENT}66`,
          }}
        >
          <h1
            className="text-2xl font-bold mb-4"
            style={{ color: COLORS.LIGHT_SURFACE }}
          >
            NeSy Avatar Test
          </h1>
          <div
            className="text-sm space-y-2"
            style={{ color: COLORS.SECONDARY_TEXT }}
          >
            <p>✅ Position: {position}</p>
            <p>✅ Animation: {animationState}</p>
            <p>✅ Amplitude: {audioAmplitude.toFixed(2)}</p>
            <p className="mt-4 pt-4 border-t" style={{ borderColor: COLORS.PRIMARY_ACCENT }}>
              Use the controls below to test avatar transitions and animations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
