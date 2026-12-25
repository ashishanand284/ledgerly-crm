/**
 * Routes Index
 * Central export of all route modules
 */
const authRoutes = require('./auth');
const clientRoutes = require('./clients');
const invoiceRoutes = require('./invoices');
const paymentRoutes = require('./payments');
const dashboardRoutes = require('./dashboard');
const reportsRoutes = require('./reports');
const notificationRoutes = require('./notifications');

module.exports = {
  authRoutes,
  clientRoutes,
  invoiceRoutes,
  paymentRoutes,
  dashboardRoutes,
  reportsRoutes,
  notificationRoutes
};