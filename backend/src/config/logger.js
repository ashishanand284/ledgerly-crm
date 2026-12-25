/**
 * Logger Configuration
 * Uses Pino for structured logging
 */
const pino = require('pino');
const path = require('path');

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV === 'development' ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname'
    }
  } : undefined,
  formatters: {
    level: (label) => {
      return { level: label };
    }
  }
});

// Create a child logger for specific modules
const createLogger = (name) => logger.child({ module: name });

module.exports = { logger, createLogger };