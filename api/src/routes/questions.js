const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.post('/', auth, roleGuard(['Admin','Examiner']), questionController.createQuestion);
router.get('/', auth, questionController.listQuestions);
router.put('/:id', auth, roleGuard(['Admin','Examiner']), questionController.updateQuestion);
router.delete('/:id', auth, roleGuard(['Admin']), questionController.deleteQuestion);
router.post('/import', auth, roleGuard(['Admin','Examiner']), questionController.importQuestions);

module.exports = router;
