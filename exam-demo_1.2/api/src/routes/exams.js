const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.post('/', auth, roleGuard(['Admin','Examiner']), examController.createExam);
router.get('/', auth, examController.listExams);
router.get('/:id', auth, examController.getExam);
router.put('/:id', auth, roleGuard(['Admin','Examiner']), examController.updateExam);
router.delete('/:id', auth, roleGuard(['Admin']), examController.deleteExam);
router.post('/:id/publish', auth, roleGuard(['Admin','Examiner']), examController.publishExam);
router.post('/:id/assign-candidates', auth, roleGuard(['Admin','Examiner']), examController.assignCandidates);

module.exports = router;
