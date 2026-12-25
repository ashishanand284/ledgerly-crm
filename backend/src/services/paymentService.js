/**
 * Payment Service
 * Business logic for payment tracking operations
 */
const { Payment, Invoice, Client } = require('../models');
const { Op } = require('sequelize');
const { createLogger } = require('../config/logger');
const { calculatePaymentDifference } = require('../utils/calculations');
const invoiceService = require('./invoiceService');

const logger = createLogger('payment-service');

const paymentService = {
  /**
   * Create a new payment
   */
  async create(paymentData, userId) {
    logger.info(`Creating payment for invoice ${paymentData.invoiceId}`);
    
    // Verify invoice belongs to user
    const invoice = await Invoice.findOne({
      where: { id: paymentData.invoiceId, userId }
    });
    
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    // Calculate difference amount
    const differenceAmount = calculatePaymentDifference(
      invoice.totalAmount,
      paymentData.amountReceived
    );

    // Determine status based on amount received
    const status = paymentData.amountReceived >= invoice.totalAmount ? 'Paid' : 'Pending';

    // Create payment
    const payment = await Payment.create({
      ...paymentData,
      status,
      differenceAmount,
      userId
    });

    // Update invoice status
    await invoiceService.updateStatus(paymentData.invoiceId, userId);

    return payment;
  },

  /**
   * Get all payments with pagination and filters
   */
  async findAll(userId, options = {}) {
    const { 
      page = 1, 
      limit = 20, 
      invoiceId, 
      status,
      startDate,
      endDate 
    } = options;
    const offset = (page - 1) * limit;

    const where = { userId };
    
    if (invoiceId) {
      where.invoiceId = invoiceId;
    }
    
    if (status) {
      where.status = status;
    }
    
    if (startDate && endDate) {
      where.paymentDate = {
        [Op.between]: [startDate, endDate]
      };
    }

    const { count, rows } = await Payment.findAndCountAll({
      where,
      include: [{
        model: Invoice,
        as: 'invoice',
        include: [{
          model: Client,
          as: 'client',
          attributes: ['id', 'name']
        }],
        attributes: ['id', 'invoiceNumber', 'totalAmount']
      }],
      limit,
      offset,
      order: [['paymentDate', 'DESC'], ['createdAt', 'DESC']]
    });

    return {
      payments: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    };
  },

  /**
   * Get payment by ID
   */
  async findById(id, userId) {
    const payment = await Payment.findOne({
      where: { id, userId },
      include: [{
        model: Invoice,
        as: 'invoice',
        include: [{
          model: Client,
          as: 'client',
          attributes: ['id', 'name']
        }],
        attributes: ['id', 'invoiceNumber', 'totalAmount']
      }]
    });
    
    return payment;
  },

  /**
   * Update payment
   */
  async update(id, userId, updateData) {
    const payment = await Payment.findOne({
      where: { id, userId },
      include: [{ model: Invoice, as: 'invoice' }]
    });
    
    if (!payment) {
      return null;
    }

    // Recalculate difference if amount changed
    let differenceAmount = payment.differenceAmount;
    if (updateData.amountReceived !== undefined) {
      const invoice = payment.invoice;
      differenceAmount = calculatePaymentDifference(
        invoice.totalAmount,
        updateData.amountReceived
      );

      // Update status
      updateData.status = updateData.amountReceived >= invoice.totalAmount ? 'Paid' : 'Pending';
    }

    await payment.update({
      ...updateData,
      differenceAmount
    });

    // Update invoice status
    await invoiceService.updateStatus(payment.invoiceId, userId);

    return Payment.findByPk(id, {
      include: [{
        model: Invoice,
        as: 'invoice',
        include: [{ model: Client, as: 'client' }]
      }]
    });
  },

  /**
   * Delete payment
   */
  async delete(id, userId) {
    const payment = await Payment.findOne({
      where: { id, userId }
    });
    
    if (!payment) {
      return false;
    }

    const invoiceId = payment.invoiceId;
    await payment.destroy();

    // Update invoice status after deletion
    await invoiceService.updateStatus(invoiceId, userId);

    return true;
  },

  /**
   * Get payments for a specific invoice
   */
  async getByInvoice(invoiceId, userId) {
    const payments = await Payment.findAll({
      where: { invoiceId, userId },
      order: [['paymentDate', 'DESC']]
    });
    
    return payments;
  },

  /**
   * Get total paid for an invoice
   */
  async getTotalPaid(invoiceId, userId) {
    const result = await Payment.sum('amountReceived', {
      where: { invoiceId, userId, status: 'Paid' }
    });
    
    return result || 0;
  }
};

module.exports = paymentService;