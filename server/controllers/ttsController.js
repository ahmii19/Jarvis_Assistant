const elevenLabsService = require('../services/elevenLabsService');

const logRequest = (req) => {
  const timestamp = new Date().toISOString();
  console.log(`\x1b[35m[${timestamp}] ${req.method} ${req.originalUrl}\x1b[0m`);
  if (req.body && Object.keys(req.body).length > 0) {
    const safe = { ...req.body };
    if (safe.text) safe.text = safe.text.substring(0, 100) + (safe.text.length > 100 ? '...' : '');
    if (safe.voiceId) safe.voiceId = safe.voiceId;
    console.log(`  Body: ${JSON.stringify(safe)}`);
  }
};

const generateSpeech = async (req, res) => {
  logRequest(req);
  try {
    const { text, voiceId, settings } = req.body;
    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Text is required',
        error: 'Text is required',
        status: 400,
      });
    }
    const audioBuffer = await elevenLabsService.textToSpeech(text, voiceId, settings);
    console.log(`  Audio size: ${audioBuffer.length} bytes`);
    res.set('Content-Type', 'audio/mpeg');
    res.set('Content-Length', audioBuffer.length);
    res.send(audioBuffer);
  } catch (error) {
    const status = error.status || error.statusCode || 500;
    console.error(`  ERROR: ${error.message} (status=${status})`);
    if (status !== 500 && !req.headers.accept?.includes('audio')) {
      return res.status(status).json({
        success: false,
        message: error.message || 'Failed to generate speech',
        error: error.message || 'Failed to generate speech',
        status,
      });
    }
    res.status(status).json({
      success: false,
      message: error.message || 'Failed to generate speech',
      error: error.message || 'Failed to generate speech',
      status,
    });
  }
};

const getVoices = async (req, res) => {
  logRequest(req);
  try {
    const voices = await elevenLabsService.getVoices();
    res.json({ success: true, voices });
  } catch (error) {
    const status = error.status || error.statusCode || 500;
    console.error(`  ERROR: ${error.message} (status=${status})`);
    res.status(status).json({
      success: false,
      message: error.message || 'Failed to fetch voices',
      error: error.message || 'Failed to fetch voices',
      status,
    });
  }
};

module.exports = { generateSpeech, getVoices };
