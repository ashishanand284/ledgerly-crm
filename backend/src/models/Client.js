/**
 * Client Model
 * Represents clients who receive invoices
 */
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Client = sequelize.define('Client', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  contactPerson: {
    type: DataTypes.STRING(100),
    field: 'contact_person'
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  phone: {
    type: DataTypes.STRING(20)
  },
  paymentCycleDays: {
    type: DataTypes.INTEGER,
    defaultValue: 30,
    field: 'payment_cycle_days',
    validate: {
      isIn: [[15, 30, 45, 60]]
    }
  },
  gstNumber: {
    type: DataTypes.STRING(50),
    field: 'gst_number'
  },
  defaultTdsPercentage: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0,
    field: 'default_tds_percentage'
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
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'clients',
  timestamps: true
});

module.exports = Client;