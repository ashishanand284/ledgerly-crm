/**
 * Reports Routes
 * GET /api/reports/monthly
 * GET /api/reports/outstanding
 * GET /api/reports/client-summary
 * GET /api/reports/gst
 * GET /api/reports/tds
 */
const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.use(authenticate);

router.get('/monthly', reportsController.getMonthlyReport);
router.get('/outstanding', reportsController.getOutstandingReport);
router.get('/client-summary', reportsController.getClientSummaryReport);
router.get('/gst', reportsController.getGstReport);
router.get('/tds', reportsController.getTdsReport);

module.exports = router;