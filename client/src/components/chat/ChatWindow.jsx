import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles } from 'lucide-react';
import ChatMessage from './ChatMessage';
import TypingIndicator from '../ui/TypingIndicator';
import WaveAnimation from '../ui/WaveAnimation';
import { useApp } from '../../context/AppContext';
import useChat from '../../hooks/useChat';

const ChatWindow = ({ onSpeak }) => {
  const { state, dispatch } = useApp();
  const { deleteMessage, regenerate, toggleFavorite, editAndResend } = useChat();
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.messages, state.isProcessing]);

  const handleRegenerate = async (messageId) => {
    const msgIndex = state.messages.findIndex(m => m.id === messageId);
    if (msgIndex > 0) {
      const userMsg = state.messages[msgIndex - 1];
      if (userMsg?.role === 'user') {
        editAndResend(userMsg.id, userMsg.content);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto py-4"
      >
        <AnimatePresence mode="wait">
          {state.messages.length === 0 && !state.isProcessing ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center px-4"
            >
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-cyan-500/30 mb-6">
                  <Bot className="w-10 h-10 text-white" />
                </div>
              </motion.div>
              <h2 className="text-2xl font-bold text-gradient mb-2">JARVIS AI Assistant</h2>
              <p className="text-sm text-gray-500 text-center max-w-md mb-8">
                Your premium AI assistant. Ask me anything — I'll help you with code, writing, research, and more.
              </p>
              <div className="grid grid-cols-2 gap-3 max-w-md w-full">
                {[
                  { text: 'Write a Python script', icon: '🐍' },
                  { text: 'Explain quantum computing', icon: '⚛️' },
                  { text: 'Help me debug', icon: '🐛' },
                  { text: 'Write a poem', icon: '📝' },
                ].map((suggestion) => (
                  <button
                    key={suggestion.text}
                    onClick={() => {
                      const event = new CustomEvent('jarvis-suggest', { detail: suggestion.text });
                      window.dispatchEvent(event);
                    }}
                    className="glass rounded-xl px-3 py-2.5 text-xs text-gray-300 hover:border-cyan-500/30 hover:text-cyan-300 transition-all text-left"
                  >
                    <span className="mr-1.5">{suggestion.icon}</span>
                    {suggestion.text}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="messages"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {state.messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  onDelete={deleteMessage}
                  onRegenerate={() => handleRegenerate(msg.id)}
                  onToggleFavorite={toggleFavorite}
                  onEdit={editAndResend}
                />
              ))}
              {state.isProcessing && <TypingIndicator />}
              {state.isSpeaking && (
                <div className="flex items-center justify-center py-2">
                  <WaveAnimation isActive={true} />
                </div>
              )}
              <div ref={messagesEndRef} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ChatWindow;
