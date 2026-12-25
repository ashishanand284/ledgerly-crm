/**
 * Payment Routes
 * POST /api/payments
 * GET /api/payments
 * GET /api/payments/:id
 * PUT /api/payments/:id
 * DELETE /api/payments/:id
 * GET /api/payments/invoice/:invoiceId
 */
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.use(authenticate);

router.post('/', paymentController.create);
router.get('/', paymentController.findAll);
router.get('/invoice/:invoiceId', paymentController.getByInvoice);
router.get('/:id', paymentController.findById);
router.put('/:id', paymentController.update);
router.delete('/:id', paymentController.delete);

module.exports = router;