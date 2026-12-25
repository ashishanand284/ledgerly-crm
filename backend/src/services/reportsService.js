/**
 * Reports Service
 * Business logic for generating various financial reports
 */
const { Invoice, Client, Payment } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../models');
const { createLogger } = require('../config/logger');

const logger = createLogger('reports-service');

const reportsService = {
  /**
   * Monthly Revenue Report
   * Shows revenue by month for a given year
   */
  async getMonthlyReport(userId, year, month) {
    const targetYear = year || new Date().getFullYear();
    const targetMonth = month || new Date().getMonth() + 1;

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0);

    // Get all paid invoices for the month
    const invoices = await Invoice.findAll({
      where: {
        userId,
        status: 'Paid',
        invoiceDate: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name']
      }],
      order: [['invoiceDate', 'ASC']]
    });

    // Calculate totals
    const totalBaseAmount = invoices.reduce((sum, inv) => sum + parseFloat(inv.baseAmount), 0);
    const totalGst = invoices.reduce((sum, inv) => sum + parseFloat(inv.gstAmount), 0);
    const totalTds = invoices.reduce((sum, inv) => sum + parseFloat(inv.tdsAmount), 0);
    const totalRevenue = invoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);

    return {
      period: `${startDate.toLocaleString('default', { month: 'long' })} ${targetYear}`,
      invoices: invoices.map(inv => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        clientName: inv.client?.name,
        invoiceDate: inv.invoiceDate,
        baseAmount: parseFloat(inv.baseAmount),
        gstAmount: parseFloat(inv.gstAmount),
        tdsAmount: parseFloat(inv.tdsAmount),
        totalAmount: parseFloat(inv.totalAmount)
      })),
      summary: {
        totalInvoices: invoices.length,
        totalBaseAmount: parseFloat(totalBaseAmount.toFixed(2)),
        totalGst: parseFloat(totalGst.toFixed(2)),
        totalTds: parseFloat(totalTds.toFixed(2)),
        totalRevenue: parseFloat(totalRevenue.toFixed(2))
      }
    };
  },

  /**
   * Outstanding Payments Report
   * Shows all pending and overdue invoices
   */
  async getOutstandingReport(userId, options = {}) {
    const { page = 1, limit = 20, clientId } = options;
    const offset = (page - 1) * limit;

    const where = {
      userId,
      status: { [Op.in]: ['Pending', 'Overdue'] }
    };

    if (clientId) {
      where.clientId = clientId;
    }

    const { count, rows } = await Invoice.findAndCountAll({
      where,
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name', 'email', 'paymentCycleDays']
      }],
      order: [['dueDate', 'ASC']],
      limit,
      offset
    });

    // Calculate totals
    const totalOutstanding = rows.reduce((sum, inv) => sum + parseFloat(inv.netReceivable), 0);
    const totalBaseAmount = rows.reduce((sum, inv) => sum + parseFloat(inv.baseAmount), 0);
    const totalGst = rows.reduce((sum, inv) => sum + parseFloat(inv.gstAmount), 0);

    // Group by status
    const byStatus = {
      pending: rows.filter(inv => inv.status === 'Pending'),
      overdue: rows.filter(inv => inv.status === 'Overdue')
    };

    return {
      invoices: rows.map(inv => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        clientName: inv.client?.name,
        clientEmail: inv.client?.email,
        invoiceDate: inv.invoiceDate,
        dueDate: inv.dueDate,
        baseAmount: parseFloat(inv.baseAmount),
        gstAmount: parseFloat(inv.gstAmount),
        totalAmount: parseFloat(inv.totalAmount),
        tdsAmount: parseFloat(inv.tdsAmount),
        netReceivable: parseFloat(inv.netReceivable),
        status: inv.status,
        daysOverdue: inv.status === 'Overdue' 
          ? Math.floor((new Date() - new Date(inv.dueDate)) / (1000 * 60 * 60 * 24))
          : 0
      })),
      summary: {
        totalInvoices: count,
        totalOutstanding: parseFloat(totalOutstanding.toFixed(2)),
        totalBaseAmount: parseFloat(totalBaseAmount.toFixed(2)),
        totalGst: parseFloat(totalGst.toFixed(2)),
        pendingCount: byStatus.pending.length,
        overdueCount: byStatus.overdue.length
      },
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        total: count
      }
    };
  },

  /**
   * Client Summary Report
   * Shows invoice statistics per client
   */
  async getClientSummaryReport(userId, clientId, options = {}) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    const where = { userId };
    if (clientId) {
      where.id = clientId;
    }

    const { count, rows } = await Client.findAndCountAll({
      where,
      include: [{
        model: Invoice,
        as: 'invoices',
        attributes: ['id', 'status', 'baseAmount', 'gstAmount', 'totalAmount', 'tdsAmount', 'netReceivable', 'invoiceDate']
      }],
      attributes: ['id', 'name', 'email', 'paymentCycleDays', 'gstNumber'],
      limit,
      offset
    });

    // Calculate summary per client
    const clientSummaries = rows.map(client => {
      const invoices = client.invoices || [];
      const paidInvoices = invoices.filter(inv => inv.status === 'Paid');
      const pendingInvoices = invoices.filter(inv => inv.status === 'Pending');
      const overdueInvoices = invoices.filter(inv => inv.status === 'Overdue');

      return {
        clientId: client.id,
        clientName: client.name,
        clientEmail: client.email,
        paymentCycleDays: client.paymentCycleDays,
        gstNumber: client.gstNumber,
        totalInvoices: invoices.length,
        paidCount: paidInvoices.length,
        pendingCount: pendingInvoices.length,
        overdueCount: overdueInvoices.length,
        totalBaseAmount: parseFloat(invoices.reduce((sum, inv) => sum + parseFloat(inv.baseAmount), 0).toFixed(2)),
        totalGst: parseFloat(invoices.reduce((sum, inv) => sum + parseFloat(inv.gstAmount), 0).toFixed(2)),
        totalRevenue: parseFloat(invoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0).toFixed(2)),
        totalOutstanding: parseFloat(
          [...pendingInvoices, ...overdueInvoices]
            .reduce((sum, inv) => sum + parseFloat(inv.netReceivable), 0)
            .toFixed(2)
        )
      };
    });

    return {
      clients: clientSummaries,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        total: count
      }
    };
  },

  /**
   * GST Report
   * Shows GST collected per period
   */
  async getGstReport(userId, startDate, endDate) {
    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), 0, 1);
    const end = endDate ? new Date(endDate) : new Date();

    const invoices = await Invoice.findAll({
      where: {
        userId,
        invoiceDate: {
          [Op.between]: [start, end]
        },
        gstAmount: { [Op.gt]: 0 }
      },
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name', 'gstNumber']
      }],
      order: [['invoiceDate', 'ASC']]
    });

    // Group by GST percentage
    const byGstRate = {};
    invoices.forEach(inv => {
      const rate = inv.gstPercentage;
      if (!byGstRate[rate]) {
        byGstRate[rate] = {
          gstPercentage: rate,
          count: 0,
          baseAmount: 0,
          gstAmount: 0
        };
      }
      byGstRate[rate].count++;
      byGstRate[rate].baseAmount += parseFloat(inv.baseAmount);
      byGstRate[rate].gstAmount += parseFloat(inv.gstAmount);
    });

    // Format result
    const gstSummary = Object.values(byGstRate).map(rate => ({
      gstPercentage: parseFloat(rate.gstPercentage),
      invoiceCount: rate.count,
      baseAmount: parseFloat(rate.baseAmount.toFixed(2)),
      gstAmount: parseFloat(rate.gstAmount.toFixed(2))
    }));

    const totalGst = invoices.reduce((sum, inv) => sum + parseFloat(inv.gstAmount), 0);
    const totalBase = invoices.reduce((sum, inv) => sum + parseFloat(inv.baseAmount), 0);

    return {
      period: {
        start: start.toISOString().split('T')[0],
        end: end.toISOString().split('T')[0]
      },
      invoices: invoices.map(inv => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        clientName: inv.client?.name,
        clientGstNumber: inv.client?.gstNumber,
        invoiceDate: inv.invoiceDate,
        baseAmount: parseFloat(inv.baseAmount),
        gstPercentage: parseFloat(inv.gstPercentage),
        gstAmount: parseFloat(inv.gstAmount)
      })),
      summary: {
        totalInvoices: invoices.length,
        totalBaseAmount: parseFloat(totalBase.toFixed(2)),
        totalGst: parseFloat(totalGst.toFixed(2)),
        byGstRate: gstSummary
      }
    };
  },

  /**
   * TDS Report
   * Shows TDS deducted per period
   */
  async getTdsReport(userId, startDate, endDate) {
    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), 0, 1);
    const end = endDate ? new Date(endDate) : new Date();

    const invoices = await Invoice.findAll({
      where: {
        userId,
        invoiceDate: {
          [Op.between]: [start, end]
        },
        tdsAmount: { [Op.gt]: 0 }
      },
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name']
      }],
      order: [['invoiceDate', 'ASC']]
    });

    // Group by TDS percentage
    const byTdsRate = {};
    invoices.forEach(inv => {
      const rate = inv.tdsPercentage;
      if (!byTdsRate[rate]) {
        byTdsRate[rate] = {
          tdsPercentage: rate,
          count: 0,
          baseAmount: 0,
          tdsAmount: 0
        };
      }
      byTdsRate[rate].count++;
      byTdsRate[rate].baseAmount += parseFloat(inv.baseAmount);
      byTdsRate[rate].tdsAmount += parseFloat(inv.tdsAmount);
    });

    // Format result
    const tdsSummary = Object.values(byTdsRate).map(rate => ({
      tdsPercentage: parseFloat(rate.tdsPercentage),
      invoiceCount: rate.count,
      baseAmount: parseFloat(rate.baseAmount.toFixed(2)),
      tdsAmount: parseFloat(rate.tdsAmount.toFixed(2))
    }));

    const totalTds = invoices.reduce((sum, inv) => sum + parseFloat(inv.tdsAmount), 0);
    const totalBase = invoices.reduce((sum, inv) => sum + parseFloat(inv.baseAmount), 0);

    return {
      period: {
        start: start.toISOString().split('T')[0],
        end: end.toISOString().split('T')[0]
      },
      invoices: invoices.map(inv => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        clientName: inv.client?.name,
        invoiceDate: inv.invoiceDate,
        baseAmount: parseFloat(inv.baseAmount),
        tdsPercentage: parseFloat(inv.tdsPercentage),
        tdsAmount: parseFloat(inv.tdsAmount)
      })),
      summary: {
        totalInvoices: invoices.length,
        totalBaseAmount: parseFloat(totalBase.toFixed(2)),
        totalTds: parseFloat(totalTds.toFixed(2)),
        byTdsRate: tdsSummary
      }
    };
  }
};

module.exports = reportsService;