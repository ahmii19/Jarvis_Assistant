import React from 'react';
import { motion } from 'framer-motion';

const WaveAnimation = ({ isActive = false }) => {
  if (!isActive) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex items-center justify-center gap-[3px] h-8 px-4"
      aria-label="Speaking"
    >
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <motion.div
          key={i}
          className="wave-bar w-[3px] bg-gradient-to-t from-cyan-500 to-blue-500 rounded-full"
          style={{ height: '8px', minHeight: '4px' }}
          animate={{
            height: ['8px', '24px', '8px'],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.1,
            ease: 'easeInOut',
          }}
        />
      ))}
    </motion.div>
  );
};

export default WaveAnimation;
