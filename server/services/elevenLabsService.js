const axios = require('axios');
const { config, requireApiKey } = require('../config/env');

const API_TIMEOUT = 30000;
const MAX_RETRIES = 2;
const ELEVENLABS_MODEL = 'eleven_multilingual_v2';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const logApiCall = (type, details) => {
  const timestamp = new Date().toISOString();
  console.log(`\x1b[35m[${timestamp}] ElevenLabs ${type}\x1b[0m`);
  if (details.request) {
    console.log(`\x1b[35m  Request URL: ${details.request.url}\x1b[0m`);
    if (details.request.body) {
      const safe = { ...details.request.body };
      if (safe.text) safe.text = safe.text.substring(0, 100) + '...';
      console.log(`\x1b[35m  Request body: ${JSON.stringify(safe)}\x1b[0m`);
    }
  }
  if (details.response) {
    console.log(`\x1b[35m  Response status: ${details.response.status}\x1b[0m`);
  }
  if (details.error) {
    console.log(`\x1b[31m  Error: ${details.error}\x1b[0m`);
  }
};

const parseErrorBody = async (error) => {
  if (!error.response) return null;
  if (error.response.data instanceof Buffer || error.response.data instanceof ArrayBuffer) {
    try {
      const text = Buffer.from(error.response.data).toString('utf8');
      return JSON.parse(text);
    } catch {
      return null;
    }
  }
  return error.response.data;
};

const textToSpeech = async (text, voiceId, settings) => {
  requireApiKey('elevenlabs');

  const voice = voiceId || '21m00Tcm4TlvDq8ikWAM';
  const stability = settings?.stability ?? 0.5;
  const similarityBoost = settings?.similarity_boost ?? 0.75;
  const styleExaggeration = settings?.style_exaggeration ?? 0.3;
  const speakerBoost = settings?.speaker_boost ?? true;
  const speed = settings?.speed ?? 1.0;

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice}`;
  const requestBody = {
    text,
    model_id: ELEVENLABS_MODEL,
    voice_settings: {
      stability,
      similarity_boost: similarityBoost,
      style: styleExaggeration,
      use_speaker_boost: speakerBoost,
      speed,
    },
  };

  logApiCall('REQUEST', {
    request: { url, body: requestBody },
  });

  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await axios.post(url, requestBody, {
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': config.elevenLabsApiKey,
        },
        responseType: 'arraybuffer',
        timeout: API_TIMEOUT,
      });

      logApiCall('RESPONSE', {
        request: { url },
        response: { status: response.status },
      });

      return Buffer.from(response.data);
    } catch (error) {
      lastError = error;

      const status = error.response?.status || 0;
      const errorBody = await parseErrorBody(error);
      const errorMsg = errorBody?.detail?.message || errorBody?.detail || error.message || 'Unknown error';

      logApiCall(`ERROR (attempt ${attempt}/${MAX_RETRIES})`, {
        request: { url },
        response: error.response ? { status, body: errorBody } : null,
        error: errorMsg,
      });

      if (error.code === 'ECONNABORTED') {
        if (attempt < MAX_RETRIES) {
          const delay = 2000 * attempt;
          console.log(`\x1b[33m  Timeout, retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})\x1b[0m`);
          await sleep(delay);
          continue;
        }
        throw Object.assign(new Error('ElevenLabs request timed out. Please try again.'), { status: 504 });
      }

      if (status === 401) {
        throw Object.assign(new Error('Invalid ElevenLabs API key. Please check your .env file.'), { status: 401 });
      }

      if (status === 429) {
        if (attempt < MAX_RETRIES) {
          const retryAfter = parseInt(error.response?.headers?.['retry-after'] || '5', 10);
          const delay = (isNaN(retryAfter) ? 5 : retryAfter) * 1000;
          console.log(`\x1b[33m  Rate limited, retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})\x1b[0m`);
          await sleep(delay);
          continue;
        }
        throw Object.assign(new Error('ElevenLabs rate limit exceeded. Please wait a moment and try again.'), { status: 429 });
      }

      if (status === 400) {
        throw Object.assign(new Error(`ElevenLabs request failed: ${errorMsg}`), { status: 400 });
      }

      if (status === 404) {
        throw Object.assign(new Error(`ElevenLabs voice '${voice}' not found.`), { status: 404 });
      }

      if (status === 422) {
        throw Object.assign(new Error(`ElevenLabs validation error: ${errorMsg}`), { status: 422 });
      }

      if (attempt < MAX_RETRIES) {
        const delay = 2000 * attempt;
        console.log(`\x1b[33m  API error, retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})\x1b[0m`);
        await sleep(delay);
        continue;
      }

      throw Object.assign(new Error(`Failed to generate speech: ${errorMsg}`), { status: status || 500 });
    }
  }

  throw Object.assign(new Error('Failed to generate speech after retries'), { status: 500 });
};

const getVoices = async () => {
  requireApiKey('elevenlabs');

  const url = 'https://api.elevenlabs.io/v1/voices';

  logApiCall('REQUEST', { request: { url } });

  try {
    const response = await axios.get(url, {
      headers: { 'xi-api-key': config.elevenLabsApiKey },
      timeout: API_TIMEOUT,
    });

    logApiCall('RESPONSE', {
      request: { url },
      response: { status: response.status },
    });

    return response.data.voices;
  } catch (error) {
    const status = error.response?.status || 0;
    const errorBody = error.response?.data;
    const errorMsg = errorBody?.detail?.message || errorBody?.detail || error.message || 'Unknown error';

    logApiCall('ERROR', {
      request: { url },
      response: error.response ? { status, body: errorBody } : null,
      error: errorMsg,
    });

    if (error.code === 'ECONNABORTED') {
      throw Object.assign(new Error('ElevenLabs request timed out. Please try again.'), { status: 504 });
    }

    if (status === 401) {
      throw Object.assign(new Error('Invalid ElevenLabs API key. Please check your .env file.'), { status: 401 });
    }

    throw Object.assign(new Error(`Failed to fetch voices: ${errorMsg}`), { status: status || 500 });
  }
};

module.exports = { textToSpeech, getVoices };
