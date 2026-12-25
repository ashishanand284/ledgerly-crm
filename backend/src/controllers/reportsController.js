/**
 * Reports Controller
 * Handles generating various financial reports
 */
const reportsService = require('../services/reportsService');
const { successResponse, validationError } = require('../middlewares/errorHandler');
const { reports } = require('../utils/validation');
const { createLogger } = require('../config/logger');

const logger = createLogger('reports-controller');

const reportsController = {
  /**
   * GET /api/reports/monthly
   * Monthly revenue report
   */
  async getMonthlyReport(req, res, next) {
    try {
      const { error, value } = reports.monthly.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const report = await reportsService.getMonthlyReport(
        req.user.id,
        value.year,
        value.month
      );

      logger.info(`Monthly report generated for ${report.period}`);
      return successResponse(res, 'Monthly report retrieved', report);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/reports/outstanding
   * Outstanding payments report
   */
  async getOutstandingReport(req, res, next) {
    try {
      const { error, value } = reports.outstanding.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const report = await reportsService.getOutstandingReport(req.user.id, value);
      return successResponse(res, 'Outstanding report retrieved', report);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/reports/client-summary
   * Client-wise summary report
   */
  async getClientSummaryReport(req, res, next) {
    try {
      const { error, value } = reports.clientSummary.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const report = await reportsService.getClientSummaryReport(
        req.user.id,
        value.clientId,
        value
      );

      return successResponse(res, 'Client summary report retrieved', report);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/reports/gst
   * GST report
   */
  async getGstReport(req, res, next) {
    try {
      const { error, value } = reports.gst.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const report = await reportsService.getGstReport(
        req.user.id,
        value.startDate,
        value.endDate
      );

      logger.info(`GST report generated for period ${report.period.start} to ${report.period.end}`);
      return successResponse(res, 'GST report retrieved', report);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/reports/tds
   * TDS report
   */
  async getTdsReport(req, res, next) {
    try {
      const { error, value } = reports.tds.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const report = await reportsService.getTdsReport(
        req.user.id,
        value.startDate,
        value.endDate
      );

      logger.info(`TDS report generated for period ${report.period.start} to ${report.period.end}`);
      return successResponse(res, 'TDS report retrieved', report);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = reportsController;