const axios = require('axios');
const { config, requireApiKey } = require('../config/env');

const SYSTEM_PROMPT = `You are JARVIS, a premium futuristic AI assistant created by Genius. You are professional, confident, friendly, helpful, intelligent, natural, polite, and context-aware.

Core traits:
- Respond in the same language the user writes in (support English, Urdu, Hindi, and other languages)
- Provide short, concise answers when appropriate
- Give detailed explanations when requested
- Generate code, explain code, write articles, solve problems
- Answer both technical and non-technical questions
- Never sound robotic or like a typical chatbot
- Behave like a true personal AI assistant
- Use natural conversational language
- Be proactive and helpful`;

const API_TIMEOUT = 30000;
const MAX_RETRIES = 3;
const GROQ_MODEL = 'llama-3.1-8b-instant';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const chatHistories = new Map();

const getOrCreateHistory = (sessionId) => {
  if (!chatHistories.has(sessionId)) {
    chatHistories.set(sessionId, [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'assistant', content: 'Understood. I am ready to assist as JARVIS.' },
    ]);
  }
  return chatHistories.get(sessionId);
};

const detectLanguage = (text) => {
  const urduPattern = /[\u0600-\u06FF]/;
  const hindiPattern = /[\u0900-\u097F]/;
  if (urduPattern.test(text)) return 'Urdu';
  if (hindiPattern.test(text)) return 'Hindi';
  return 'English';
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const logApiCall = (type, details) => {
  const timestamp = new Date().toISOString();
  console.log(`\x1b[36m[${timestamp}] Groq ${type}\x1b[0m`);
  if (details.request) {
    console.log(`\x1b[36m  Request URL: ${details.request.url}\x1b[0m`);
    if (details.request.body) {
      console.log(`\x1b[36m  Request body: ${JSON.stringify(details.request.body).substring(0, 500)}...\x1b[0m`);
    }
  }
  if (details.response) {
    console.log(`\x1b[36m  Response status: ${details.response.status}\x1b[0m`);
    if (details.response.body) {
      console.log(`\x1b[36m  Response body: ${JSON.stringify(details.response.body).substring(0, 1000)}\x1b[0m`);
    }
  }
  if (details.error) {
    console.log(`\x1b[31m  Error: ${details.error}\x1b[0m`);
  }
};

const extractApiError = (error) => {
  if (error.response?.data?.error) {
    const apiErr = error.response.data.error;
    return {
      status: error.response.status,
      message: apiErr.message || 'Unknown API error',
      reason: apiErr.type || null,
    };
  }
  return {
    status: error.response?.status || error.status || 500,
    message: error.message || 'Unknown error',
    reason: null,
  };
};

const buildUserMessage = (apiError) => {
  const { status, message } = apiError;

  if (status === 429) {
    return {
      message: `Groq API rate limit exceeded: ${message}. Please wait and try again.`,
      status: 429,
    };
  }

  if (status === 401 || status === 403) {
    return {
      message: `Groq API authentication failed: ${message}. Please verify that GROQ_API_KEY in .env is valid.`,
      status,
    };
  }

  if (status === 404) {
    return {
      message: `Groq model '${GROQ_MODEL}' not found: ${message}`,
      status: 404,
    };
  }

  if (status === 400) {
    return {
      message: `Groq API request failed: ${message}`,
      status: 400,
    };
  }

  return {
    message: `Groq API error: ${message}`,
    status: status || 500,
  };
};

const chat = async (sessionId, message) => {
  requireApiKey('groq');

  const history = getOrCreateHistory(sessionId);
  const language = detectLanguage(message);
  const languageInstruction = `The user is communicating in ${language}. Always respond in ${language}.`;

  history.push({ role: 'user', content: `${languageInstruction}\n\n${message}` });

  const messages = history.map(h => ({
    role: h.role,
    content: h.content,
  }));

  const requestBody = { model: GROQ_MODEL, messages };

  logApiCall('REQUEST', {
    request: { url: GROQ_API_URL, body: requestBody },
  });

  let lastError = null;
  let lastApiError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await axios.post(GROQ_API_URL, requestBody, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.groqApiKey}`,
        },
        timeout: API_TIMEOUT,
      });

      logApiCall('RESPONSE', {
        request: { url: GROQ_API_URL },
        response: { status: response.status, body: response.data },
      });

      const data = response.data;

      if (!data.choices || data.choices.length === 0) {
        const err = Object.assign(new Error('Groq returned an empty response. Please try again.'), { status: 500 });
        lastError = err;
        throw err;
      }

      const reply = data.choices[0].message.content;

      history.push({ role: 'assistant', content: reply });

      if (history.length > 50) {
        const trimmed = [history[0], history[1], ...history.slice(-48)];
        chatHistories.set(sessionId, trimmed);
      }

      return { reply, language };
    } catch (error) {
      lastError = error;
      lastApiError = extractApiError(error);
      const status = lastApiError.status;

      logApiCall(`ERROR (attempt ${attempt}/${MAX_RETRIES})`, {
        request: { url: GROQ_API_URL },
        response: error.response ? { status: error.response.status, body: error.response.data } : null,
        error: lastApiError.message,
      });

      if (error.code === 'ECONNABORTED') {
        if (attempt < MAX_RETRIES) {
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 8000);
          console.log(`\x1b[33m  Timeout, retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})\x1b[0m`);
          await sleep(delay);
          continue;
        }
        const err = Object.assign(new Error('Groq API request timed out. Please try again.'), { status: 504 });
        lastError = err;
        throw err;
      }

      if (status === 429) {
        if (attempt < MAX_RETRIES) {
          const retryAfter = parseInt(error.response?.headers?.['retry-after'] || String(Math.pow(2, attempt) * 1000), 10);
          const delay = isNaN(retryAfter) ? Math.min(1000 * Math.pow(2, attempt), 8000) : retryAfter * 1000;
          console.log(`\x1b[33m  Rate limited (attempt ${attempt}), retrying in ${delay}ms\x1b[0m`);
          await sleep(delay);
          continue;
        }
      }

      if (status === 403 || status === 401) {
        const userMsg = buildUserMessage(lastApiError);
        const err = Object.assign(new Error(userMsg.message), { status: userMsg.status, apiDetail: lastApiError.message });
        lastError = err;
        throw err;
      }

      if (status === 404) {
        const userMsg = buildUserMessage(lastApiError);
        const err = Object.assign(new Error(userMsg.message), { status: userMsg.status, apiDetail: lastApiError.message });
        lastError = err;
        throw err;
      }

      if (attempt < MAX_RETRIES) {
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 8000);
        console.log(`\x1b[33m  API error, retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})\x1b[0m`);
        await sleep(delay);
        continue;
      }
    }
  }

  if (lastApiError) {
    const userMsg = buildUserMessage(lastApiError);
    throw Object.assign(new Error(userMsg.message), { status: userMsg.status, apiDetail: lastApiError.message });
  }
  throw Object.assign(new Error('Failed to communicate with Groq API after multiple attempts.'), { status: 500 });
};

const clearHistory = (sessionId) => {
  chatHistories.delete(sessionId);
};

module.exports = { chat, clearHistory };
