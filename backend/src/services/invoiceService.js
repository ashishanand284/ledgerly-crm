/**
 * Invoice Service
 * Business logic for invoice operations with GST/TDS calculations
 */
const { Invoice, Client, Payment } = require('../models');
const { Op } = require('sequelize');
const { createLogger } = require('../config/logger');
const { 
  calculateInvoiceAmounts, 
  calculateDueDate, 
  calculateInvoiceStatus 
} = require('../utils/calculations');

const logger = createLogger('invoice-service');

const invoiceService = {
  /**
   * Create a new invoice with automatic calculations
   */
  async create(invoiceData, userId) {
    logger.info(`Creating invoice ${invoiceData.invoiceNumber} for user ${userId}`);
    
    // Get client to determine payment cycle
    const client = await Client.findOne({
      where: { id: invoiceData.clientId, userId }
    });
    
    if (!client) {
      throw new Error('Client not found');
    }

    // Calculate amounts using the exact formulas
    const amounts = calculateInvoiceAmounts(
      invoiceData.baseAmount,
      invoiceData.gstPercentage || 0,
      invoiceData.tdsPercentage || client.defaultTdsPercentage || 0
    );

    // Calculate due date
    const dueDate = calculateDueDate(
      invoiceData.invoiceDate,
      client.paymentCycleDays
    );

    // Create invoice with calculated values
    const invoice = await Invoice.create({
      ...invoiceData,
      ...amounts,
      dueDate,
      status: 'Pending',
      userId
    });

    return invoice;
  },

  /**
   * Get all invoices with pagination and filters
   */
  async findAll(userId, options = {}) {
    const { 
      page = 1, 
      limit = 20, 
      clientId, 
      status,
      startDate,
      endDate 
    } = options;
    const offset = (page - 1) * limit;

    const where = { userId };
    
    if (clientId) {
      where.clientId = clientId;
    }
    
    if (status) {
      where.status = status;
    }
    
    if (startDate && endDate) {
      where.invoiceDate = {
        [Op.between]: [startDate, endDate]
      };
    }

    const { count, rows } = await Invoice.findAndCountAll({
      where,
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name', 'email']
      }],
      limit,
      offset,
      order: [['invoiceDate', 'DESC'], ['createdAt', 'DESC']]
    });

    // Update status for each invoice based on current date
    const invoices = await Promise.all(rows.map(async (invoice) => {
      const updatedInvoice = await this.updateStatus(invoice.id, userId);
      return updatedInvoice || invoice;
    }));

    return {
      invoices,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };
  },

  /**
   * Get invoice by ID
   */
  async findById(id, userId) {
    const invoice = await Invoice.findOne({
      where: { id, userId },
      include: [
        {
          model: Client,
          as: 'client',
          attributes: ['id', 'name', 'email', 'phone', 'paymentCycleDays', 'gstNumber']
        },
        {
          model: Payment,
          as: 'payments',
          attributes: ['id', 'paymentDate', 'amountReceived', 'status', 'differenceAmount']
        }
      ]
    });
    
    if (invoice) {
      // Update status before returning
      return this.updateStatus(id, userId);
    }
    
    return invoice;
  },

  /**
   * Update invoice
   */
  async update(id, userId, updateData) {
    const invoice = await Invoice.findOne({
      where: { id, userId },
      include: [{ model: Client, as: 'client' }]
    });
    
    if (!invoice) {
      return null;
    }

    // Recalculate amounts if baseAmount, gstPercentage, or tdsPercentage changed
    const baseAmount = updateData.baseAmount || invoice.baseAmount;
    const gstPercentage = updateData.gstPercentage ?? invoice.gstPercentage;
    const tdsPercentage = updateData.tdsPercentage ?? invoice.tdsPercentage;

    const amounts = calculateInvoiceAmounts(baseAmount, gstPercentage, tdsPercentage);

    // Recalculate due date if invoiceDate or client changed
    let dueDate = invoice.dueDate;
    if (updateData.invoiceDate || updateData.clientId) {
      const client = updateData.clientId 
        ? await Client.findByPk(updateData.clientId)
        : invoice.client;
      
      const invoiceDate = updateData.invoiceDate || invoice.invoiceDate;
      dueDate = calculateDueDate(invoiceDate, client.paymentCycleDays);
    }

    await invoice.update({
      ...updateData,
      ...amounts,
      dueDate
    });

    // Update status based on payments
    await this.updateStatus(id, userId);

    return Invoice.findByPk(id, {
      include: [
        { model: Client, as: 'client' },
        { model: Payment, as: 'payments' }
      ]
    });
  },

  /**
   * Delete invoice (soft delete)
   */
  async delete(id, userId) {
    const invoice = await Invoice.findOne({
      where: { id, userId }
    });
    
    if (!invoice) {
      return false;
    }

    // Soft delete - in production, consider archiving instead
    await invoice.destroy();
    return true;
  },

  /**
   * Update invoice status based on payments and due date
   */
  async updateStatus(id, userId) {
    const invoice = await Invoice.findOne({
      where: { id, userId },
      include: [{ model: Payment, as: 'payments' }]
    });

    if (!invoice) {
      return null;
    }

    // Calculate total paid
    const totalPaid = invoice.payments
      .filter(p => p.status === 'Paid')
      .reduce((sum, p) => sum + parseFloat(p.amountReceived), 0);

    // Determine status
    const newStatus = calculateInvoiceStatus(
      invoice.dueDate,
      totalPaid,
      invoice.totalAmount
    );

    if (invoice.status !== newStatus) {
      await invoice.update({ status: newStatus });
    }

    return Invoice.findByPk(id, {
      include: [
        { model: Client, as: 'client' },
        { model: Payment, as: 'payments' }
      ]
    });
  },

  /**
   * Upload invoice PDF
   */
  async uploadFile(id, userId, filePath) {
    const invoice = await Invoice.findOne({
      where: { id, userId }
    });
    
    if (!invoice) {
      return null;
    }

    await invoice.update({ invoiceFile: filePath });
    return invoice;
  },

  /**
   * Get overdue invoices
   */
  async getOverdue(userId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const invoices = await Invoice.findAll({
      where: {
        userId,
        status: 'Overdue'
      },
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name', 'email']
      }],
      order: [['dueDate', 'ASC']]
    });

    return invoices;
  }
};

module.exports = invoiceService;