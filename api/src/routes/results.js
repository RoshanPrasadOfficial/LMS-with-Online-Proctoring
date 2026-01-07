const express = require('express');
const router = express.Router();
const result = require('../controllers/resultController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.post('/evaluate', auth, roleGuard(['Admin','Examiner']), result.evaluate);
router.get('/exam/:exam_id', auth, roleGuard(['Admin','Examiner']), result.getExamResults);
router.get('/student/:student_id', auth, result.getStudentResults);
router.get('/rank/:exam_id', auth, roleGuard(['Admin','Examiner']), result.getRank);

module.exports = router;
