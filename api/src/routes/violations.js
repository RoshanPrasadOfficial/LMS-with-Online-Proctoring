const express = require('express');
const router = express.Router();
const violation = require('../controllers/violationController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.post('/add', auth, roleGuard(['Admin','Examiner']), violation.addViolation);
router.get('/exam/:exam_id', auth, roleGuard(['Admin','Examiner']), violation.getByExam);
router.post('/warning', auth, roleGuard(['Admin','Examiner']), violation.warning);
router.post('/terminate', auth, roleGuard(['Admin','Examiner']), violation.terminate);

module.exports = router;
