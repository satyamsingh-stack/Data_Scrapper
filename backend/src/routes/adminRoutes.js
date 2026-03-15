const express = require('express');
const router = express.Router();
const { updateTokens } = require('../controllers/adminController');
const requireAdmin = require('../middleware/adminAuth');

router.post('/tokens', requireAdmin, updateTokens);

module.exports = router;
