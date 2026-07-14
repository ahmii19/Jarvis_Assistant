import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Menu, Settings, Cpu, Wifi, WifiOff, Mic, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const Header = ({ onToggleSidebar }) => {
  const { state, dispatch } = useApp();

  const statusColors = {
    online: 'text-green-400 bg-green-500/10 border-green-500/30',
    offline: 'text-red-400 bg-red-500/10 border-red-500/30',
    checking: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  };

  const statusLabels = {
    online: 'Online',
    offline: 'Offline',
    checking: 'Checking...',
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="h-14 glass border-b border-[#2a2a5e]/50 flex items-center justify-between px-4 shrink-0 z-10"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-cyan-400"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-gradient">JARVIS</h1>
            <p className="text-[10px] text-gray-500">AI Assistant</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] ${statusColors[state.serverStatus]}`}>
          {state.serverStatus === 'online' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {statusLabels[state.serverStatus]}
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-[11px]">
          <Cpu className="w-3 h-3" />
          Gemini 2.0 Flash
        </div>

        {state.isListening && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-green-500/30 bg-green-500/10 text-green-400 text-[11px]">
            <Mic className="w-3 h-3" />
            Listening
          </div>
        )}

        {state.isSpeaking && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-[11px]">
            <Volume2 className="w-3 h-3" />
            Speaking
          </div>
        )}

        <button
          onClick={() => dispatch({ type: 'SET_SETTINGS_OPEN', payload: !state.settingsOpen })}
          className="p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-cyan-400"
          aria-label="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </motion.header>
  );
};

export default Header;
