/**
 * Invoice Model
 * Represents invoices issued to clients
 */
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Invoice = sequelize.define('Invoice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'client_id',
    references: {
      model: 'clients',
      key: 'id'
    }
  },
  invoiceNumber: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    field: 'invoice_number'
  },
  invoiceDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'invoice_date'
  },
  baseAmount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    field: 'base_amount'
  },
  gstPercentage: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0,
    field: 'gst_percentage'
  },
  tdsPercentage: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0,
    field: 'tds_percentage'
  },
  gstAmount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    field: 'gst_amount'
  },
  totalAmount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    field: 'total_amount'
  },
  tdsAmount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    field: 'tds_amount'
  },
  netReceivable: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    field: 'net_receivable'
  },
  dueDate: {
    type: DataTypes.DATEONLY,
    field: 'due_date'
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Paid', 'Overdue'),
    defaultValue: 'Pending'
  },
  invoiceFile: {
    type: DataTypes.STRING(500),
    field: 'invoice_file'
  },
  notes: {
    type: DataTypes.TEXT
  },
  userId: {
    type: DataTypes.INTEGER,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'invoices',
  timestamps: true,
  indexes: [
    { fields: ['client_id'] },
    { fields: ['status'] },
    { fields: ['due_date'] },
    { fields: ['invoice_date'] }
  ]
});

module.exports = Invoice;