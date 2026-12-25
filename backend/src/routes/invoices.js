/**
 * Invoice Routes
 * POST /api/invoices
 * GET /api/invoices
 * GET /api/invoices/:id
 * PUT /api/invoices/:id
 * DELETE /api/invoices/:id
 * POST /api/invoices/:id/upload
 * GET /api/invoices/:id/download
 * GET /api/invoices/overdue
 * POST /api/invoices/:id/refresh-status
 */
const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const { authenticate } = require('../middlewares/auth');
const { handleUpload } = require('../middlewares/upload');

// All routes require authentication
router.use(authenticate);

router.post('/', invoiceController.create);
router.get('/', invoiceController.findAll);
router.get('/overdue', invoiceController.getOverdue);
router.get('/:id', invoiceController.findById);
router.put('/:id', invoiceController.update);
router.delete('/:id', invoiceController.delete);

// File upload/download
router.post('/:id/upload', handleUpload, invoiceController.uploadFile);
router.get('/:id/download', invoiceController.downloadFile);

// Status refresh
router.post('/:id/refresh-status', invoiceController.refreshStatus);

module.exports = router;