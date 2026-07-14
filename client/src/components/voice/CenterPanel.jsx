import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const StatusColors = {
  idle: '#8888aa', listening: '#00ff88', processing: '#ffaa00', speaking: '#06B6D4',
};

const RobotAvatar = ({ state, volume, isActive, onClick }) => {
  const scale = 1 + volume * 0.12;
  const color = StatusColors[state] || '#8888aa';
  const isOn = state === 'listening' || state === 'speaking';
  const isProcessing = state === 'processing';

  return (
    <motion.button
      onClick={onClick}
      className="relative w-[140px] h-[140px] xs:w-[160px] xs:h-[160px] sm:w-[180px] sm:h-[180px] md2:w-[200px] md2:h-[200px] lg:w-[220px] lg:h-[220px] rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)] z-10"
      whileTap={{ scale: 0.92 }}
      aria-label={isActive ? 'Tap to stop listening' : 'Tap to start conversation'}
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(from ${isOn ? '0deg' : '180deg'}, transparent, ${color}33, ${color}66, ${color}33, transparent)`,
          padding: '3px',
        }}
        animate={isOn ? { rotate: 360 } : { rotate: 0 }}
        transition={isOn ? { duration: 4, repeat: Infinity, ease: 'linear' } : {}}
      >
        <div className="w-full h-full rounded-full" style={{ background: 'var(--robot-bg)' }} />
      </motion.div>

      {isActive && (
        <>
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                border: `1.5px solid ${color}33`,
                width: '100%', height: '100%',
              }}
              animate={{
                scale: [1, 1.25 + i * 0.2],
                opacity: [0.4, 0],
              }}
              transition={{
                duration: 1.8 + i * 0.3,
                repeat: Infinity, delay: i * 0.35,
                ease: 'easeOut',
              }}
            />
          ))}
        </>
      )}

      <motion.div
        className="w-[110px] h-[110px] xs:w-[130px] xs:h-[130px] sm:w-[148px] sm:h-[148px] md2:w-[164px] md2:h-[164px] lg:w-[180px] lg:h-[180px] rounded-full flex items-center justify-center relative overflow-hidden"
        style={{
          background: isActive
            ? `radial-gradient(circle at 50% 50%, ${color}18, ${color}08, transparent)`
            : 'var(--panel-bg)',
          border: `2px solid ${color}44`,
          boxShadow: isActive ? `0 0 ${30 + volume * 20}px ${color}33` : '0 0 10px rgba(0,0,0,0.3)',
        }}
        animate={{ scale }}
        transition={{ type: 'spring', stiffness: 150, damping: 12 }}
      >
        <svg viewBox="0 0 100 100" width="52" height="52" className="xs:w-[56px] xs:h-[56px] sm:w-[60px] sm:h-[60px] md2:w-[64px] md2:h-[64px] lg:w-[68px] lg:h-[68px]">
          <defs>
            <linearGradient id="eyeGlowC" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <rect x="20" y="30" width="60" height="45" rx="12" fill="none" stroke={color} strokeWidth="2.5" strokeOpacity="0.8" />
          <rect x="28" y="42" width="16" height="16" rx="4" fill={isActive ? 'url(#eyeGlowC)' : 'none'} stroke={color} strokeWidth="2" strokeOpacity="0.7">
            {isOn && <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />}
          </rect>
          <rect x="56" y="42" width="16" height="16" rx="4" fill={isActive ? 'url(#eyeGlowC)' : 'none'} stroke={color} strokeWidth="2" strokeOpacity="0.7">
            {isOn && <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />}
          </rect>
          <line x1="42" y1="66" x2="58" y2="66" stroke={color} strokeWidth="2" strokeLinecap="round" strokeOpacity={isOn ? 0.8 : 0.3} />
          <line x1="22" y1="75" x2="30" y2="72" stroke={color} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
          <line x1="78" y1="75" x2="70" y2="72" stroke={color} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
          <line x1="35" y1="26" x2="35" y2="20" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.6" />
          <line x1="50" y1="24" x2="50" y2="18" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.6" />
          <line x1="65" y1="26" x2="65" y2="20" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.6" />
          {isProcessing && (
            <>
              <circle cx="50" cy="50" r="35" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="4 6" strokeOpacity="0.4">
                <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="3s" repeatCount="indefinite" />
              </circle>
              <circle cx="50" cy="50" r="28" fill="none" stroke={color} strokeWidth="1" strokeDasharray="2 8" strokeOpacity="0.3">
                <animateTransform attributeName="transform" type="rotate" from="360 50 50" to="0 50 50" dur="2s" repeatCount="indefinite" />
              </circle>
            </>
          )}
        </svg>
      </motion.div>
    </motion.button>
  );
};

const WaveformBars = ({ state, waveform }) => {
  const isActive = state === 'listening' || state === 'speaking';
  const color = StatusColors[state] || '#8888aa';

  return (
    <div className="flex items-center justify-center gap-[3px] h-12 md:h-14 w-full max-w-[160px] xs:max-w-[180px] sm:max-w-[200px] md2:max-w-[220px]">
      {waveform.slice(0, 24).map((val, i) => (
        <motion.div
          key={i}
          className="rounded-full"
          style={{
            width: '3px', backgroundColor: color,
            opacity: isActive ? 0.7 : 0.15,
          }}
          animate={{ height: isActive ? `${Math.max(3, val * 40)}px` : '3px' }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        />
      ))}
    </div>
  );
};

const CenterPanel = ({ state, isActive, volume, waveform, transcript, isInterim, aiText, onToggle, conversation }) => {
  const statusTexts = {
    idle: conversation.length > 0 ? 'Ready...' : 'Tap to Start Conversation',
    listening: 'Listening...',
    processing: 'Thinking...',
    speaking: 'Speaking...',
  };

  const statusEmojis = {
    idle: conversation.length > 0 ? '💬' : null,
    listening: '🎤',
    processing: '🧠',
    speaking: '🔊',
  };

  const emoji = statusEmojis[state];
  const isIdle = state === 'idle' && !isActive;

  return (
    <div className="h-full w-full flex flex-col items-center justify-center gap-3 xs:gap-3.5 sm:gap-4 md2:gap-5 px-4 overflow-hidden">
      <RobotAvatar
        state={state}
        volume={volume}
        isActive={isActive}
        onClick={onToggle}
      />

      <WaveformBars state={state} waveform={waveform} />

      <AnimatePresence mode="wait">
        <motion.div
          key={state + (isActive ? '-active' : '-idle')}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="flex items-center gap-2 px-4 md:px-5 py-1.5 md:py-2 rounded-full max-w-[90vw]"
          style={{
            background: isIdle ? 'transparent' : 'color-mix(in srgb, var(--accent) 8%, transparent)',
            border: isIdle ? 'none' : '1px solid color-mix(in srgb, var(--accent) 15%, transparent)',
          }}
        >
          {emoji && (
            <motion.span
              className="text-base md:text-lg"
              animate={!isIdle ? { scale: [1, 1.15, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {emoji}
            </motion.span>
          )}
          <span
            className="text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap"
            style={{ color: isIdle ? 'var(--text-muted)' : 'var(--accent)' }}
          >
            {statusTexts[state]}
          </span>
          {!isIdle && (
            <motion.span
              className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: StatusColors[state] }}
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {(transcript || aiText) && (
        <div className="text-center w-full max-w-[90vw] xs:max-w-sm sm:max-w-md px-2">
          {transcript && (
            <p className="text-xs sm:text-sm leading-relaxed break-words" style={{ color: isInterim ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
              {transcript}
            </p>
          )}
          {aiText && state === 'speaking' && (
            <p className="text-[11px] sm:text-xs mt-1 italic truncate max-w-full" style={{ color: 'var(--accent)' }}>
              {aiText}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default CenterPanel;
