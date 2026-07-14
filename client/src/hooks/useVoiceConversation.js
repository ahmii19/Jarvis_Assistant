import { useState, useRef, useCallback, useEffect } from 'react';
import VoiceConversation from '../services/voiceService';
import { sendMessage, generateSpeech, fetchVoices } from '../services/api';
import { startMicrophone, stopMicrophone, playAudioBuffer, stopPlaybackAudio, getWaveformData } from '../services/audioService';

const DEFAULT_VOICE_ID = 'nPczCjzI2devNBz1zQrb';

const useVoiceConversation = () => {
  const [state, setState] = useState('idle');
  const [transcript, setTranscript] = useState('');
  const [isInterim, setIsInterim] = useState(false);
  const [aiText, setAiText] = useState('');
  const [volume, setVolume] = useState(0);
  const [waveform, setWaveform] = useState(new Array(64).fill(0));
  const [conversation, setConversation] = useState([]);
  const [voices, setVoices] = useState([]);
  const [isActive, setIsActive] = useState(false);
  const [selectedVoiceId, setSelectedVoiceId] = useState(DEFAULT_VOICE_ID);
  const [voiceSettings, setVoiceSettings] = useState({
    stability: 0.5,
    similarity_boost: 0.75,
    style_exaggeration: 0.3,
    speaker_boost: true,
    speed: 1.0,
  });
  const [serverStatus, setServerStatus] = useState('checking');

  const convRef = useRef(null);
  const waveformIntervalRef = useRef(null);
  const interruptTimerRef = useRef(null);
  const volumeRef = useRef(0);
  const voicesRef = useRef([]);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('/api/voices', { method: 'GET', signal: AbortSignal.timeout(3000) });
        setServerStatus(res.ok ? 'online' : 'offline');
      } catch {
        setServerStatus('offline');
      }
    };
    check();
    const interval = setInterval(check, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchVoices().then(list => {
      setVoices(list);
      voicesRef.current = list || [];
    }).catch(() => {});
  }, []);

  const safeSetSelectedVoiceId = useCallback((id) => {
    const valid = voicesRef.current.find(v => v.voice_id === id);
    setSelectedVoiceId(valid ? id : DEFAULT_VOICE_ID);
  }, []);

  useEffect(() => {
    if (state === 'listening' || state === 'speaking') {
      waveformIntervalRef.current = setInterval(() => {
        setWaveform(getWaveformData(64));
      }, 50);
    } else {
      clearInterval(waveformIntervalRef.current);
      setWaveform(new Array(64).fill(0));
    }
    return () => clearInterval(waveformIntervalRef.current);
  }, [state]);

  volumeRef.current = volume;

  useEffect(() => {
    if (state === 'speaking' && volume > 0.25) {
      if (!interruptTimerRef.current) {
        interruptTimerRef.current = setTimeout(() => {
          interruptTimerRef.current = null;
          if (convRef.current && volumeRef.current > 0.25) {
            stopPlaybackAudio();
            convRef.current.interrupt();
          }
        }, 300);
      }
    } else {
      if (interruptTimerRef.current) {
        clearTimeout(interruptTimerRef.current);
        interruptTimerRef.current = null;
      }
    }
  }, [volume, state]);

  const handleStateChange = useCallback((newState) => {
    setState(newState);
    if (newState !== 'listening' && newState !== 'speaking') {
      setTranscript('');
    }
  }, []);

  const handleTranscript = useCallback((text, interim) => {
    setTranscript(text);
    setIsInterim(interim);
  }, []);

  const handleAIText = useCallback((text) => {
    setAiText(text);
    setConversation(prev => [...prev, { type: 'ai', text }]);
  }, []);

  const handleError = useCallback((msg) => {
    setConversation(prev => [...prev, { type: 'error', text: msg }]);
  }, []);

  const handleUserText = useCallback((text) => {
    setConversation(prev => [...prev, { type: 'user', text }]);
  }, []);

  const handleInterrupt = useCallback(() => {
    setAiText('');
    setTranscript('');
  }, []);

  const doGenerateSpeech = useCallback(async (text) => {
    const audioBlob = await generateSpeech(text, selectedVoiceId, voiceSettings);
    const arrayBuffer = await audioBlob.arrayBuffer();
    await playAudioBuffer(arrayBuffer, null);
  }, [selectedVoiceId, voiceSettings]);

  useEffect(() => {
    if (!convRef.current) {
      convRef.current = new VoiceConversation({
        onStateChange: handleStateChange,
        onTranscript: handleTranscript,
        onError: handleError,
        onAIText: handleAIText,
        onUserText: handleUserText,
        onInterrupt: handleInterrupt,
        sessionId: 'voice-' + Date.now(),
        generateSpeech: doGenerateSpeech,
      });
    } else {
      convRef.current.generateSpeech = doGenerateSpeech;
    }
  }, [handleStateChange, handleTranscript, handleError, handleAIText, handleUserText, handleInterrupt, doGenerateSpeech]);

  const startVoice = useCallback(async () => {
    try {
      await startMicrophone(setVolume);
      convRef.current?.start();
      setIsActive(true);
      return true;
    } catch (err) {
      handleError(err.message);
      return false;
    }
  }, [handleError]);

  const stopVoice = useCallback(() => {
    setIsActive(false);
    convRef.current?.stop();
    stopPlaybackAudio();
    stopMicrophone();
    setVolume(0);
    setState('idle');
    setTranscript('');
    setAiText('');
  }, []);

  const clearConversation = useCallback(() => {
    setConversation([]);
    setTranscript('');
    setAiText('');
  }, []);

  return {
    state, transcript, isInterim, aiText, volume, waveform, conversation,
    voices, selectedVoiceId, setSelectedVoiceId: safeSetSelectedVoiceId,
    voiceSettings, setVoiceSettings,
    isActive, serverStatus, startVoice, stopVoice, clearConversation,
  };
};

export default useVoiceConversation;
