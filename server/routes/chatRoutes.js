const express = require('express');
const router = express.Router();
const { getChatResponse } = require('../controllers/chatController');
const auth = require('../middleware/authMiddleware'); // Only logged-in users can chat

router.post('/', auth, getChatResponse);

module.exports = router;