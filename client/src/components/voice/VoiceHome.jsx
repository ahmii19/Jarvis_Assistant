import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useVoiceConversation from '../../hooks/useVoiceConversation';
import useTheme from '../../hooks/useTheme';
import LeftSidebar from './LeftSidebar';
import CenterPanel from './CenterPanel';
import RightPanel from './RightPanel';
import VoiceControlsPanel from './VoiceControlsPanel';

const BackgroundOrbs = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden -z-5">
    <motion.div
      className="absolute -top-32 -right-32 w-72 h-72 sm:w-80 sm:h-80 md2:w-96 md2:h-96 rounded-full opacity-[0.04]"
      style={{ background: 'radial-gradient(circle, var(--accent), transparent)' }}
      animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, -20, 0] }}
      transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute -bottom-40 -left-40 w-80 h-80 sm:w-[24rem] sm:h-[24rem] md2:w-[30rem] md2:h-[30rem] rounded-full opacity-[0.03]"
      style={{ background: 'radial-gradient(circle, var(--accent-dim), transparent)' }}
      animate={{ scale: [1, 1.3, 1], x: [0, -30, 0], y: [0, 30, 0] }}
      transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-[32rem] sm:h-[32rem] md2:w-[40rem] md2:h-[40rem] rounded-full opacity-[0.02]"
      style={{ background: 'radial-gradient(circle, var(--accent), transparent)' }}
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
    />
  </div>
);

