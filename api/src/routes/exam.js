const express = require('express');
const router = express.Router();
const examAttempt = require('../controllers/examAttemptController');
const auth = require('../middleware/auth');

router.post('/start', auth, examAttempt.startExam); 
router.post('/save-answer', auth, examAttempt.saveAnswer); 
router.post('/submit', auth, examAttempt.submitExam); 
router.get('/status', auth, examAttempt.status); 

module.exports = router;
