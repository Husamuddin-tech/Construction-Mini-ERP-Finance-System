const express = require('express');
const router = express.Router();
const insightController = require('../controllers/insightController');
const { authenticateToken } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authenticateToken);

// ============================================
// AI INSIGHTS - Risk Analysis
// ============================================

// Get risk score for specific project
router.get('/risk/:projectId', insightController.calculateProjectRisk);

// Get risk assessment for all projects
router.get('/risk', insightController.getAllProjectsRisk);

// ============================================
// AI INSIGHTS - Cash Flow Forecast
// ============================================

router.get('/cash-flow-forecast', insightController.getCashFlowForecast);

// ============================================
// AI INSIGHTS - Project Health
// ============================================

router.get('/project-health', insightController.getProjectHealth);

// ============================================
// AI INSIGHTS - Budget
// ============================================

router.get('/budget', insightController.getBudgetInsights);

module.exports = router;
