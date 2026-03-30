const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// =============================
// AUTH ROUTES
// =============================

// User Registration
router.post('/signup', authController.signupValidators, authController.signup);

// User Login
router.post('/login', authController.loginValidators, authController.login);

// Get current logged-in user
router.get('/me', authMiddleware, authController.me);

// User Logout
router.post('/logout', authController.logout);

module.exports = router;