const express = require('express');
const router = express.Router();
const ttsController = require('../controllers/ttsController');

router.post('/tts', ttsController.generateSpeech);
router.get('/voices', ttsController.getVoices);

module.exports = router;
