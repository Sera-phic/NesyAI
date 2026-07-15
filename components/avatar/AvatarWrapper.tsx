/**
 * Avatar Wrapper Component
 * Attempts to load Ready Player Me avatar, falls back to placeholder
 */

'use client';

import { Suspense, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import PlaceholderAvatar from './PlaceholderAvatar';

// Dynamically import avatar components (client-side only)
const NesyAvatar = dynamic(() => import('./NesyAvatar'), {
  ssr: false,
  loading: () => <PlaceholderAvatar />,
});

/**
 * Error Boundary for Avatar
 */
function AvatarErrorBoundary({ children }: { children: React.ReactNode }) {
  const [hasError, setHasError] = useState(false);
  
  useEffect(() => {
    const handleError = () => setHasError(true);
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);
  
  if (hasError) {
    console.warn('Failed to load 3D avatar, using placeholder');
    return <PlaceholderAvatar />;
  }
  
  return <>{children}</>;
}

/**
 * Main Avatar Wrapper
 * Checks if model exists, otherwise uses placeholder
 */
export default function AvatarWrapper() {
  const [useRealAvatar, setUseRealAvatar] = useState(false);
  
  useEffect(() => {
    // Check if the Ready Player Me model file exists
    fetch('/models/nesy-avatar.glb', { method: 'HEAD' })
      .then((response) => {
        if (response.ok) {
          setUseRealAvatar(true);
        } else {
          console.info(
            'Ready Player Me avatar not found at /models/nesy-avatar.glb\n' +
            'Using placeholder avatar. See public/models/README.md for setup instructions.'
          );
        }
      })
      .catch(() => {
        console.info('Using placeholder avatar');
      });
  }, []);
  
  return (
    <AvatarErrorBoundary>
      <Suspense fallback={<PlaceholderAvatar />}>
        {useRealAvatar ? <NesyAvatar /> : <PlaceholderAvatar />}
      </Suspense>
    </AvatarErrorBoundary>
  );
}
