const express = require('express');
const router = express.Router();
const examAttempt = require('../controllers/examAttemptController');
const auth = require('../middleware/auth');

router.post('/start', examAttempt.startExam); // Removed auth for testing
router.post('/save-answer', examAttempt.saveAnswer); // Removed auth for testing
router.post('/submit', examAttempt.submitExam); // Removed auth for testing
router.get('/status', examAttempt.status); // Removed auth for testing

module.exports = router;
