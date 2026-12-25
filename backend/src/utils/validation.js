/**
 * Validation Schemas
 * Using Joi for input validation
 */
const Joi = require('joi');

// Common validation rules
const common = {
  id: Joi.number().integer().positive(),
  email: Joi.string().email(),
  phone: Joi.string().max(20),
  notes: Joi.string().max(5000),
  pagination: {
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20)
  }
};

// Auth validation schemas
const auth = {
  login: Joi.object({
    email: common.email.required(),
    password: Joi.string().min(6).required()
  }),
  register: Joi.object({
    email: common.email.required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().max(100).default('Admin')
  })
};

// Client validation schemas
const clients = {
  create: Joi.object({
    name: Joi.string().max(255).required(),
    contactPerson: Joi.string().max(100),
    email: common.email.required(),
    phone: common.phone,
    paymentCycleDays: Joi.number().integer().valid(15, 30, 45, 60).default(30),
    gstNumber: Joi.string().max(50),
    defaultTdsPercentage: Joi.number().min(0).max(100).default(0),
    notes: common.notes
  }),
  update: Joi.object({
    name: Joi.string().max(255),
    contactPerson: Joi.string().max(100),
    email: common.email,
    phone: common.phone,
    paymentCycleDays: Joi.number().integer().valid(15, 30, 45, 60),
    gstNumber: Joi.string().max(50),
    defaultTdsPercentage: Joi.number().min(0).max(100),
    notes: common.notes,
    isActive: Joi.boolean()
  }),
  params: Joi.object({
    id: common.id.required()
  }),
  query: Joi.object({
    ...common.pagination,
    search: Joi.string().max(100),
    isActive: Joi.boolean()
  })
};

// Invoice validation schemas
const invoices = {
  create: Joi.object({
    clientId: common.id.required(),
    invoiceNumber: Joi.string().max(50).required(),
    invoiceDate: Joi.date().iso().required(),
    baseAmount: Joi.number().positive().required(),
    gstPercentage: Joi.number().min(0).max(100).default(0),
    tdsPercentage: Joi.number().min(0).max(100).default(0),
    notes: common.notes
  }),
  update: Joi.object({
    clientId: common.id,
    invoiceNumber: Joi.string().max(50),
    invoiceDate: Joi.date().iso(),
    baseAmount: Joi.number().positive(),
    gstPercentage: Joi.number().min(0).max(100),
    tdsPercentage: Joi.number().min(0).max(100),
    status: Joi.string().valid('Pending', 'Paid', 'Overdue'),
    notes: common.notes
  }),
  params: Joi.object({
    id: common.id.required()
  }),
  query: Joi.object({
    ...common.pagination,
    clientId: common.id,
    status: Joi.string().valid('Pending', 'Paid', 'Overdue'),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso()
  })
};

// Payment validation schemas
const payments = {
  create: Joi.object({
    invoiceId: common.id.required(),
    paymentDate: Joi.date().iso().required(),
    amountReceived: Joi.number().min(0).required(),
    remarks: common.notes
  }),
  update: Joi.object({
    paymentDate: Joi.date().iso(),
    amountReceived: Joi.number().min(0),
    status: Joi.string().valid('Pending', 'Paid'),
    remarks: common.notes
  }),
  params: Joi.object({
    id: common.id.required()
  }),
  query: Joi.object({
    ...common.pagination,
    invoiceId: common.id,
    status: Joi.string().valid('Pending', 'Paid'),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso()
  })
};

// Dashboard validation schemas
const dashboard = {
  query: Joi.object({
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso()
  })
};

// Reports validation schemas
const reports = {
  monthly: Joi.object({
    year: Joi.number().integer().min(2020).max(2030),
    month: Joi.number().integer().min(1).max(12)
  }),
  outstanding: Joi.object({
    ...common.pagination,
    clientId: common.id
  }),
  clientSummary: Joi.object({
    clientId: common.id,
    ...common.pagination
  }),
  gst: Joi.object({
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso()
  }),
  tds: Joi.object({
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso()
  })
};

module.exports = {
  auth,
  clients,
  invoices,
  payments,
  dashboard,
  reports
};