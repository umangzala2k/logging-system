const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');

/**
 * @route   GET /api/logs
 * @desc    Get all logs with optional filtering and pagination
 * @access  Public
 */
router.get('/', logController.getLogs);

/**
 * @route   GET /api/logs/stats
 * @desc    Get log statistics
 * @access  Public
 */
router.get('/stats', logController.getLogStats);

module.exports = router;
