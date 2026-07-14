import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, MessageSquare, Star, Settings, Volume2, Palette, Cpu, Info,
  Trash2, ChevronLeft, Mic, Music, Save
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatTime, truncateText } from '../../utils/helpers';

const menuItems = [
  { id: 'voice', label: 'Voice Settings', icon: Volume2 },
  { id: 'theme', label: 'Theme Settings', icon: Palette },
  { id: 'ai', label: 'AI Settings', icon: Cpu },
  { id: 'about', label: 'About JARVIS', icon: Info },
];

const Sidebar = () => {
  const { state, dispatch } = useApp();

  const handleNewChat = () => {
    dispatch({ type: 'CLEAR_CHAT' });
    dispatch({ type: 'SET_SESSION_ID', payload: 'session-' + Date.now() });
  };

  const handleSelectChat = (chatId) => {
    dispatch({ type: 'SET_CURRENT_CHAT_ID', payload: chatId });
  };

  const handleClearChat = () => {
    dispatch({ type: 'CLEAR_CHAT' });
    dispatch({ type: 'SET_SESSION_ID', payload: 'session-' + Date.now() });
    dispatch({ type: 'ADD_TOAST', payload: { type: 'info', message: 'Chat cleared' } });
  };

  const handleExportChat = () => {
    if (state.messages.length === 0) {
      dispatch({ type: 'ADD_TOAST', payload: { type: 'warning', message: 'No messages to export' } });
      return;
    }
    const data = JSON.stringify(state.messages, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jarvis-chat-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    dispatch({ type: 'ADD_TOAST', payload: { type: 'success', message: 'Chat exported' } });
  };

  const handleImportChat = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const messages = JSON.parse(event.target.result);
          if (Array.isArray(messages)) {
            dispatch({ type: 'SET_MESSAGES', payload: messages });
            dispatch({ type: 'ADD_TOAST', payload: { type: 'success', message: 'Chat imported' } });
          }
        } catch {
          dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: 'Invalid chat file' } });
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const sidebarVariants = {
    open: { x: 0, opacity: 1 },
    closed: { x: -280, opacity: 0 },
  };

  return (
    <AnimatePresence mode="wait">
      {state.sidebarOpen && (
        <motion.aside
          key="sidebar"
          initial="closed"
          animate="open"
          exit="closed"
          variants={sidebarVariants}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="w-64 glass border-r border-[#2a2a5e]/50 flex flex-col shrink-0 overflow-hidden z-20"
        >
          <div className="p-3 border-b border-[#2a2a5e]/30">
            <button
              onClick={handleNewChat}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-medium transition-all duration-200 shadow-lg shadow-cyan-500/20"
            >
              <Plus className="w-4 h-4" />
              New Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 px-2 py-2 font-semibold">Chat History</p>
            {state.messages.filter(m => m.role === 'user').slice(-10).reverse().map((msg) => (
              <button
                key={msg.id}
                onClick={() => {}}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left group"
              >
                <MessageSquare className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-300 truncate">{truncateText(msg.content, 35)}</p>
                  <p className="text-[10px] text-gray-600">{formatTime(msg.timestamp)}</p>
                </div>
                {msg.favorited && <Star className="w-3 h-3 text-yellow-400 shrink-0" />}
              </button>
            ))}
            {state.messages.filter(m => m.role === 'user').length === 0 && (
              <p className="text-xs text-gray-600 text-center py-4">No messages yet</p>
            )}
          </div>

          <div className="p-2 border-t border-[#2a2a5e]/30 space-y-0.5">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 px-2 py-1 font-semibold">Actions</p>

            <button
              onClick={handleExportChat}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-cyan-400 text-xs"
            >
              <Save className="w-3.5 h-3.5" />
              Export Chat
            </button>

            <button
              onClick={handleImportChat}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-cyan-400 text-xs"
            >
              <Music className="w-3.5 h-3.5" />
              Import Chat
            </button>

            <button
              onClick={handleClearChat}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors text-gray-400 hover:text-red-400 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          </div>

          <div className="p-2 border-t border-[#2a2a5e]/30 space-y-0.5">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 px-2 py-1 font-semibold">Settings</p>
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => dispatch({ type: 'SET_SETTINGS_VIEW', payload: item.id })}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-cyan-400 text-xs"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
