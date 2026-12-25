/**
 * Notification Service
 * Business logic for managing invoice reminders
 */
const { Notification, Invoice, Client } = require('../models');
const { Op } = require('sequelize');
const { createLogger } = require('../config/logger');

const logger = createLogger('notification-service');

const notificationService = {
  /**
   * Get all notifications for user
   */
  async findAll(userId, options = {}) {
    const { page = 1, limit = 20, isRead } = options;
    const offset = (page - 1) * limit;

    const where = { userId };
    if (isRead !== undefined) {
      where.isRead = isRead;
    }

    const { count, rows } = await Notification.findAndCountAll({
      where,
      include: [{
        model: Invoice,
        as: 'invoice',
        include: [{
          model: Client,
          as: 'client',
          attributes: ['id', 'name']
        }],
        attributes: ['id', 'invoiceNumber', 'totalAmount', 'dueDate']
      }],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    return {
      notifications: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };
  },

  /**
   * Get unread notification count
   */
  async getUnreadCount(userId) {
    const count = await Notification.count({
      where: { userId, isRead: false }
    });
    return count;
  },

  /**
   * Mark notification as read
   */
  async markAsRead(id, userId) {
    const notification = await Notification.findOne({
      where: { id, userId }
    });

    if (!notification) {
      return null;
    }

    await notification.update({ isRead: true });
    return notification;
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId) {
    await Notification.update(
      { isRead: true },
      { where: { userId, isRead: false } }
    );
    return true;
  },

  /**
   * Delete notification
   */
  async delete(id, userId) {
    const notification = await Notification.findOne({
      where: { id, userId }
    });

    if (!notification) {
      return false;
    }

    await notification.destroy();
    return true;
  },

  /**
   * Create a notification for an invoice
   */
  async createNotification(invoiceId, message, reminderDate) {
    const invoice = await Invoice.findByPk(invoiceId, {
      include: [{ model: Client, as: 'client' }]
    });

    if (!invoice) {
      return null;
    }

    const notification = await Notification.create({
      invoiceId,
      message,
      reminderDate,
      userId: invoice.userId
    });

    return notification;
  },

  /**
   * Process reminders for all invoices
   * Called by cron job - checks:
   * - 3 days before due date
   * - On due date
   * - 3 days after due date
   */
  async processReminders() {
    logger.info('Processing invoice reminders...');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const threeDaysBefore = new Date(today);
    threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);

    const threeDaysAfter = new Date(today);
    threeDaysAfter.setDate(threeDaysAfter.getDate() + 3);

    // Get all pending/overdue invoices
    const invoices = await Invoice.findAll({
      where: {
        status: { [Op.in]: ['Pending', 'Overdue'] }
      },
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name']
      }]
    });

    let notificationsCreated = 0;

    for (const invoice of invoices) {
      const dueDate = new Date(invoice.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      // Check if reminder already exists for this invoice and date combination
      const checkDate = dueDate.toISOString().split('T')[0];

      // 3 days before due date
      const threeDaysBeforeDate = new Date(dueDate);
      threeDaysBeforeDate.setDate(threeDaysBeforeDate.getDate() - 3);
      
      if (threeDaysBeforeDate >= today && threeDaysBeforeDate <= today) {
        const existingNotification = await Notification.findOne({
          where: {
            invoiceId: invoice.id,
            reminderDate: threeDaysBeforeDate.toISOString().split('T')[0]
          }
        });

        if (!existingNotification) {
          await this.createNotification(
            invoice.id,
            `Reminder: Invoice ${invoice.invoiceNumber} for ${invoice.client?.name} is due in 3 days (${invoice.dueDate})`,
            threeDaysBeforeDate.toISOString().split('T')[0]
          );
          notificationsCreated++;
        }
      }

      // On due date
      if (dueDate.getTime() === today.getTime()) {
        const existingNotification = await Notification.findOne({
          where: {
            invoiceId: invoice.id,
            reminderDate: checkDate
          }
        });

        if (!existingNotification) {
          await this.createNotification(
            invoice.id,
            `Reminder: Invoice ${invoice.invoiceNumber} for ${invoice.client?.name} is due today (${invoice.dueDate})`,
            checkDate
          );
          notificationsCreated++;
        }
      }

      // 3 days after due date (overdue)
      const threeDaysAfterDate = new Date(dueDate);
      threeDaysAfterDate.setDate(threeDaysAfterDate.getDate() + 3);

      if (threeDaysAfterDate.getTime() === today.getTime()) {
        const existingNotification = await Notification.findOne({
          where: {
            invoiceId: invoice.id,
            reminderDate: threeDaysAfterDate.toISOString().split('T')[0]
          }
        });

        if (!existingNotification) {
          await this.createNotification(
            invoice.id,
            `Alert: Invoice ${invoice.invoiceNumber} for ${invoice.client?.name} is 3 days overdue (due: ${invoice.dueDate})`,
            threeDaysAfterDate.toISOString().split('T')[0]
          );
          notificationsCreated++;
        }
      }
    }

    logger.info(`Created ${notificationsCreated} new notifications`);
    return { processed: invoices.length, notificationsCreated };
  }
};

module.exports = notificationService;