const express = require('express');
const router = express.Router();
const recruiterController = require('../controllers/recruiterController');
const { authenticate, authorizeRoles } = require('../middleware/auth');

router.get('/', authenticate, authorizeRoles('ADMIN', 'UNIVERSITY'), recruiterController.getAllRecruiters);
router.get('/:id', authenticate, recruiterController.getRecruiterById);
router.put('/:id', authenticate, authorizeRoles('ADMIN', 'RECRUITER'), recruiterController.updateRecruiter);

module.exports = router;
