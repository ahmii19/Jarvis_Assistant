import React, { useEffect, useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';
import useChat from '../hooks/useChat';
import useVoice from '../hooks/useVoice';
import ChatWindow from '../components/chat/ChatWindow';
import ChatInput from '../components/chat/ChatInput';
import VoiceControl from '../components/chat/VoiceControl';

const Home = () => {
  const { state, dispatch } = useApp();
  const { send } = useChat();
  const { speak, startListening, stopListening, loadVoices } = useVoice();
  const lastResponseRef = useRef(null);

  useEffect(() => {
    const checkServer = async () => {
      try {
        const response = await fetch('/api/voices', { method: 'GET', signal: AbortSignal.timeout(3000) });
        if (response.ok) {
          dispatch({ type: 'SET_SERVER_STATUS', payload: 'online' });
        } else {
          dispatch({ type: 'SET_SERVER_STATUS', payload: 'offline' });
        }
      } catch {
        dispatch({ type: 'SET_SERVER_STATUS', payload: 'offline' });
      }
    };
    checkServer();
    const interval = setInterval(checkServer, 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  useEffect(() => {
    loadVoices();
  }, [loadVoices]);

  useEffect(() => {
    const handleRefresh = () => loadVoices();
    window.addEventListener('jarvis-refresh-voices', handleRefresh);
    return () => window.removeEventListener('jarvis-refresh-voices', handleRefresh);
  }, [loadVoices]);

  useEffect(() => {
    const handleSuggest = async (e) => {
      const text = e.detail;
      if (text) {
        const reply = await send(text);
        if (reply && state.selectedVoiceId) {
          lastResponseRef.current = reply;
          speak(reply);
        }
      }
    };
    window.addEventListener('jarvis-suggest', handleSuggest);
    return () => window.removeEventListener('jarvis-suggest', handleSuggest);
  }, [send, speak, state.selectedVoiceId]);

  const handleSendMessage = useCallback(async (text) => {
    const reply = await send(text);
    if (reply && state.selectedVoiceId && !reply.includes('API key')) {
      lastResponseRef.current = reply;
      speak(reply);
    }
  }, [send, speak, state.selectedVoiceId]);

  const handleStartListening = useCallback(async () => {
    try {
      const text = await startListening();
      return text;
    } catch {
      return null;
    }
  }, [startListening]);

  return (
    <div className="flex-1 flex flex-col relative">
      <ChatWindow />
      <VoiceControl lastResponse={lastResponseRef.current} />
      <ChatInput
        onSend={handleSendMessage}
        onStartListening={handleStartListening}
        onStopListening={stopListening}
        disabled={state.isProcessing}
        isListening={state.isListening}
      />
    </div>
  );
};

export default Home;
