const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticateToken } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authenticateToken);

// Dashboard KPIs
router.get('/kpis', dashboardController.getKPIs);

// Dashboard Alerts
router.get('/alerts', dashboardController.getAlerts);

// Cash Flow Trend (for charts)
router.get('/cash-flow-trend', dashboardController.getCashFlowTrend);

// Budget vs Actual (for charts)
router.get('/budget-vs-actual', dashboardController.getBudgetVsActual);

// AR/AP Summary
router.get('/arap-summary', dashboardController.getARAPSummary);

// Recent Activity
router.get('/activity', dashboardController.getRecentActivity);

module.exports = router;