const VoiceHome = () => {
  const voice = useVoiceConversation();
  const { isDark, toggleTheme } = useTheme();
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [showTabletSidebar, setShowTabletSidebar] = useState(false);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const check = () => {
      const w = window.innerWidth;
      setIsMobile(w < 600);
      setIsTablet(w >= 600 && w < 1024);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleToggle = useCallback(async () => {
    if (voice.isActive) {
      voice.stopVoice();
    } else {
      await voice.startVoice();
    }
  }, [voice]);

  const newConversation = useCallback(() => {
    voice.clearConversation();
    if (voice.isActive) {
      voice.stopVoice();
    }
  }, [voice]);

  const clearConversation = useCallback(() => {
    voice.clearConversation();
  }, [voice]);

  return (
    <div className="h-full flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      <BackgroundOrbs />

      <AnimatePresence>
        {showVoiceSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-start justify-center pt-4 sm:pt-8 md:pt-16 px-4"
            onClick={() => setShowVoiceSettings(false)}
          >
            <div style={{ background: 'rgba(0,0,0,0.5)' }} className="absolute inset-0" />
            <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-xs sm:max-w-sm">
              <VoiceControlsPanel voice={voice} onClose={() => setShowVoiceSettings(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== MOBILE LAYOUT (< 600px) ===== */}
      {isMobile && (
        <>
          {/* Top Navigation */}
          <nav className="flex-none flex items-center justify-between px-3 py-2.5 z-20 safe-area-top" style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
            <button
              onClick={() => setShowMobileSidebar(true)}
              className="flex items-center justify-center w-10 h-10 rounded-lg min-h-touch min-w-touch"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Open menu"
            >
              <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5">
                <line x1="3" y1="5" x2="17" y2="5" /><line x1="3" y1="10" x2="17" y2="10" /><line x1="3" y1="15" x2="17" y2="15" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: voice.serverStatus === 'online' ? '#00ff88' : '#ff4444' }} />
              <span className="text-xs font-bold tracking-[0.15em]" style={{ color: 'var(--text-primary)' }}>JARVIS</span>
            </div>
            <button
              onClick={toggleTheme}
              className="flex items-center justify-center w-10 h-10 rounded-lg min-h-touch min-w-touch"
              style={{ color: 'var(--text-secondary)' }}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <span className="text-lg">{isDark ? '☀️' : '🌙'}</span>
            </button>
          </nav>

          {/* Mobile Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 flex items-center justify-center overflow-hidden">
              <CenterPanel
                state={voice.state}
                isActive={voice.isActive}
                volume={voice.volume}
                waveform={voice.waveform}
                transcript={voice.transcript}
                isInterim={voice.isInterim}
                aiText={voice.aiText}
                onToggle={handleToggle}
                conversation={voice.conversation}
              />
            </div>
            {voice.conversation.length > 0 && (
              <div className="flex-none max-h-[35vh] md2:max-h-[40vh] px-2 pb-2">
                <RightPanel conversation={voice.conversation} isDark={isDark} />
              </div>
            )}
          </div>

          {/* Bottom Navigation */}
          <nav className="flex-none flex items-center justify-around px-3 py-2 safe-area-bottom z-20" style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
            <button
              onClick={() => { setShowVoiceSettings(true); }}
              className="flex flex-col items-center gap-0.5 px-3 py-2 min-h-touch"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Voice Settings"
            >
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="2" /><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3 3l1.5 1.5M11.5 11.5L13 13M3 13l1.5-1.5M11.5 4.5L13 3" /></svg>
              <span className="text-[9px]">Voice</span>
            </button>
            <button
              onClick={handleToggle}
              className="flex flex-col items-center gap-0.5 px-3 py-2 min-h-touch"
              style={{ color: voice.isActive ? 'var(--accent)' : 'var(--text-secondary)' }}
              aria-label={voice.isActive ? 'Stop' : 'Start'}
            >
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
                {voice.isActive ? (
                  <rect x="4" y="4" width="8" height="8" rx="1" />
                ) : (
                  <path d="M6 3v10l7-5-7-5z" />
                )}
              </svg>
              <span className="text-[9px]">{voice.isActive ? 'Stop' : 'Speak'}</span>
            </button>
            <button
              onClick={newConversation}
              className="flex flex-col items-center gap-0.5 px-3 py-2 min-h-touch"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="New Conversation"
            >
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="8" y1="3" x2="8" y2="13" /><line x1="3" y1="8" x2="13" y2="8" /></svg>
              <span className="text-[9px]">New</span>
            </button>
          </nav>

          {/* Mobile Sidebar Drawer (full screen) */}
          <AnimatePresence>
            {showMobileSidebar && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50"
              >
                <div style={{ background: 'rgba(0,0,0,0.6)' }} className="absolute inset-0" onClick={() => setShowMobileSidebar(false)} />
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                  className="absolute left-0 top-0 bottom-0 w-[280px] max-w-[80vw] z-10"
                >
                  <LeftSidebar
                    isDark={isDark}
                    toggleTheme={toggleTheme}
                    serverStatus={voice.serverStatus}
                    state={voice.state}
                    conversation={voice.conversation}
                    onNewConversation={() => { newConversation(); setShowMobileSidebar(false); }}
                    onClearConversation={() => { clearConversation(); setShowMobileSidebar(false); }}
                    onOpenVoiceSettings={() => { setShowMobileSidebar(false); setShowVoiceSettings(true); }}
                    onOpenSettings={() => setShowMobileSidebar(false)}
                    voices={voice.voices}
                    selectedVoiceId={voice.selectedVoiceId}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* ===== TABLET LAYOUT (600px - 1024px) ===== */}
      {isTablet && (
        <>
          {/* Tablet Header */}
          <nav className="flex-none flex items-center justify-between px-4 py-2.5 z-20" style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowTabletSidebar(!showTabletSidebar)}
                className="flex items-center justify-center w-10 h-10 rounded-lg min-h-touch min-w-touch"
                style={{ color: 'var(--text-secondary)' }}
                aria-label={showTabletSidebar ? 'Close sidebar' : 'Open sidebar'}
              >
                <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <line x1="3" y1="5" x2="17" y2="5" /><line x1="3" y1="10" x2="17" y2="10" /><line x1="3" y1="15" x2="17" y2="15" />
                </svg>
              </button>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: voice.serverStatus === 'online' ? '#00ff88' : '#ff4444' }} />
                <span className="text-sm font-bold tracking-widest" style={{ color: 'var(--text-primary)' }}>JARVIS</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowVoiceSettings(true)}
                className="flex items-center justify-center w-10 h-10 rounded-lg min-h-touch min-w-touch"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Voice Settings"
              >
                <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="10" cy="10" r="2.5" />
                  <path d="M10 2v2.5M10 15.5V18M2 10h2.5M15.5 10H18M4 4l2 2M14 14l2 2M4 16l2-2M14 6l2-2" />
                </svg>
              </button>
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center w-10 h-10 rounded-lg min-h-touch min-w-touch"
                style={{ color: 'var(--text-secondary)' }}
                aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <span className="text-lg">{isDark ? '☀️' : '🌙'}</span>
              </button>
            </div>
          </nav>

          {/* Tablet Content */}
          <div className="flex-1 flex overflow-hidden relative">
            {/* Tablet Sidebar Overlay */}
            <AnimatePresence>
              {showTabletSidebar && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-30"
                >
                  <div style={{ background: 'rgba(0,0,0,0.5)' }} className="absolute inset-0" onClick={() => setShowTabletSidebar(false)} />
                  <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '-100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="absolute left-0 top-0 bottom-0 w-[280px] z-10"
                  >
                    <LeftSidebar
                      isDark={isDark}
                      toggleTheme={toggleTheme}
                      serverStatus={voice.serverStatus}
                      state={voice.state}
                      conversation={voice.conversation}
                      onNewConversation={() => { newConversation(); setShowTabletSidebar(false); }}
                      onClearConversation={() => { clearConversation(); setShowTabletSidebar(false); }}
                      onOpenVoiceSettings={() => { setShowTabletSidebar(false); setShowVoiceSettings(true); }}
                      onOpenSettings={() => setShowTabletSidebar(false)}
                      voices={voice.voices}
                      selectedVoiceId={voice.selectedVoiceId}
                    />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Center Panel */}
            <div className="flex-1 flex items-center justify-center overflow-hidden min-w-0">
              <CenterPanel
                state={voice.state}
                isActive={voice.isActive}
                volume={voice.volume}
                waveform={voice.waveform}
                transcript={voice.transcript}
                isInterim={voice.isInterim}
                aiText={voice.aiText}
                onToggle={handleToggle}
                conversation={voice.conversation}
              />
            </div>
          </div>

          {/* Conversation Panel Below (tablet) */}
          {voice.conversation.length > 0 && (
            <div className="flex-none max-h-[30vh] px-3 pb-3">
              <RightPanel conversation={voice.conversation} isDark={isDark} />
            </div>
          )}
        </>
      )}

      {/* ===== DESKTOP LAYOUT (>= 1024px) ===== */}
      {!isMobile && !isTablet && (
        <div className="flex-1 flex overflow-hidden">
          {/* Desktop Sidebar (always visible) */}
          <div className="w-[280px] flex-none z-10">
            <LeftSidebar
              isDark={isDark}
              toggleTheme={toggleTheme}
              serverStatus={voice.serverStatus}
              state={voice.state}
              conversation={voice.conversation}
              onNewConversation={newConversation}
              onClearConversation={clearConversation}
              onOpenVoiceSettings={() => setShowVoiceSettings(true)}
              onOpenSettings={() => {}}
              voices={voice.voices}
              selectedVoiceId={voice.selectedVoiceId}
            />
          </div>

          {/* Center Panel */}
          <div className="flex-1 flex items-center justify-center z-10 min-w-0 overflow-hidden">
            <CenterPanel
              state={voice.state}
              isActive={voice.isActive}
              volume={voice.volume}
              waveform={voice.waveform}
              transcript={voice.transcript}
              isInterim={voice.isInterim}
              aiText={voice.aiText}
              onToggle={handleToggle}
              conversation={voice.conversation}
            />
          </div>

          {/* Right Panel */}
          <div className="w-[340px] xl:w-[380px] 2xl:w-[420px] flex-none z-10 p-2 md2:p-3">
            <RightPanel conversation={voice.conversation} isDark={isDark} />
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceHome;
