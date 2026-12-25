/**
 * Payment Model
 * Tracks payments received for invoices
 */
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  invoiceId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'invoice_id',
    references: {
      model: 'invoices',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Paid'),
    defaultValue: 'Pending'
  },
  paymentDate: {
    type: DataTypes.DATEONLY,
    field: 'payment_date'
  },
  amountReceived: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    field: 'amount_received'
  },
  differenceAmount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    field: 'difference_amount'
  },
  remarks: {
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
  tableName: 'payments',
  timestamps: true,
  indexes: [
    { fields: ['invoice_id'] },
    { fields: ['status'] },
    { fields: ['payment_date'] }
  ]
});

module.exports = Payment;