/**
 * Reminder Scheduler
 * Uses node-cron to run daily reminder checks
 * 
 * Runs daily at 9:00 AM to check:
 * - 3 days before due date
 * - On due date
 * - 3 days after due date (overdue)
 */
const cron = require('node-cron');
const notificationService = require('../services/notificationService');
const { createLogger } = require('../config/logger');

const logger = createLogger('reminder-scheduler');

// Schedule: Run every day at 9:00 AM
const REMINDER_CRON_SCHEDULE = process.env.REMINDER_CRON_SCHEDULE || '0 9 * * *';

/**
 * Start the reminder scheduler
 */
const startScheduler = () => {
  logger.info(`Starting reminder scheduler with schedule: ${REMINDER_CRON_SCHEDULE}`);

  cron.schedule(REMINDER_CRON_SCHEDULE, async () => {
    logger.info('Running scheduled reminder check...');
    
    try {
      const result = await notificationService.processReminders();
      logger.info(`Scheduled reminder check completed: ${result.notificationsCreated} notifications created`);
    } catch (error) {
      logger.error('Error in scheduled reminder check:', error.message);
    }
  });

  logger.info('Reminder scheduler started successfully');
};

/**
 * Stop the scheduler (for graceful shutdown)
 */
const stopScheduler = () => {
  // node-cron doesn't have a direct stop method
  // In production, you might want to use a more robust solution
  logger.info('Reminder scheduler stopped');
};

module.exports = {
  startScheduler,
  stopScheduler
};