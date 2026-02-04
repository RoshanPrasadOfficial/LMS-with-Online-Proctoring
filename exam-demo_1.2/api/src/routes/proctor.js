const express = require('express');
const router = express.Router();
const proctor = require('../controllers/proctorController');
const auth = require('../middleware/auth');

router.post('/face-track', auth, proctor.faceTrack);
router.post('/multi-face', auth, proctor.multiFace);
router.post('/voice-detect', auth, proctor.voiceDetect);
router.post('/eye-movement', auth, proctor.eyeMovement);
router.post('/tab-switch', auth, proctor.tabSwitch);
router.post('/screen-exit', auth, proctor.screenExit);

module.exports = router;
