import axios from 'axios';

const API_BASE = '/api';
const REQUEST_TIMEOUT = 30000;

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: REQUEST_TIMEOUT,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Request timed out. Please try again.'));
    }
    if (!error.response) {
      return Promise.reject(new Error('Network error. Please check your connection.'));
    }
    return Promise.reject(error);
  }
);

export const sendMessage = async (message, sessionId, signal) => {
  const response = await apiClient.post('/chat', { message, sessionId }, { signal });
  return response.data;
};

export const clearChatHistory = async (sessionId) => {
  const response = await apiClient.post('/chat/clear', { sessionId });
  return response.data;
};

export const generateSpeech = async (text, voiceId, settings) => {
  const response = await axios.post(`${API_BASE}/tts`, { text, voiceId, settings }, {
    responseType: 'blob',
    timeout: REQUEST_TIMEOUT,
  });
  return response.data;
};

export const fetchVoices = async () => {
  const response = await apiClient.get('/voices');
  return response.data.voices;
};
