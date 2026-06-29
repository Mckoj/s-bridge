const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorizeRoles } = require('../middleware/auth');

router.get('/dashboard', authenticate, authorizeRoles('ADMIN'), adminController.getDashboardStats);
router.get('/users', authenticate, authorizeRoles('ADMIN'), adminController.getAllUsers);
router.put('/recruiters/:id/approve', authenticate, authorizeRoles('ADMIN', 'UNIVERSITY'), adminController.approveRecruiter);
router.delete('/users/:id', authenticate, authorizeRoles('ADMIN'), adminController.deleteUser);

module.exports = router;
