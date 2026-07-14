import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

const STORAGE_KEYS = {
  theme: 'jarvis-theme',
  voiceId: 'jarvis-voice-id',
  voiceSettings: 'jarvis-voice-settings',
  chats: 'jarvis-chats',
  settings: 'jarvis-settings',
};

const loadFromStorage = (key, defaultValue) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { }
};

const initialState = {
  theme: loadFromStorage(STORAGE_KEYS.theme, 'dark'),
  sessionId: crypto.randomUUID ? crypto.randomUUID() : 'session-' + Date.now(),
  chats: loadFromStorage(STORAGE_KEYS.chats, []),
  currentChatId: null,
  messages: [],
  isProcessing: false,
  isListening: false,
  isSpeaking: false,
  selectedVoiceId: loadFromStorage(STORAGE_KEYS.voiceId, '21m00Tcm4TlvDq8ikWAM'),
  voiceSettings: loadFromStorage(STORAGE_KEYS.voiceSettings, {
    stability: 0.5,
    similarity_boost: 0.75,
    style_exaggeration: 0.3,
    speaker_boost: true,
    speed: 1.0,
  }),
  voices: [],
  sidebarOpen: true,
  settingsOpen: false,
  settingsView: null,
  toasts: [],
  serverStatus: 'checking',
  streamingText: '',
  isStreaming: false,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_THEME':
      saveToStorage(STORAGE_KEYS.theme, action.payload);
      return { ...state, theme: action.payload };

    case 'SET_SESSION_ID':
      return { ...state, sessionId: action.payload };

    case 'SET_CHATS':
      saveToStorage(STORAGE_KEYS.chats, action.payload);
      return { ...state, chats: action.payload };

    case 'SET_CURRENT_CHAT_ID':
      return { ...state, currentChatId: action.payload };

    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };

    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };

    case 'UPDATE_LAST_MESSAGE':
      const updated = [...state.messages];
      if (updated.length > 0) {
        updated[updated.length - 1] = { ...updated[updated.length - 1], ...action.payload };
      }
      return { ...state, messages: updated };

    case 'SET_PROCESSING':
      return { ...state, isProcessing: action.payload };

    case 'SET_LISTENING':
      return { ...state, isListening: action.payload };

    case 'SET_SPEAKING':
      return { ...state, isSpeaking: action.payload };

    case 'SET_SELECTED_VOICE_ID':
      saveToStorage(STORAGE_KEYS.voiceId, action.payload);
      return { ...state, selectedVoiceId: action.payload };

    case 'SET_VOICE_SETTINGS':
      saveToStorage(STORAGE_KEYS.voiceSettings, action.payload);
      return { ...state, voiceSettings: action.payload };

    case 'UPDATE_VOICE_SETTING':
      const newSettings = { ...state.voiceSettings, ...action.payload };
      saveToStorage(STORAGE_KEYS.voiceSettings, newSettings);
      return { ...state, voiceSettings: newSettings };

    case 'SET_VOICES':
      return { ...state, voices: action.payload };

    case 'SET_SIDEBAR_OPEN':
      return { ...state, sidebarOpen: action.payload };

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };

    case 'SET_SETTINGS_OPEN':
      return { ...state, settingsOpen: action.payload, settingsView: action.payload ? state.settingsView : null };

    case 'SET_SETTINGS_VIEW':
      return { ...state, settingsView: action.payload, settingsOpen: true };

    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, { id: Date.now(), ...action.payload }] };

    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) };

    case 'SET_SERVER_STATUS':
      return { ...state, serverStatus: action.payload };

    case 'SET_STREAMING':
      return { ...state, isStreaming: action.payload, streamingText: action.payload ? state.streamingText : '' };

    case 'SET_STREAMING_TEXT':
      return { ...state, streamingText: action.payload };

    case 'CLEAR_CHAT':
      return { ...state, messages: [], currentChatId: null };

    case 'DELETE_MESSAGE':
      return { ...state, messages: state.messages.filter(m => m.id !== action.payload) };

    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map(m => m.id === action.payload.id ? { ...m, ...action.payload.updates } : m),
      };

    case 'SET_FAVORITE':
      return {
        ...state,
        messages: state.messages.map(m => m.id === action.payload ? { ...m, favorited: !m.favorited } : m),
      };

    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (state.currentChatId) {
      const chat = state.chats.find(c => c.id === state.currentChatId);
      if (chat) {
        dispatch({ type: 'SET_MESSAGES', payload: chat.messages || [] });
      }
    }
  }, [state.currentChatId]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
