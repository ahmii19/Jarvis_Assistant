import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Square, Download, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import useVoice from '../../hooks/useVoice';

const VoiceControl = ({ lastResponse }) => {
  const { state } = useApp();
  const { pauseSpeaking, resumeSpeaking, replaySpeaking, stopSpeaking, downloadAudio } = useVoice();

  if (!state.isSpeaking && !lastResponse) return null;

  return (
    <AnimatePresence>
      {(state.isSpeaking || lastResponse) && (
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30"
        >
          <div className="glass rounded-full px-4 py-2 border border-cyan-500/30 shadow-lg shadow-cyan-500/10 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-cyan-400" />
            <div className="flex items-center gap-1">
              {state.isSpeaking ? (
                <button onClick={pauseSpeaking} className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-gray-300 hover:text-cyan-400" aria-label="Pause">
                  <Pause className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button onClick={resumeSpeaking} className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-gray-300 hover:text-cyan-400" aria-label="Resume">
                  <Play className="w-3.5 h-3.5" />
                </button>
              )}
              <button onClick={replaySpeaking} className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-gray-300 hover:text-cyan-400" aria-label="Replay">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button onClick={stopSpeaking} className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-gray-300 hover:text-red-400" aria-label="Stop">
                <Square className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="w-px h-4 bg-[#2a2a5e]/50 mx-1" />
            <button
              onClick={() => lastResponse && downloadAudio(lastResponse)}
              className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-gray-300 hover:text-cyan-400"
              aria-label="Download"
              disabled={!lastResponse}
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] text-gray-500 ml-1">
              {state.isSpeaking ? 'Speaking...' : 'Paused'}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VoiceControl;
