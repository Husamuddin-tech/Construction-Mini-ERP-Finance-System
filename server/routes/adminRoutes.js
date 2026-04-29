const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// All routes require authentication and Admin role
router.use(authenticateToken);
router.use(authorizeRoles('Admin'));

// Audit Logs
router.get('/audit-logs', adminController.getAuditLogs);

// System Stats
router.get('/stats', adminController.getSystemStats);

// Integrations
router.get('/integrations', adminController.getIntegrations);
router.post('/integrations', adminController.createIntegration);
router.put('/integrations/:id/toggle', adminController.toggleIntegration);
router.delete('/integrations/:id', adminController.deleteIntegration);

module.exports = router;
