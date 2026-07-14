import React from 'react';
import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';

const TypingIndicator = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex items-start gap-3 px-4 py-3"
    >
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="glass rounded-2xl rounded-tl-none px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="text-cyan-400 text-sm font-medium">JARVIS</span>
          <span className="text-[10px] text-gray-500">thinking</span>
        </div>
        <div className="flex items-center gap-1.5 mt-2">
          <span className="thinking-dot w-2 h-2 rounded-full bg-cyan-400 inline-block" />
          <span className="thinking-dot w-2 h-2 rounded-full bg-cyan-400 inline-block" />
          <span className="thinking-dot w-2 h-2 rounded-full bg-cyan-400 inline-block" />
        </div>
      </div>
    </motion.div>
  );
};

export default TypingIndicator;
