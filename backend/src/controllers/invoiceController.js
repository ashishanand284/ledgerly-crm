/**
 * Invoice Controller
 * Handles invoice CRUD operations with GST/TDS calculations
 */
const invoiceService = require('../services/invoiceService');
const { successResponse, errorResponse, validationError, notFound } = require('../middlewares/errorHandler');
const { invoices } = require('../utils/validation');
const { createLogger } = require('../config/logger');
const path = require('path');

const logger = createLogger('invoice-controller');

const invoiceController = {
  /**
   * POST /api/invoices
   * Create a new invoice
   */
  async create(req, res, next) {
    try {
      // Validate input
      const { error, value } = invoices.create.validate(req.body);
      if (error) {
        return validationError(res, error.details);
      }

      const invoice = await invoiceService.create(value, req.user.id);
      logger.info(`Invoice created: ${invoice.invoiceNumber}`);

      return successResponse(res, 'Invoice created successfully', invoice, 201);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/invoices
   * Get all invoices with pagination and filters
   */
  async findAll(req, res, next) {
    try {
      // Validate query params
      const { error, value } = invoices.query.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const result = await invoiceService.findAll(req.user.id, value);
      return successResponse(res, 'Invoices retrieved successfully', result);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/invoices/:id
   * Get invoice by ID
   */
  async findById(req, res, next) {
    try {
      // Validate params
      const { error, value } = invoices.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      const invoice = await invoiceService.findById(value.id, req.user.id);
      if (!invoice) {
        return notFound(res, 'Invoice');
      }

      return successResponse(res, 'Invoice retrieved successfully', invoice);
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/invoices/:id
   * Update invoice
   */
  async update(req, res, next) {
    try {
      // Validate params and body
      const paramsValidation = invoices.params.validate(req.params);
      if (paramsValidation.error) {
        return validationError(res, paramsValidation.error.details);
      }

      const bodyValidation = invoices.update.validate(req.body);
      if (bodyValidation.error) {
        return validationError(res, bodyValidation.error.details);
      }

      const invoice = await invoiceService.update(
        paramsValidation.value.id,
        req.user.id,
        bodyValidation.value
      );

      if (!invoice) {
        return notFound(res, 'Invoice');
      }

      logger.info(`Invoice updated: ${invoice.invoiceNumber}`);
      return successResponse(res, 'Invoice updated successfully', invoice);
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/invoices/:id
   * Delete invoice
   */
  async delete(req, res, next) {
    try {
      // Validate params
      const { error, value } = invoices.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      const deleted = await invoiceService.delete(value.id, req.user.id);
      if (!deleted) {
        return notFound(res, 'Invoice');
      }

      logger.info(`Invoice deleted: ${value.id}`);
      return successResponse(res, 'Invoice deleted successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/invoices/:id/upload
   * Upload invoice PDF
   */
  async uploadFile(req, res, next) {
    try {
      // Validate params
      const { error, value } = invoices.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      if (!req.file) {
        return errorResponse(res, 'No file uploaded', 400);
      }

      // Construct file path relative to uploads folder
      const filePath = path.join('uploads', req.file.filename);

      const invoice = await invoiceService.uploadFile(value.id, req.user.id, filePath);
      if (!invoice) {
        return notFound(res, 'Invoice');
      }

      logger.info(`Invoice file uploaded: ${invoice.invoiceNumber}`);
      return successResponse(res, 'Invoice file uploaded successfully', {
        invoiceFile: invoice.invoiceFile
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/invoices/:id/download
   * Download invoice PDF
   */
  async downloadFile(req, res, next) {
    try {
      const { error, value } = invoices.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      const invoice = await invoiceService.findById(value.id, req.user.id);
      if (!invoice) {
        return notFound(res, 'Invoice');
      }

      if (!invoice.invoiceFile) {
        return errorResponse(res, 'No file attached to this invoice', 404);
      }

      // Send file
      const filePath = path.resolve(invoice.invoiceFile);
      res.download(filePath);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/invoices/overdue
   * Get all overdue invoices
   */
  async getOverdue(req, res, next) {
    try {
      const invoices = await invoiceService.getOverdue(req.user.id);
      return successResponse(res, 'Overdue invoices retrieved', invoices);
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/invoices/:id/refresh-status
   * Manually refresh invoice status
   */
  async refreshStatus(req, res, next) {
    try {
      const { error, value } = invoices.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      const invoice = await invoiceService.updateStatus(value.id, req.user.id);
      if (!invoice) {
        return notFound(res, 'Invoice');
      }

      return successResponse(res, 'Invoice status refreshed', {
        status: invoice.status
      });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = invoiceController;