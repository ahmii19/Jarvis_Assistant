const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const config = {
  port: process.env.PORT || 5000,
  groqApiKey: (process.env.GROQ_API_KEY || '').trim(),
  elevenLabsApiKey: (process.env.ELEVENLABS_API_KEY || '').trim(),
};

const validate = () => {
  const missing = [];
  if (!config.groqApiKey) missing.push('GROQ_API_KEY');
  if (!config.elevenLabsApiKey) missing.push('ELEVENLABS_API_KEY');
  return missing;
};

const requireApiKey = (service) => {
  if (service === 'groq' && !config.groqApiKey) {
    const err = new Error('GROQ_API_KEY is not set in .env file');
    err.status = 500;
    err.code = 'MISSING_API_KEY';
    throw err;
  }
  if (service === 'elevenlabs' && !config.elevenLabsApiKey) {
    const err = new Error('ELEVENLABS_API_KEY is not set in .env file');
    err.status = 500;
    err.code = 'MISSING_API_KEY';
    throw err;
  }
};

module.exports = { config, validate, requireApiKey };
