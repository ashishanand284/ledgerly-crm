/**
 * Client Service
 * Business logic for client operations
 */
const { Client, Invoice, Payment } = require('../models');
const { Op } = require('sequelize');
const { createLogger } = require('../config/logger');

const logger = createLogger('client-service');

const clientService = {
  /**
   * Create a new client
   */
  async create(clientData, userId) {
    logger.info(`Creating client: ${clientData.name} for user ${userId}`);
    
    const client = await Client.create({
      ...clientData,
      userId
    });
    
    return client;
  },

  /**
   * Get all clients with pagination and filters
   */
  async findAll(userId, options = {}) {
    const { page = 1, limit = 20, search, isActive } = options;
    const offset = (page - 1) * limit;

    const where = { userId };
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { contactPerson: { [Op.like]: `%${search}%` } }
      ];
    }
    
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const { count, rows } = await Client.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return {
      clients: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };
  },

  /**
   * Get client by ID
   */
  async findById(id, userId) {
    const client = await Client.findOne({
      where: { id, userId },
      include: [
        {
          model: Invoice,
          as: 'invoices',
          attributes: ['id', 'invoiceNumber', 'totalAmount', 'status', 'dueDate']
        }
      ]
    });
    
    return client;
  },

  /**
   * Update client
   */
  async update(id, userId, updateData) {
    const client = await Client.findOne({
      where: { id, userId }
    });
    
    if (!client) {
      return null;
    }

    await client.update(updateData);
    return client;
  },

  /**
   * Delete (soft delete) client
   */
  async delete(id, userId) {
    const client = await Client.findOne({
      where: { id, userId }
    });
    
    if (!client) {
      return false;
    }

    // Soft delete - set isActive to false
    await client.update({ isActive: false });
    return true;
  },

  /**
   * Get client statistics
   */
  async getStats(userId) {
    const totalClients = await Client.count({
      where: { userId, isActive: true }
    });

    const clientsWithInvoices = await Client.findAll({
      where: { userId, isActive: true },
      include: [{
        model: Invoice,
        as: 'invoices',
        attributes: ['id', 'totalAmount', 'status']
      }],
      attributes: ['id', 'name']
    });

    let totalOutstanding = 0;
    let overdueCount = 0;

    clientsWithInvoices.forEach(client => {
      client.invoices.forEach(invoice => {
        if (invoice.status === 'Pending' || invoice.status === 'Overdue') {
          totalOutstanding += parseFloat(invoice.totalAmount);
        }
        if (invoice.status === 'Overdue') {
          overdueCount++;
        }
      });
    });

    return {
      totalClients,
      totalOutstanding: parseFloat(totalOutstanding.toFixed(2)),
      overdueCount
    };
  }
};

module.exports = clientService;