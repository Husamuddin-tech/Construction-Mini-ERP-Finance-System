const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authenticateToken);

// ============================================
// PROJECTS CRUD
// ============================================

router.get('/', projectController.getProjects);
router.get('/budget-summary', projectController.getProjectBudgetSummary);
router.get('/:id', projectController.getProjectById);
router.post('/', authorizeRoles('Admin', 'Project Manager'), projectController.createProject);
router.put('/:id', authorizeRoles('Admin', 'Project Manager'), projectController.updateProject);
router.delete('/:id', authorizeRoles('Admin'), projectController.deleteProject);

// ============================================
// PROJECT PROGRESS
// ============================================

router.get('/:id/progress', projectController.getProjectProgress);
router.post('/:id/progress', authorizeRoles('Admin', 'Project Manager'), projectController.addProjectProgress);

module.exports = router;
