const express = require('express');
const cors = require('cors');
const path = require('path');
const { config, validate } = require('./config/env');
const chatRoutes = require('./routes/chatRoutes');
const ttsRoutes = require('./routes/ttsRoutes');
const errorHandler = require('./middleware/errorHandler');

process.on('unhandledRejection', (reason, promise) => {
  const timestamp = new Date().toISOString();
  console.error(`\x1b[31m[${timestamp}] UNHANDLED PROMISE REJECTION\x1b[0m`);
  console.error(`\x1b[31m  Reason: ${reason instanceof Error ? reason.message : reason}\x1b[0m`);
  if (reason instanceof Error && reason.stack) {
    console.error(`\x1b[31m  Stack: ${reason.stack.split('\n').slice(0, 5).join('\n')}\x1b[0m`);
  }
});

process.on('uncaughtException', (error) => {
  const timestamp = new Date().toISOString();
  console.error(`\x1b[31m[${timestamp}] UNCAUGHT EXCEPTION\x1b[0m`);
  console.error(`\x1b[31m  Message: ${error.message}\x1b[0m`);
  console.error(`\x1b[31m  Stack: ${error.stack}\x1b[0m`);
  if (error.code === 'EADDRINUSE') {
    console.error(`\x1b[31mPort ${config.port} is already in use. Please use a different port.\x1b[0m`);
    process.exit(1);
  }
});

const app = express();

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`\x1b[32m[${timestamp}] ${req.method} ${req.originalUrl}\x1b[0m`);
  next();
});

app.use('/api', chatRoutes);
app.use('/api', ttsRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    error: 'Not found',
    status: 404,
  });
});

app.use(errorHandler);

const PORT = config.port;

const missing = validate();
if (missing.length > 0) {
  console.warn(`\x1b[33mWarning: Missing environment variables: ${missing.join(', ')}\x1b[0m`);
  console.warn('\x1b[33mPlease create a .env file with these values.\x1b[0m');
}

app.listen(PORT, () => {
  console.log(`\x1b[36m\x1b[1mJARVIS AI Server running on http://localhost:${PORT}\x1b[0m`);
  console.log(`\x1b[36mAPI Endpoints:\x1b[0m`);
  console.log(`\x1b[36m  POST /api/chat\x1b[0m`);
  console.log(`\x1b[36m  POST /api/chat/clear\x1b[0m`);
  console.log(`\x1b[36m  POST /api/tts\x1b[0m`);
  console.log(`\x1b[36m  GET  /api/voices\x1b[0m`);
});
