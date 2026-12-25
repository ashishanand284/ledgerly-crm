/**
 * Dashboard Routes
 * GET /api/dashboard
 * GET /api/dashboard/status-distribution
 * GET /api/dashboard/top-clients
 * GET /api/dashboard/monthly-trend
 */
const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.use(authenticate);

router.get('/', dashboardController.getSummary);
router.get('/status-distribution', dashboardController.getStatusDistribution);
router.get('/top-clients', dashboardController.getTopClients);
router.get('/monthly-trend', dashboardController.getMonthlyTrend);

module.exports = router;