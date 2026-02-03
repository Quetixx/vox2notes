'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface VoiceVisualizerProps {
  isActive: boolean;
  audioLevel: number;
}

export function VoiceVisualizer({ isActive, audioLevel }: VoiceVisualizerProps) {
  const bars = useMemo(() => Array.from({ length: 32 }), []);
  
  return (
    <div className="flex items-center justify-center gap-[3px] h-16">
      {bars.map((_, index) => {
        // Create wave-like effect based on position
        const centerDistance = Math.abs(index - 15.5) / 15.5;
        const baseHeight = isActive ? 8 + (1 - centerDistance) * audioLevel * 48 : 4;
        const delay = index * 0.02;
        
        return (
          <motion.div
            key={index}
            className="w-[3px] rounded-full"
            style={{
              background: isActive 
                ? `linear-gradient(180deg, var(--ember) 0%, var(--ember-glow) 100%)`
                : 'var(--slate-dark)',
            }}
            initial={{ height: 4 }}
            animate={{
              height: baseHeight,
              opacity: isActive ? 0.6 + audioLevel * 0.4 : 0.3,
            }}
            transition={{
              duration: 0.1,
              delay: isActive ? delay : 0,
              ease: 'easeOut',
            }}
          />
        );
      })}
    </div>
  );
}

// Pulsing recording indicator
export function RecordingPulse({ isActive }: { isActive: boolean }) {
  return (
    <div className="relative flex items-center justify-center">
      {/* Outer ripples */}
      {isActive && (
        <>
          <motion.div
            className="absolute w-24 h-24 rounded-full border-2 border-ember"
            initial={{ scale: 0.8, opacity: 1 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
          <motion.div
            className="absolute w-24 h-24 rounded-full border-2 border-ember"
            initial={{ scale: 0.8, opacity: 1 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeOut',
              delay: 0.5,
            }}
          />
          <motion.div
            className="absolute w-24 h-24 rounded-full border-2 border-ember"
            initial={{ scale: 0.8, opacity: 1 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeOut',
              delay: 1,
            }}
          />
        </>
      )}
      
      {/* Core circle */}
      <motion.div
        className="w-24 h-24 rounded-full flex items-center justify-center"
        style={{
          background: isActive 
            ? 'linear-gradient(135deg, var(--ember) 0%, #ff4500 100%)'
            : 'var(--slate-dark)',
        }}
        animate={isActive ? {
          scale: [1, 1.05, 1],
          boxShadow: [
            '0 0 0 0 rgba(255, 107, 53, 0.4)',
            '0 0 30px 10px rgba(255, 107, 53, 0.2)',
            '0 0 0 0 rgba(255, 107, 53, 0.4)',
          ],
        } : {}}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <motion.div
          className="w-6 h-6 rounded"
          style={{
            background: 'var(--frost)',
          }}
          animate={isActive ? { 
            borderRadius: ['25%', '50%', '25%'],
          } : { borderRadius: '25%' }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />
      </motion.div>
    </div>
  );
}
