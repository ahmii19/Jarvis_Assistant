const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

router.post('/chat', chatController.sendMessage);
router.post('/chat/clear', chatController.clearChat);

module.exports = router;
