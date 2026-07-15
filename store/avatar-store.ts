/**
 * Avatar State Management
 * Zustand store for avatar position and animation state
 */

import { create } from 'zustand';

export type AvatarPosition = 'center' | 'top-right';
export type AnimationState = 'idle' | 'speaking';

interface AvatarState {
  position: AvatarPosition;
  animationState: AnimationState;
  audioAmplitude: number; // 0-1, drives speaking animation
  setPosition: (position: AvatarPosition) => void;
  setAnimationState: (state: AnimationState) => void;
  setAudioAmplitude: (amplitude: number) => void;
}

export const useAvatarStore = create<AvatarState>((set) => ({
  position: 'center',
  animationState: 'idle',
  audioAmplitude: 0,
  
  setPosition: (position) => set({ position }),
  setAnimationState: (state) => set({ animationState: state }),
  setAudioAmplitude: (amplitude) => set({ audioAmplitude: amplitude }),
}));
