const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const rateLimiter = require('../middleware/rateLimiter');

router.post('/register', rateLimiter, authController.register);
router.post('/login', rateLimiter, authController.login);
router.post('/logout', authController.logout);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgot-password', rateLimiter, authController.forgotPassword);
router.post('/reset-password', rateLimiter, authController.resetPassword);
router.get('/login-history', authController.getLoginHistory);


module.exports = router;
