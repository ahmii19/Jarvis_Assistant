import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Volume2, Play, ChevronDown, Settings, Sliders, Tag, Globe,
  Mic, Flag, RefreshCw, X, Loader2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generateSpeech } from '../../services/api';

const VoiceSettings = () => {
  const { state, dispatch } = useApp();
  const [previewText, setPreviewText] = useState('Hello, I am JARVIS, your AI assistant.');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!loaded && state.voices.length === 0) {
      dispatch({ type: 'ADD_TOAST', payload: { type: 'info', message: 'Add ElevenLabs API key to load voices' } });
      setLoaded(true);
    }
  }, []);

  const handlePreview = async (voiceId) => {
    try {
      const audioBlob = await generateSpeech(previewText, voiceId, state.voiceSettings);
      const url = URL.createObjectURL(audioBlob);
      const audio = new Audio(url);
      audio.play();
      audio.onended = () => URL.revokeObjectURL(url);
    } catch (error) {
      dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: 'Preview failed' } });
    }
  };

  const handleRefreshVoices = () => {
    dispatch({ type: 'ADD_TOAST', payload: { type: 'info', message: 'Refreshing voices...' } });
    window.dispatchEvent(new CustomEvent('jarvis-refresh-voices'));
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Volume2 className="w-5 h-5 text-cyan-400" />
        <h2 className="text-sm font-bold text-white">Voice Settings</h2>
      </div>

      <div className="glass rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-400">Selected Voice</p>
          <button
            onClick={handleRefreshVoices}
            className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
        </div>

        {state.voices.length > 0 ? (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {state.voices.map((voice) => {
              const isSelected = state.selectedVoiceId === voice.voice_id;
              const labels = voice.labels || {};
              return (
                <motion.button
                  key={voice.voice_id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => dispatch({ type: 'SET_SELECTED_VOICE_ID', payload: voice.voice_id })}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all ${
                    isSelected
                      ? 'bg-cyan-500/10 border border-cyan-500/30'
                      : 'bg-white/5 border border-transparent hover:bg-white/10'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-gray-400'
                  }`}>
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-gray-200">{voice.name}</p>
                      {isSelected && <span className="text-[10px] text-cyan-400 px-1.5 py-0.5 rounded bg-cyan-500/10">Active</span>}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {labels.accent && (
                        <span className="flex items-center gap-0.5 text-[10px] text-gray-500">
                          <Flag className="w-2.5 h-2.5" />{labels.accent}
                        </span>
                      )}
                      {labels.gender && (
                        <span className="flex items-center gap-0.5 text-[10px] text-gray-500">
                          <Mic className="w-2.5 h-2.5" />{labels.gender}
                        </span>
                      )}
                      {labels.age && (
                        <span className="flex items-center gap-0.5 text-[10px] text-gray-500">
                          <Tag className="w-2.5 h-2.5" />{labels.age}
                        </span>
                      )}
                      {voice.category && (
                        <span className="text-[10px] text-gray-600">{voice.category}</span>
                      )}
                    </div>
                    {voice.description && (
                      <p className="text-[10px] text-gray-600 mt-1 line-clamp-1">{voice.description}</p>
                    )}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handlePreview(voice.voice_id); }}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-cyan-400 shrink-0"
                    aria-label="Preview voice"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6">
            <Loader2 className="w-6 h-6 text-gray-500 animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500">No voices loaded. Add ElevenLabs API key to .env file.</p>
          </div>
        )}
      </div>

      <div className="glass rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-3.5 h-3.5 text-cyan-400" />
          <p className="text-xs font-medium text-gray-300">Advanced Voice Settings</p>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-[10px] text-gray-500">Stability</label>
              <span className="text-[10px] text-cyan-400">{state.voiceSettings.stability?.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={state.voiceSettings.stability ?? 0.5}
              onChange={(e) => dispatch({ type: 'UPDATE_VOICE_SETTING', payload: { stability: parseFloat(e.target.value) } })}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-[10px] text-gray-500">Similarity Boost</label>
              <span className="text-[10px] text-cyan-400">{state.voiceSettings.similarity_boost?.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={state.voiceSettings.similarity_boost ?? 0.75}
              onChange={(e) => dispatch({ type: 'UPDATE_VOICE_SETTING', payload: { similarity_boost: parseFloat(e.target.value) } })}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-[10px] text-gray-500">Style Exaggeration</label>
              <span className="text-[10px] text-cyan-400">{state.voiceSettings.style_exaggeration?.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={state.voiceSettings.style_exaggeration ?? 0.3}
              onChange={(e) => dispatch({ type: 'UPDATE_VOICE_SETTING', payload: { style_exaggeration: parseFloat(e.target.value) } })}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-[10px] text-gray-500">Speaking Speed</label>
              <span className="text-[10px] text-cyan-400">{state.voiceSettings.speed?.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.05"
              value={state.voiceSettings.speed ?? 1.0}
              onChange={(e) => dispatch({ type: 'UPDATE_VOICE_SETTING', payload: { speed: parseFloat(e.target.value) } })}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={state.voiceSettings.speaker_boost ?? true}
              onChange={(e) => dispatch({ type: 'UPDATE_VOICE_SETTING', payload: { speaker_boost: e.target.checked } })}
              className="w-3.5 h-3.5 rounded border-gray-500 bg-transparent accent-cyan-500"
            />
            <span className="text-xs text-gray-300">Speaker Boost</span>
          </label>
        </div>
      </div>

      <div className="glass rounded-xl p-4">
        <label className="text-[10px] text-gray-500 block mb-2">Preview Text</label>
        <textarea
          value={previewText}
          onChange={(e) => setPreviewText(e.target.value)}
          className="w-full bg-white/5 border border-[#2a2a5e]/50 rounded-lg p-2 text-xs text-gray-300 resize-none h-16"
          placeholder="Enter preview text..."
        />
        <button
          onClick={() => handlePreview(state.selectedVoiceId)}
          className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 text-xs hover:bg-cyan-500/20 transition-colors"
        >
          <Play className="w-3 h-3" />
          Preview with selected voice
        </button>
      </div>
    </div>
  );
};

export default VoiceSettings;
