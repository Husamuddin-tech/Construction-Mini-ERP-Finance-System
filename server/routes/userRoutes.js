const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authenticateToken);

// Get all roles
router.get('/roles', userController.getRoles);

// Get all permissions
router.get('/permissions', userController.getPermissions);

// Get all users (Admin only)
router.get('/', authorizeRoles('Admin'), userController.getAllUsers);

// Get user by ID
router.get('/:id', userController.getUserById);

// Update user
router.put('/:id', authorizeRoles('Admin'), userController.updateUser);

// Delete user (Admin only)
router.delete('/:id', authorizeRoles('Admin'), userController.deleteUser);

// Assign role to user (Admin only)
router.put('/:id/role', authorizeRoles('Admin'), userController.assignRole);

// Assign permissions to user (Admin only)
router.put('/:id/permissions', authorizeRoles('Admin'), userController.assignPermissions);

module.exports = router;
