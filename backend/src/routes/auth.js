/**
 * Auth Routes
 * POST /api/auth/login
 * POST /api/auth/register
 * GET /api/auth/me
 * POST /api/auth/logout
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');

// Public routes
router.post('/login', authController.login);
router.post('/register', authController.register);

// Protected routes
router.get('/me', authenticate, authController.me);
router.post('/logout', authenticate, authController.logout);

module.exports = router;