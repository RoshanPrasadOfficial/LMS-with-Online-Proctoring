const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

// 1. Global Question Bank Route (Used by the page we just made)
router.get('/', auth, questionController.listQuestions);

// 2. Specific Exam Questions Route 
// Move this ABOVE the generic /:id routes to avoid conflicts
router.get('/exam/:id', auth, questionController.getQuestionsByExam);

// 3. CRUD Operations
router.post('/', auth, roleGuard(['Admin','Examiner']), questionController.createQuestion);
router.put('/:id', auth, roleGuard(['Admin','Examiner']), questionController.updateQuestion);
router.delete('/:id', auth, roleGuard(['Admin', 'Examiner']), questionController.deleteQuestion);
router.post('/import', auth, roleGuard(['Admin','Examiner']), questionController.importQuestions);

module.exports = router;
