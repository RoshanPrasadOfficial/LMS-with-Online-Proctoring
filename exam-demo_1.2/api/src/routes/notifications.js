const express = require('express');
const router = express.Router();
const notif = require('../controllers/notificationController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.post('/email', auth, roleGuard(['Admin','Examiner']), notif.emailNotification);
router.post('/in-app', auth, notif.inAppNotification);

module.exports = router;
