import { useCallback, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateSpeech, fetchVoices } from '../services/api';

const useVoice = () => {
  const { state, dispatch } = useApp();
  const audioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const isPlayingRef = useRef(false);
  const currentAudioUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (currentAudioUrlRef.current) {
        URL.revokeObjectURL(currentAudioUrlRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const speakingLock = useRef(false);

  const readBlobError = async (error) => {
    if (error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const parsed = JSON.parse(text);
        return parsed.message || parsed.error || 'Voice generation failed';
      } catch {
        return 'Voice generation failed';
      }
    }
    return error.response?.data?.error || error.message || 'Voice generation failed';
  };

  const speak = useCallback(async (text) => {
    if (!text || speakingLock.current) return;
    speakingLock.current = true;

    try {
      dispatch({ type: 'SET_SPEAKING', payload: true });

      const audioBlob = await generateSpeech(text, state.selectedVoiceId, state.voiceSettings);
      const audioUrl = URL.createObjectURL(audioBlob);

      if (currentAudioUrlRef.current) {
        URL.revokeObjectURL(currentAudioUrlRef.current);
      }
      currentAudioUrlRef.current = audioUrl;

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      isPlayingRef.current = true;

      audio.onended = () => {
        dispatch({ type: 'SET_SPEAKING', payload: false });
        isPlayingRef.current = false;
        speakingLock.current = false;
      };

      audio.onerror = () => {
        dispatch({ type: 'SET_SPEAKING', payload: false });
        isPlayingRef.current = false;
        speakingLock.current = false;
        dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: 'Failed to play audio' } });
      };

      await audio.play();
    } catch (error) {
      dispatch({ type: 'SET_SPEAKING', payload: false });
      isPlayingRef.current = false;
      speakingLock.current = false;
      const errorMsg = await readBlobError(error);
      dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: errorMsg } });
    }
  }, [state.selectedVoiceId, state.voiceSettings, dispatch]);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      isPlayingRef.current = false;
      dispatch({ type: 'SET_SPEAKING', payload: false });
    }
  }, [dispatch]);

  const pauseSpeaking = useCallback(() => {
    if (audioRef.current && isPlayingRef.current) {
      audioRef.current.pause();
      isPlayingRef.current = false;
      dispatch({ type: 'SET_SPEAKING', payload: false });
    }
  }, [dispatch]);

  const resumeSpeaking = useCallback(() => {
    if (audioRef.current && !isPlayingRef.current) {
      audioRef.current.play().then(() => {
        isPlayingRef.current = true;
        dispatch({ type: 'SET_SPEAKING', payload: true });
      }).catch(() => {});
    }
  }, [dispatch]);

  const replaySpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => {
        isPlayingRef.current = true;
        dispatch({ type: 'SET_SPEAKING', payload: true });
      }).catch(() => {});
    }
  }, [dispatch]);

  const downloadAudio = useCallback(async (text) => {
    try {
      const audioBlob = await generateSpeech(text, state.selectedVoiceId, state.voiceSettings);
      const url = URL.createObjectURL(audioBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jarvis-response-${Date.now()}.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      dispatch({ type: 'ADD_TOAST', payload: { type: 'success', message: 'Audio downloaded' } });
    } catch (error) {
      const errorMsg = await readBlobError(error);
      dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: errorMsg } });
    }
  }, [state.selectedVoiceId, state.voiceSettings, dispatch]);

  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: 'Speech recognition not supported in this browser' } });
      return null;
    }

    return new Promise((resolve, reject) => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'auto';

      dispatch({ type: 'SET_LISTENING', payload: true });

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        dispatch({ type: 'SET_LISTENING', payload: false });
        resolve(transcript);
      };

      recognition.onerror = (event) => {
        dispatch({ type: 'SET_LISTENING', payload: false });
        if (event.error === 'not-allowed') {
          dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: 'Microphone permission denied' } });
        }
        reject(event.error);
      };

      recognition.onend = () => {
        dispatch({ type: 'SET_LISTENING', payload: false });
      };

      recognition.start();
    });
  }, [dispatch]);

  const stopListening = useCallback(() => {
    dispatch({ type: 'SET_LISTENING', payload: false });
  }, [dispatch]);

  const loadVoices = useCallback(async () => {
    try {
      const voices = await fetchVoices();
      dispatch({ type: 'SET_VOICES', payload: voices });
    } catch (error) {
      dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: error.response?.data?.error || 'Failed to load voices' } });
    }
  }, [dispatch]);

  return {
    speak,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
    replaySpeaking,
    downloadAudio,
    startListening,
    stopListening,
    loadVoices,
    isSpeaking: state.isSpeaking,
    isListening: state.isListening,
  };
};

export default useVoice;
