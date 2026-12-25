/**
 * Payment Controller
 * Handles payment tracking operations
 */
const paymentService = require('../services/paymentService');
const { successResponse, errorResponse, validationError, notFound } = require('../middlewares/errorHandler');
const { payments } = require('../utils/validation');
const { createLogger } = require('../config/logger');

const logger = createLogger('payment-controller');

const paymentController = {
  /**
   * POST /api/payments
   * Create a new payment
   */
  async create(req, res, next) {
    try {
      // Validate input
      const { error, value } = payments.create.validate(req.body);
      if (error) {
        return validationError(res, error.details);
      }

      const payment = await paymentService.create(value, req.user.id);
      logger.info(`Payment created for invoice ${payment.invoiceId}`);

      return successResponse(res, 'Payment recorded successfully', payment, 201);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/payments
   * Get all payments with pagination and filters
   */
  async findAll(req, res, next) {
    try {
      // Validate query params
      const { error, value } = payments.query.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const result = await paymentService.findAll(req.user.id, value);
      return successResponse(res, 'Payments retrieved successfully', result);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/payments/:id
   * Get payment by ID
   */
  async findById(req, res, next) {
    try {
      // Validate params
      const { error, value } = payments.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      const payment = await paymentService.findById(value.id, req.user.id);
      if (!payment) {
        return notFound(res, 'Payment');
      }

      return successResponse(res, 'Payment retrieved successfully', payment);
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/payments/:id
   * Update payment
   */
  async update(req, res, next) {
    try {
      // Validate params and body
      const paramsValidation = payments.params.validate(req.params);
      if (paramsValidation.error) {
        return validationError(res, paramsValidation.error.details);
      }

      const bodyValidation = payments.update.validate(req.body);
      if (bodyValidation.error) {
        return validationError(res, bodyValidation.error.details);
      }

      const payment = await paymentService.update(
        paramsValidation.value.id,
        req.user.id,
        bodyValidation.value
      );

      if (!payment) {
        return notFound(res, 'Payment');
      }

      logger.info(`Payment updated: ${payment.id}`);
      return successResponse(res, 'Payment updated successfully', payment);
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/payments/:id
   * Delete payment
   */
  async delete(req, res, next) {
    try {
      // Validate params
      const { error, value } = payments.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      const deleted = await paymentService.delete(value.id, req.user.id);
      if (!deleted) {
        return notFound(res, 'Payment');
      }

      logger.info(`Payment deleted: ${value.id}`);
      return successResponse(res, 'Payment deleted successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/payments/invoice/:invoiceId
   * Get all payments for a specific invoice
   */
  async getByInvoice(req, res, next) {
    try {
      const invoiceId = parseInt(req.params.invoiceId);
      if (!invoiceId) {
        return errorResponse(res, 'Invalid invoice ID', 400);
      }

      const payments = await paymentService.getByInvoice(invoiceId, req.user.id);
      return successResponse(res, 'Invoice payments retrieved', payments);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = paymentController;