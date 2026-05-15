const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, getAllUsers, updateUserRole, requestAdminAccess } = require('../controllers/authController');
const { protect, superAdminOnly } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/request-admin', protect, requestAdminAccess);

// Super Admin Routes
router.get('/users', protect, superAdminOnly, getAllUsers);
router.put('/users/:id/role', protect, superAdminOnly, updateUserRole);

module.exports = router;
