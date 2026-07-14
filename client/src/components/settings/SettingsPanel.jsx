import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, Palette, Cpu, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import VoiceSettings from './VoiceSettings';

const ThemeSettings = () => (
  <div className="p-4">
    <p className="text-xs text-gray-400">Theme customization coming soon.</p>
  </div>
);

const AISettings = () => (
  <div className="p-4 space-y-4">
    <div className="glass rounded-xl p-4">
      <p className="text-xs font-medium text-gray-300 mb-2">AI Model</p>
      <p className="text-xs text-gray-400">Gemini 2.0 Flash</p>
    </div>
    <div className="glass rounded-xl p-4">
      <p className="text-xs font-medium text-gray-300 mb-2">Context Window</p>
      <p className="text-xs text-gray-400">Maintaining last 50 messages for context</p>
    </div>
  </div>
);

const About = () => (
  <div className="p-4 space-y-4">
    <div className="glass rounded-xl p-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mx-auto mb-3">
        <span className="text-2xl font-bold text-white">J</span>
      </div>
      <h3 className="text-sm font-bold text-white">JARVIS AI Assistant</h3>
      <p className="text-xs text-gray-500 mt-1">Version 1.0.0</p>
      <p className="text-xs text-gray-500 mt-3">
        Powered by Google Gemini API & ElevenLabs API
      </p>
      <div className="mt-4 flex justify-center gap-3">
        <span className="text-[10px] px-2 py-1 rounded bg-cyan-500/10 text-cyan-400">React</span>
        <span className="text-[10px] px-2 py-1 rounded bg-purple-500/10 text-purple-400">Node.js</span>
        <span className="text-[10px] px-2 py-1 rounded bg-blue-500/10 text-blue-400">Express</span>
      </div>
    </div>
  </div>
);

const settingsViews = {
  voice: { title: 'Voice Settings', icon: Volume2, component: VoiceSettings },
  theme: { title: 'Theme Settings', icon: Palette, component: ThemeSettings },
  ai: { title: 'AI Settings', icon: Cpu, component: AISettings },
  about: { title: 'About JARVIS', icon: Info, component: About },
};

const SettingsPanel = () => {
  const { state, dispatch } = useApp();

  const currentView = settingsViews[state.settingsView];
  const SettingsComponent = currentView?.component;

  return (
    <AnimatePresence>
      {state.settingsOpen && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="w-80 glass border-l border-[#2a2a5e]/50 flex flex-col overflow-hidden shrink-0 z-20"
        >
          <div className="flex items-center justify-between p-3 border-b border-[#2a2a5e]/30">
            <div className="flex items-center gap-2">
              {currentView && <currentView.icon className="w-4 h-4 text-cyan-400" />}
              <h2 className="text-xs font-bold text-white">{currentView?.title || 'Settings'}</h2>
            </div>
            <button
              onClick={() => dispatch({ type: 'SET_SETTINGS_OPEN', payload: false })}
              className="p-1 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-cyan-400"
              aria-label="Close settings"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {SettingsComponent ? <SettingsComponent /> : (
              <div className="p-4">
                <p className="text-xs text-gray-500 text-center py-8">Select a setting from the sidebar</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsPanel;
