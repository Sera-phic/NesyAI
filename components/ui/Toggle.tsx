/**
 * Toggle
 * Reusable switch. UI only — keeps local visual state, no persistence.
 */

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface ToggleProps {
  defaultOn?: boolean;
}

export default function Toggle({ defaultOn = false }: ToggleProps) {
  const [on, setOn] = useState(defaultOn);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn((v) => !v)}
      className={
        'relative h-6 w-11 shrink-0 rounded-full transition-colors ' +
        (on ? 'bg-nesy-positive' : 'bg-nesy-bg/60 ring-1 ring-nesy-accent/40')
      }
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ' +
          (on ? 'right-0.5' : 'left-0.5')
        }
      />
    </button>
  );
}
