import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Mic, MicOff, StopCircle } from 'lucide-react';

const ChatInput = ({ onSend, onStartListening, onStopListening, disabled, isListening }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  }, [input]);

  useEffect(() => {
    if (!disabled && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  const handleSubmit = () => {
    if (!input.trim() || disabled) return;
    onSend(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleMicClick = async () => {
    if (isListening) {
      onStopListening();
      return;
    }
    try {
      const text = await onStartListening();
      if (text) {
        setInput(text);
      }
    } catch { }
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="border-t border-[#2a2a5e]/30 px-4 py-3"
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex items-end gap-2 glass rounded-2xl px-3 py-2 border border-[#2a2a5e]/50 focus-within:border-cyan-500/50 focus-within:shadow-lg focus-within:shadow-cyan-500/10 transition-all duration-300">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message JARVIS..."
            rows={1}
            disabled={disabled}
            className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-500 resize-none max-h-[150px] py-1.5 px-1 outline-none"
            aria-label="Message input"
          />

          <div className="flex items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleMicClick}
              disabled={disabled && !isListening}
              className={`p-2 rounded-xl transition-all ${
                isListening
                  ? 'bg-red-500/20 text-red-400 shadow-lg shadow-red-500/20'
                  : 'hover:bg-white/5 text-gray-400 hover:text-cyan-400'
              }`}
              aria-label={isListening ? 'Stop recording' : 'Start recording'}
            >
              {isListening ? <StopCircle className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              disabled={!input.trim() || disabled}
              className={`p-2 rounded-xl transition-all ${
                input.trim() && !disabled
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                  : 'bg-white/5 text-gray-500'
              }`}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
        <p className="text-[10px] text-gray-600 text-center mt-1.5">
          Enter to send · Shift+Enter new line · Mic for voice input
        </p>
      </div>
    </motion.div>
  );
};

export default ChatInput;
