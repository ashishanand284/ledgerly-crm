/**
 * Notification Routes
 * GET /api/notifications
 * GET /api/notifications/unread-count
 * PUT /api/notifications/:id/read
 * PUT /api/notifications/read-all
 * DELETE /api/notifications/:id
 * POST /api/notifications/process
 */
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.use(authenticate);

router.get('/', notificationController.findAll);
router.get('/unread-count', notificationController.getUnreadCount);
router.put('/:id/read', notificationController.markAsRead);
router.put('/read-all', notificationController.markAllAsRead);
router.delete('/:id', notificationController.delete);

// Admin route for manual trigger
router.post('/process', notificationController.processReminders);

module.exports = router;