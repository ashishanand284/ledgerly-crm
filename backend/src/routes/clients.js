/**
 * Client Routes
 * POST /api/clients
 * GET /api/clients
 * GET /api/clients/:id
 * PUT /api/clients/:id
 * DELETE /api/clients/:id
 * GET /api/clients/stats
 */
const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.use(authenticate);

router.post('/', clientController.create);
router.get('/', clientController.findAll);
router.get('/stats', clientController.getStats);
router.get('/:id', clientController.findById);
router.put('/:id', clientController.update);
router.delete('/:id', clientController.delete);

module.exports = router;