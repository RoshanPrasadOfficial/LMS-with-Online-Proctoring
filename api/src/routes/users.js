const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.get('/', auth, roleGuard(['Admin']), userController.listUsers);
router.get('/:id', auth, roleGuard(['Admin','Examiner','Student']), userController.getUser);
router.post('/', auth, roleGuard(['Admin']), userController.createUser);
router.put('/:id', auth, roleGuard(['Admin']), userController.updateUser);
router.delete('/:id', auth, roleGuard(['Admin']), userController.deleteUser);
router.post('/bulk-upload', auth, roleGuard(['Admin']), userController.bulkUpload);

module.exports = router;
