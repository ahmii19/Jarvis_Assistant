import React, { useCallback } from 'react';
import { motion } from 'framer-motion';

const Slider = ({ label, value, onChange, min, max, step, color = '#06B6D4' }) => (
  <div className="flex flex-col gap-1">
    <div className="flex justify-between text-xs">
      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ color: 'var(--text-secondary)' }}>{value}</span>
    </div>
    <input
      type="range"
      min={min ?? 0}
      max={max ?? 1}
      step={step ?? 0.01}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full"
      style={{ accentColor: color }}
      aria-label={label}
    />
  </div>
);

const VoiceControlsPanel = ({ voice, onClose }) => {
  const handleSettingChange = useCallback((key, value) => {
    voice.setVoiceSettings(prev => ({ ...prev, [key]: value }));
  }, [voice]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
    >
      <div className="glass-premium rounded-2xl p-4 sm:p-5 space-y-4 sm:space-y-5 shadow-2xl" style={{ boxShadow: 'var(--shadow)' }}>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>Voice Settings</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg min-h-touch min-w-touch"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Close settings"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="4" y1="4" x2="12" y2="12" /><line x1="12" y1="4" x2="4" y2="12" />
            </svg>
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>AI Voice</span>
            <select
              value={voice.selectedVoiceId}
              onChange={(e) => voice.setSelectedVoiceId(e.target.value)}
              className="w-full"
              aria-label="Select AI voice"
            >
              {voice.voices.map((v) => (
                <option key={v.voice_id} value={v.voice_id}>{v.name}</option>
              ))}
            </select>
          </div>

          <Slider
            label="Speed"
            value={voice.voiceSettings.speed}
            onChange={(v) => handleSettingChange('speed', v)}
            min={0.5}
            max={2}
            step={0.05}
          />

          <Slider
            label="Stability"
            value={voice.voiceSettings.stability}
            onChange={(v) => handleSettingChange('stability', v)}
            min={0}
            max={1}
          />

          <Slider
            label="Similarity"
            value={voice.voiceSettings.similarity_boost}
            onChange={(v) => handleSettingChange('similarity_boost', v)}
            min={0}
            max={1}
          />

          <Slider
            label="Style"
            value={voice.voiceSettings.style_exaggeration}
            onChange={(v) => handleSettingChange('style_exaggeration', v)}
            min={0}
            max={1}
          />
        </div>

        <div className="border-t pt-3 sm:pt-4" style={{ borderColor: 'var(--border)' }}>
          <p className="text-[10px] text-center" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>Tap mic to start — speak, then wait for response. Conversation continues automatically.</p>
        </div>
      </div>
    </motion.div>
  );
};

export default VoiceControlsPanel;
