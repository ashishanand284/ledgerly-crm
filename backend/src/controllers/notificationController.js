/**
 * Notification Controller
 * Handles notification/reminder operations
 */
const notificationService = require('../services/notificationService');
const { successResponse, validationError, notFound } = require('../middlewares/errorHandler');
const { createLogger } = require('../config/logger');

const logger = createLogger('notification-controller');

const notificationController = {
  /**
   * GET /api/notifications
   * Get all notifications
   */
  async findAll(req, res, next) {
    try {
      const { page = 1, limit = 20, isRead } = req.query;
      
      const result = await notificationService.findAll(req.user.id, {
        page: parseInt(page),
        limit: parseInt(limit),
        isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined
      });

      return successResponse(res, 'Notifications retrieved', result);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/notifications/unread-count
   * Get unread notification count
   */
  async getUnreadCount(req, res, next) {
    try {
      const count = await notificationService.getUnreadCount(req.user.id);
      return successResponse(res, 'Unread count retrieved', { count });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/notifications/:id/read
   * Mark notification as read
   */
  async markAsRead(req, res, next) {
    try {
      const id = parseInt(req.params.id);
      if (!id) {
        return validationError(res, [{ message: 'Invalid notification ID' }]);
      }

      const notification = await notificationService.markAsRead(id, req.user.id);
      if (!notification) {
        return notFound(res, 'Notification');
      }

      return successResponse(res, 'Notification marked as read');
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/notifications/read-all
   * Mark all notifications as read
   */
  async markAllAsRead(req, res, next) {
    try {
      await notificationService.markAllAsRead(req.user.id);
      return successResponse(res, 'All notifications marked as read');
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/notifications/:id
   * Delete notification
   */
  async delete(req, res, next) {
    try {
      const id = parseInt(req.params.id);
      if (!id) {
        return validationError(res, [{ message: 'Invalid notification ID' }]);
      }

      const deleted = await notificationService.delete(id, req.user.id);
      if (!deleted) {
        return notFound(res, 'Notification');
      }

      return successResponse(res, 'Notification deleted');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/notifications/process
   * Manually trigger reminder processing (for testing/admin)
   */
  async processReminders(req, res, next) {
    try {
      const result = await notificationService.processReminders();
      logger.info(`Reminder processing completed: ${result.notificationsCreated} new notifications`);
      return successResponse(res, 'Reminders processed', result);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = notificationController;