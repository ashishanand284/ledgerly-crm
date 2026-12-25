/**
 * Dashboard Service
 * Business logic for dashboard statistics and insights
 */
const { Invoice, Client, Payment } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../models');
const { createLogger } = require('../config/logger');

const logger = createLogger('dashboard-service');

const dashboardService = {
  /**
   * Get dashboard summary statistics
   */
  async getSummary(userId) {
    logger.info(`Getting dashboard summary for user ${userId}`);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Total outstanding (Pending + Overdue invoices)
    const outstandingResult = await Invoice.findAll({
      where: {
        userId,
        status: { [Op.in]: ['Pending', 'Overdue'] }
      },
      attributes: [
        [sequelize.fn('SUM', sequelize.col('net_receivable')), 'total']
      ],
      raw: true
    });
    const totalOutstanding = parseFloat(outstandingResult[0]?.total || 0);

    // Overdue invoices count and amount
    const overdueInvoices = await Invoice.findAll({
      where: {
        userId,
        status: 'Overdue'
      },
      attributes: ['id', 'invoiceNumber', 'netReceivable', 'dueDate', 'clientId']
    });
    const overdueCount = overdueInvoices.length;
    const overdueAmount = overdueInvoices.reduce((sum, inv) => sum + parseFloat(inv.netReceivable), 0);

    // Paid this month
    const paidThisMonthResult = await Payment.findAll({
      where: {
        userId,
        status: 'Paid',
        paymentDate: {
          [Op.between]: [startOfMonth, endOfMonth]
        }
      },
      attributes: [
        [sequelize.fn('SUM', sequelize.col('amount_received')), 'total']
      ],
      raw: true
    });
    const paidThisMonth = parseFloat(paidThisMonthResult[0]?.total || 0);

    // Pending invoices
    const pendingInvoices = await Invoice.findAll({
      where: {
        userId,
        status: 'Pending'
      },
      attributes: ['id', 'invoiceNumber', 'netReceivable', 'dueDate', 'clientId']
    });
    const pendingCount = pendingInvoices.length;
    const pendingAmount = pendingInvoices.reduce((sum, inv) => sum + parseFloat(inv.netReceivable), 0);

    // Get client details for recent invoices
    const recentInvoices = await Invoice.findAll({
      where: { userId },
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name']
      }],
      order: [['invoiceDate', 'DESC']],
      limit: 5
    });

    return {
      summary: {
        totalOutstanding,
        overdueCount,
        overdueAmount,
        pendingCount,
        pendingAmount,
        paidThisMonth
      },
      recentInvoices: recentInvoices.map(inv => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        baseAmount: inv.baseAmount,
        gstAmount: inv.gstAmount,
        totalAmount: inv.totalAmount,
        tdsAmount: inv.tdsAmount,
        netReceivable: inv.netReceivable,
        status: inv.status,
        dueDate: inv.dueDate,
        clientName: inv.client?.name
      }))
    };
  },

  /**
   * Get revenue chart data for the last N months
   */
  async getRevenueChart(userId, months = 6) {
    const monthsData = [];
    const today = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      // Revenue (paid invoices)
      const paidResult = await Invoice.findAll({
        where: {
          userId,
          status: 'Paid',
          invoiceDate: {
            [Op.between]: [date, endDate]
          }
        },
        attributes: [
          [sequelize.fn('SUM', sequelize.col('total_amount')), 'total']
        ],
        raw: true
      });

      // Outstanding at end of month
      const outstandingResult = await Invoice.findAll({
        where: {
          userId,
          status: { [Op.in]: ['Pending', 'Overdue'] },
          dueDate: { [Op.lte]: endDate }
        },
        attributes: [
          [sequelize.fn('SUM', sequelize.col('net_receivable')), 'total']
        ],
        raw: true
      });

      monthsData.push({
        month: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
        revenue: parseFloat(paidResult[0]?.total || 0),
        outstanding: parseFloat(outstandingResult[0]?.total || 0)
      });
    }

    return monthsData;
  }
};

module.exports = dashboardService;