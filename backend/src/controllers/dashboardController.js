/**
 * Dashboard Controller
 * Handles dashboard statistics and insights
 */
const dashboardService = require('../services/dashboardService');
const { successResponse, validationError } = require('../middlewares/errorHandler');
const { dashboard } = require('../utils/validation');
const { createLogger } = require('../config/logger');

const logger = createLogger('dashboard-controller');

const dashboardController = {
  /**
   * GET /api/dashboard
   * Get dashboard summary statistics
   */
  async getSummary(req, res, next) {
    try {
      // Validate query params (optional)
      const { error } = dashboard.query.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const summary = await dashboardService.getSummary(req.user.id);
      logger.info(`Dashboard summary retrieved for user ${req.user.id}`);

      return successResponse(res, 'Dashboard data retrieved', summary);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/dashboard/status-distribution
   * Get invoice status distribution
   */
  async getStatusDistribution(req, res, next) {
    try {
      const distribution = await dashboardService.getStatusDistribution(req.user.id);
      return successResponse(res, 'Status distribution retrieved', distribution);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/dashboard/top-clients
   * Get top clients by outstanding amount
   */
  async getTopClients(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 5;
      const clients = await dashboardService.getTopClients(req.user.id, limit);
      return successResponse(res, 'Top clients retrieved', clients);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/dashboard/monthly-trend
   * Get monthly revenue trend (last 6 months)
   */
  async getMonthlyTrend(req, res, next) {
    try {
      const trend = await dashboardService.getMonthlyTrend(req.user.id);
      return successResponse(res, 'Monthly trend retrieved', trend);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = dashboardController;