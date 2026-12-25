/**
 * Model Index
 * Sets up all Sequelize models and their associations
 */
const { sequelize } = require('../config/database');
const User = require('./User');
const Client = require('./Client');
const Invoice = require('./Invoice');
const Payment = require('./Payment');
const Notification = require('./Notification');

// Define Associations

// User -> Clients (one-to-many)
User.hasMany(Client, { foreignKey: 'userId', as: 'clients' });
Client.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User -> Invoices (one-to-many)
User.hasMany(Invoice, { foreignKey: 'userId', as: 'invoices' });
Invoice.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Client -> Invoices (one-to-many)
Client.hasMany(Invoice, { foreignKey: 'clientId', as: 'invoices' });
Invoice.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

// Invoice -> Payments (one-to-many)
Invoice.hasMany(Payment, { foreignKey: 'invoiceId', as: 'payments' });
Payment.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });

// Invoice -> Notifications (one-to-many)
Invoice.hasMany(Notification, { foreignKey: 'invoiceId', as: 'notifications' });
Notification.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });

// Export all models
module.exports = {
  sequelize,
  User,
  Client,
  Invoice,
  Payment,
  Notification
};