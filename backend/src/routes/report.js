const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate, authorizeRoles } = require('../middleware/auth');

router.post('/', authenticate, authorizeRoles('STUDENT'), reportController.submitReport);
router.get('/', authenticate, reportController.getReports);
router.put('/:id/status', authenticate, authorizeRoles('UNIVERSITY', 'ADMIN'), reportController.reviewReport);

module.exports = router;
