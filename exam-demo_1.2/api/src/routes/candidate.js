const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidateController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.post('/face-enroll', auth, roleGuard(['Student']), candidateController.faceEnroll);
router.post('/face-verify', auth, candidateController.faceVerify);
router.post('/block/:id', auth, roleGuard(['Admin','Examiner']), candidateController.block);
router.post('/unblock/:id', auth, roleGuard(['Admin','Examiner']), candidateController.unblock);

module.exports = router;
