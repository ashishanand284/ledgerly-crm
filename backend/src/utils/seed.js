/**
 * Seed Data Utility
 * Creates default admin user and sample data for testing
 */
const { User, Client, Invoice, Payment } = require('../models');
const { sequelize } = require('../models');
const { calculateInvoiceAmounts, calculateDueDate } = require('../utils/calculations');
const { createLogger } = require('../config/logger');

const logger = createLogger('seed-data');

/**
 * Create default admin user
 */
const seedAdminUser = async () => {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminPassword || adminPassword.length < 12) {
    throw new Error('Set SEED_ADMIN_PASSWORD to at least 12 characters before seeding.');
  }
  
  const existingAdmin = await User.findOne({ where: { email: adminEmail } });
  
  if (existingAdmin) {
    logger.info('Admin user already exists');
    return existingAdmin;
  }

  const admin = await User.create({
    email: adminEmail,
    password: adminPassword,
    name: 'Admin'
  });

  logger.info(`Admin user created: ${adminEmail}`);
  return admin;
};

/**
 * Create sample clients
 */
const seedClients = async (userId) => {
  const clients = [
    {
      name: 'Acme Corporation',
      contactPerson: 'John Smith',
      email: 'john@acme.example',
      phone: '+91 9876543210',
      paymentCycleDays: 30,
      gstNumber: '27AABCU9603R1ZM',
      defaultTdsPercentage: 10,
      notes: 'Premium client, always pays on time'
    },
    {
      name: 'Tech Solutions Ltd',
      contactPerson: 'Sarah Johnson',
      email: 'sarah@techsolutions.example',
      phone: '+91 9876543211',
      paymentCycleDays: 45,
      gstNumber: '29AABCU9603R1ZN',
      defaultTdsPercentage: 10,
      notes: 'IT services provider'
    },
    {
      name: 'Global Industries',
      contactPerson: 'Mike Williams',
      email: 'mike@globalind.example',
      phone: '+91 9876543212',
      paymentCycleDays: 30,
      gstNumber: '27AABCU9603R1ZO',
      defaultTdsPercentage: 5,
      notes: 'Manufacturing unit'
    },
    {
      name: 'Creative Agency',
      contactPerson: 'Emily Brown',
      email: 'emily@creativeagency.example',
      phone: '+91 9876543213',
      paymentCycleDays: 15,
      defaultTdsPercentage: 10,
      notes: 'Marketing and design agency'
    },
    {
      name: 'StartUp Inc',
      contactPerson: 'David Lee',
      email: 'david@startupinc.example',
      phone: '+91 9876543214',
      paymentCycleDays: 60,
      gstNumber: '27AABCU9603R1ZP',
      defaultTdsPercentage: 10,
      notes: 'New startup, growing business'
    }
  ];

  const createdClients = await Client.bulkCreate(
    clients.map(client => ({ ...client, userId }))
  );

  logger.info(`Created ${createdClients.length} sample clients`);
  return createdClients;
};

/**
 * Create sample invoices
 */
const seedInvoices = async (userId, clients) => {
  const today = new Date();
  
  const invoices = [
    // Paid invoices
    {
      clientId: clients[0].id,
      invoiceNumber: 'INV-2026-001',
      invoiceDate: new Date(today.getFullYear(), today.getMonth() - 2, 5),
      baseAmount: 50000,
      gstPercentage: 18,
      tdsPercentage: 10,
      status: 'Paid'
    },
    {
      clientId: clients[1].id,
      invoiceNumber: 'INV-2026-002',
      invoiceDate: new Date(today.getFullYear(), today.getMonth() - 1, 10),
      baseAmount: 75000,
      gstPercentage: 18,
      tdsPercentage: 10,
      status: 'Paid'
    },
    // Pending invoices
    {
      clientId: clients[2].id,
      invoiceNumber: 'INV-2026-003',
      invoiceDate: new Date(today.getFullYear(), today.getMonth(), 1),
      baseAmount: 100000,
      gstPercentage: 18,
      tdsPercentage: 5,
      status: 'Pending'
    },
    {
      clientId: clients[3].id,
      invoiceNumber: 'INV-2026-004',
      invoiceDate: new Date(today.getFullYear(), today.getMonth(), 5),
      baseAmount: 25000,
      gstPercentage: 18,
      tdsPercentage: 10,
      status: 'Pending'
    },
    // Overdue invoices
    {
      clientId: clients[4].id,
      invoiceNumber: 'INV-2026-005',
      invoiceDate: new Date(today.getFullYear(), today.getMonth() - 1, 15),
      baseAmount: 150000,
      gstPercentage: 18,
      tdsPercentage: 10,
      status: 'Overdue'
    },
    {
      clientId: clients[0].id,
      invoiceNumber: 'INV-2026-006',
      invoiceDate: new Date(today.getFullYear(), today.getMonth() - 1, 20),
      baseAmount: 60000,
      gstPercentage: 18,
      tdsPercentage: 10,
      status: 'Overdue'
    }
  ];

  const createdInvoices = [];

  for (const inv of invoices) {
    const client = clients.find(c => c.id === inv.clientId);
    const amounts = calculateInvoiceAmounts(inv.baseAmount, inv.gstPercentage, inv.tdsPercentage);
    const dueDate = calculateDueDate(inv.invoiceDate, client.paymentCycleDays);

    const invoice = await Invoice.create({
      ...inv,
      ...amounts,
      dueDate,
      userId
    });

    createdInvoices.push(invoice);
  }

  logger.info(`Created ${createdInvoices.length} sample invoices`);
  return createdInvoices;
};

/**
 * Create sample payments
 */
const seedPayments = async (userId, invoices) => {
  const paidInvoices = invoices.filter(inv => inv.status === 'Paid');
  
  const payments = paidInvoices.map(inv => ({
    invoiceId: inv.id,
    paymentDate: new Date(new Date(inv.invoiceDate).getTime() + 15 * 24 * 60 * 60 * 1000), // 15 days after invoice
    amountReceived: inv.totalAmount,
    status: 'Paid',
    differenceAmount: 0,
    userId
  }));

  const createdPayments = await Payment.bulkCreate(payments);
  logger.info(`Created ${createdPayments.length} sample payments`);
  return createdPayments;
};

/**
 * Run all seed operations
 */
const runSeed = async () => {
  try {
    logger.info('Starting seed data creation...');

    await sequelize.sync();

    // Create admin user
    const admin = await seedAdminUser();

    // Create sample clients
    const clients = await seedClients(admin.id);

    // Create sample invoices
    const invoices = await seedInvoices(admin.id, clients);

    // Create sample payments
    await seedPayments(admin.id, invoices);

    logger.info('✅ Seed data creation completed successfully');
    logger.info(`   - Admin: ${admin.email}`);
    logger.info(`   - Clients: ${clients.length}`);
    logger.info(`   - Invoices: ${invoices.length}`);
    
    process.exit(0);
  } catch (error) {
    logger.error(error, 'Seed data creation failed');
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  runSeed();
}

module.exports = { runSeed };
