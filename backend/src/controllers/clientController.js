/**
 * Client Controller
 * Handles client CRUD operations
 */
const clientService = require('../services/clientService');
const { successResponse, errorResponse, validationError, notFound } = require('../middlewares/errorHandler');
const { clients } = require('../utils/validation');
const { createLogger } = require('../config/logger');

const logger = createLogger('client-controller');

const clientController = {
  /**
   * POST /api/clients
   * Create a new client
   */
  async create(req, res, next) {
    try {
      // Validate input
      const { error, value } = clients.create.validate(req.body);
      if (error) {
        return validationError(res, error.details);
      }

      const client = await clientService.create(value, req.user.id);
      logger.info(`Client created: ${client.id} - ${client.name}`);

      return successResponse(res, 'Client created successfully', client, 201);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/clients
   * Get all clients with pagination
   */
  async findAll(req, res, next) {
    try {
      // Validate query params
      const { error, value } = clients.query.validate(req.query);
      if (error) {
        return validationError(res, error.details);
      }

      const result = await clientService.findAll(req.user.id, value);
      return successResponse(res, 'Clients retrieved successfully', result);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/clients/:id
   * Get client by ID
   */
  async findById(req, res, next) {
    try {
      // Validate params
      const { error, value } = clients.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      const client = await clientService.findById(value.id, req.user.id);
      if (!client) {
        return notFound(res, 'Client');
      }

      return successResponse(res, 'Client retrieved successfully', client);
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/clients/:id
   * Update client
   */
  async update(req, res, next) {
    try {
      // Validate params and body
      const paramsValidation = clients.params.validate(req.params);
      if (paramsValidation.error) {
        return validationError(res, paramsValidation.error.details);
      }

      const bodyValidation = clients.update.validate(req.body);
      if (bodyValidation.error) {
        return validationError(res, bodyValidation.error.details);
      }

      const client = await clientService.update(
        paramsValidation.value.id,
        req.user.id,
        bodyValidation.value
      );

      if (!client) {
        return notFound(res, 'Client');
      }

      logger.info(`Client updated: ${client.id}`);
      return successResponse(res, 'Client updated successfully', client);
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/clients/:id
   * Delete (soft delete) client
   */
  async delete(req, res, next) {
    try {
      // Validate params
      const { error, value } = clients.params.validate(req.params);
      if (error) {
        return validationError(res, error.details);
      }

      const deleted = await clientService.delete(value.id, req.user.id);
      if (!deleted) {
        return notFound(res, 'Client');
      }

      logger.info(`Client deleted: ${value.id}`);
      return successResponse(res, 'Client deleted successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/clients/stats
   * Get client statistics
   */
  async getStats(req, res, next) {
    try {
      const stats = await clientService.getStats(req.user.id);
      return successResponse(res, 'Client statistics', stats);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = clientController;