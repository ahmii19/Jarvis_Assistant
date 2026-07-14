import { useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { sendMessage, clearChatHistory } from '../services/api';

const useChat = () => {
  const { state, dispatch } = useApp();
  const abortRef = useRef(null);

  const requestInFlight = useRef(false);

  const send = useCallback(async (content) => {
    if (!content.trim() || state.isProcessing || requestInFlight.current) return;
    requestInFlight.current = true;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
    dispatch({ type: 'SET_PROCESSING', payload: true });

    try {
      const result = await sendMessage(content.trim(), state.sessionId);

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.reply,
        timestamp: new Date().toISOString(),
        language: result.language,
      };

      dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });
      return result.reply;
    } catch (error) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: error.response?.data?.error || error.message || 'Failed to get response from JARVIS',
        timestamp: new Date().toISOString(),
        isError: true,
      };
      dispatch({ type: 'ADD_MESSAGE', payload: errorMessage });
      dispatch({ type: 'ADD_TOAST', payload: { type: 'error', message: errorMessage.content } });
      return null;
    } finally {
      requestInFlight.current = false;
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [state.isProcessing, state.sessionId, dispatch]);

  const clearChat = useCallback(async () => {
    try {
      await clearChatHistory(state.sessionId);
    } catch { }
    dispatch({ type: 'CLEAR_CHAT' });
    dispatch({ type: 'SET_SESSION_ID', payload: 'session-' + Date.now() });
  }, [state.sessionId, dispatch]);

  const deleteMessage = useCallback((messageId) => {
    dispatch({ type: 'DELETE_MESSAGE', payload: messageId });
  }, [dispatch]);

  const updateMessage = useCallback((messageId, updates) => {
    dispatch({ type: 'UPDATE_MESSAGE', payload: { id: messageId, updates } });
  }, [dispatch]);

  const toggleFavorite = useCallback((messageId) => {
    dispatch({ type: 'SET_FAVORITE', payload: messageId });
  }, [dispatch]);

  const regenerate = useCallback(async () => {
    const lastUserMsg = [...state.messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      const messagesCopy = [...state.messages];
      const lastAssistantIdx = messagesCopy.length - 1;
      if (messagesCopy[lastAssistantIdx]?.role === 'assistant') {
        dispatch({ type: 'DELETE_MESSAGE', payload: messagesCopy[lastAssistantIdx].id });
      }
      return send(lastUserMsg.content);
    }
    return null;
  }, [state.messages, dispatch, send]);

  const editAndResend = useCallback(async (messageId, newContent) => {
    const msgIndex = state.messages.findIndex(m => m.id === messageId);
    if (msgIndex === -1) return;

    const messagesToRemove = state.messages.slice(msgIndex);
    messagesToRemove.forEach(m => {
      if (m.id !== messageId) {
        dispatch({ type: 'DELETE_MESSAGE', payload: m.id });
      }
    });
    dispatch({ type: 'UPDATE_MESSAGE', payload: { id: messageId, updates: { content: newContent, edited: true } } });

    return send(newContent);
  }, [state.messages, dispatch, send]);

  return { send, clearChat, deleteMessage, updateMessage, toggleFavorite, regenerate, editAndResend };
};

export default useChat;
