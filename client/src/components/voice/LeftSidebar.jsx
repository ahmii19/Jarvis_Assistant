import React from 'react';
import { motion } from 'framer-motion';

const StatusRow = ({ label, value, dot, color }) => (
  <div className="flex items-center justify-between text-[11px] md:text-xs">
    <span style={{ color: 'var(--text-muted)' }} className="shrink-0 mr-2">{label}</span>
    <div className="flex items-center gap-1.5 min-w-0">
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: color, animation: dot ? 'statusDot 1.5s ease-in-out infinite' : 'none' }}
        />
      )}
      <span style={{ color: 'var(--text-secondary)' }} className="truncate max-w-[100px] md:max-w-[120px]">{value}</span>
    </div>
  </div>
);

const ActionButton = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="sidebar-btn w-full flex items-center gap-3 px-3 py-3 md:py-2.5 rounded-xl text-xs min-h-touch"
    style={{ color: 'var(--text-secondary)' }}
    aria-label={label}
  >
    <span className="w-4 h-4 flex items-center justify-center shrink-0" style={{ color: 'var(--text-muted)' }}>{icon}</span>
    <span className="font-medium">{label}</span>
  </button>
);

const LeftSidebar = ({
  isDark, toggleTheme,
  serverStatus, state, conversation,
  onNewConversation, onClearConversation,
  onOpenVoiceSettings, onOpenSettings,
  voices, selectedVoiceId,
}) => {
  const statusColors = {
    idle: '#8888aa', listening: '#00ff88', processing: '#ffaa00', speaking: '#06B6D4',
  };

  return (
    <div className="sidebar-glass h-full flex flex-col overflow-hidden">
      <div className="flex flex-col items-center py-5 md:py-6 px-4 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
        <motion.div
          className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center mb-2.5 md:mb-3"
          style={{
            background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent) 12%, transparent), color-mix(in srgb, var(--accent-dim) 6%, transparent))',
            border: '1px solid color-mix(in srgb, var(--accent) 15%, transparent)',
          }}
          animate={{ boxShadow: ['0 0 15px color-mix(in srgb, var(--accent) 5%, transparent)', '0 0 30px color-mix(in srgb, var(--accent) 10%, transparent)', '0 0 15px color-mix(in srgb, var(--accent) 5%, transparent)'] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" className="md:w-6 md:h-6" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="7" width="14" height="12" rx="3" />
            <circle cx="9.5" cy="11.5" r="1.5" fill="var(--accent)" />
            <circle cx="14.5" cy="11.5" r="1.5" fill="var(--accent)" />
            <line x1="8" y1="16.5" x2="16" y2="16.5" />
            <line x1="7" y1="5.5" x2="7" y2="3.5" />
            <line x1="12" y1="5" x2="12" y2="3" />
            <line x1="17" y1="5.5" x2="17" y2="3.5" />
          </svg>
        </motion.div>
        <h1 className="text-base md:text-lg font-bold tracking-widest" style={{ color: 'var(--text-primary)' }}>JARVIS</h1>
        <p className="text-[8px] md:text-[9px] uppercase tracking-[0.3em] font-medium mt-1" style={{ color: 'var(--accent)' }}>AI Voice Assistant</p>
      </div>

      <div className="px-4 py-3 md:py-4 space-y-2.5 md:space-y-3 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
        <StatusRow
          label="Status"
          value={serverStatus === 'online' ? 'Online' : serverStatus === 'checking' ? 'Checking...' : 'Offline'}
          dot
          color={serverStatus === 'online' ? '#00ff88' : serverStatus === 'checking' ? '#ffaa00' : '#ff4444'}
        />
        <StatusRow label="AI Model" value="Llama 3.1 8B" />
        <StatusRow
          label="Voice"
          value={voices.find(v => v.voice_id === selectedVoiceId)?.name || 'Brian'}
        />
        <StatusRow
          label="State"
          value={state.charAt(0).toUpperCase() + state.slice(1)}
          dot
          color={statusColors[state] || '#8888aa'}
        />
        <StatusRow
          label="Messages"
          value={conversation.length > 0 ? `${conversation.length} msgs` : 'Empty'}
        />
      </div>

      <div className="flex-1 px-4 py-2 md:py-3 space-y-0.5 overflow-y-auto custom-scrollbar">
        <ActionButton
          icon={<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="8" y1="3" x2="8" y2="13" /><line x1="3" y1="8" x2="13" y2="8" /></svg>}
          label="New Conversation"
          onClick={onNewConversation}
        />
        <ActionButton
          icon={<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 4h12M5 4V2.5a.5.5 0 01.5-.5h5a.5.5 0 01.5.5V4M12.5 4v9.5a.5.5 0 01-.5.5H4a.5.5 0 01-.5-.5V4" /></svg>}
          label="Clear Messages"
          onClick={onClearConversation}
        />
        <ActionButton
          icon={<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="2" /><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3 3l1.5 1.5M11.5 11.5L13 13M3 13l1.5-1.5M11.5 4.5L13 3" /></svg>}
          label="Voice Settings"
          onClick={onOpenVoiceSettings}
        />
      </div>

      <div className="px-4 py-3 md:py-4 border-t shrink-0" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={toggleTheme}
          className="sidebar-btn w-full flex items-center gap-3 px-3 py-3 md:py-2.5 rounded-xl text-xs min-h-touch"
          style={{ color: 'var(--text-secondary)' }}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <span className="text-base shrink-0">{isDark ? '☀️' : '🌙'}</span>
          <span className="font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </div>
  );
};

export default LeftSidebar;
