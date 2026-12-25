/**
 * Main Server Entry Point
 * Internal Invoice & Payment Tracking System
 * 
 * Backend: Node.js + Express.js
 * Database: MySQL via Sequelize ORM
 * Authentication: JWT
 * Scheduler: node-cron
 */
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import configurations
const { sequelize, testConnection } = require('./config/database');
const { logger } = require('./config/logger');

// Import routes
const {
  authRoutes,
  clientRoutes,
  invoiceRoutes,
  paymentRoutes,
  dashboardRoutes,
  reportsRoutes,
  notificationRoutes
} = require('./routes');

// Import middlewares
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

// Import scheduler
const { startScheduler } = require('./jobs/reminderScheduler');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({ origin: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',') }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'Invoice Tracker API'
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start the server
 */
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Sync database models (creates tables if they don't exist)
    // In production, use migrations instead of sync()
    await sequelize.sync({ alter: true });
    logger.info('Database models synchronized');

    // Start the reminder scheduler
    startScheduler();

    // Start Express server
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on http://localhost:${PORT}`);
      logger.info(`📋 API Documentation: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  console.error('Stack:', error.stack);
  logger.error('Uncaught Exception:', error.message);
  logger.error('Stack:', error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
  console.error('Stack:', reason?.stack);
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start the server
startServer();

module.exports = app;
