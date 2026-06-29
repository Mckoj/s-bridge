const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { authenticate, authorizeRoles } = require('../middleware/auth');

router.post('/', authenticate, authorizeRoles('STUDENT'), applicationController.applyForInternship);
router.get('/', authenticate, applicationController.getApplications);
router.put('/:id', authenticate, authorizeRoles('RECRUITER', 'ADMIN'), applicationController.updateApplicationStatus);

module.exports = router;
