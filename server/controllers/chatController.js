const geminiService = require('../services/geminiService');

const logRequest = (req) => {
  const timestamp = new Date().toISOString();
  console.log(`\x1b[36m[${timestamp}] ${req.method} ${req.originalUrl}\x1b[0m`);
  if (req.body && Object.keys(req.body).length > 0) {
    const safe = { ...req.body };
    if (safe.message) safe.message = safe.message.substring(0, 200) + (safe.message.length > 200 ? '...' : '');
    console.log(`  Body: ${JSON.stringify(safe)}`);
  }
};

const sendMessage = async (req, res) => {
  logRequest(req);
  try {
    const { message, sessionId } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
        error: 'Message is required',
        status: 400,
      });
    }
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required',
        error: 'Session ID is required',
        status: 400,
      });
    }
    const result = await geminiService.chat(sessionId, message.trim());
    console.log(`  Response: language=${result.language}, reply_length=${result.reply?.length || 0}`);
    res.json({ success: true, reply: result.reply, language: result.language });
  } catch (error) {
    const status = error.status || error.statusCode || 500;
    console.error(`  ERROR: ${error.message} (status=${status})`);
    res.status(status).json({
      success: false,
      message: error.message || 'Internal server error',
      error: error.message || 'Internal server error',
      status,
    });
  }
};

const clearChat = async (req, res) => {
  logRequest(req);
  try {
    const { sessionId } = req.body;
    if (sessionId) {
      geminiService.clearHistory(sessionId);
    }
    res.json({ success: true, message: 'Chat history cleared' });
  } catch (error) {
    const status = error.status || 500;
    console.error(`  ERROR: ${error.message}`);
    res.status(status).json({
      success: false,
      message: error.message || 'Failed to clear chat',
      error: error.message || 'Failed to clear chat',
      status,
    });
  }
};

module.exports = { sendMessage, clearChat };
