/**
 * Notification Model
 * Stores reminder notifications for invoices
 */
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Notification = sequelize.define('Notification', {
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
  message: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  reminderDate: {
    type: DataTypes.DATEONLY,
    field: 'reminder_date'
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_read'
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
  tableName: 'notifications',
  timestamps: true,
  indexes: [
    { fields: ['invoice_id'] },
    { fields: ['is_read'] },
    { fields: ['reminder_date'] }
  ]
});

module.exports = Notification;