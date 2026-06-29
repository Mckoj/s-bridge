const express = require('express');
const router = express.Router();
const internshipController = require('../controllers/internshipController');
const { authenticate, authorizeRoles } = require('../middleware/auth');

router.get('/', authenticate, internshipController.getAllInternships);
router.get('/:id', authenticate, internshipController.getInternshipById);
router.post('/', authenticate, authorizeRoles('RECRUITER'), internshipController.createInternship);
router.put('/:id', authenticate, authorizeRoles('RECRUITER', 'ADMIN'), internshipController.updateInternship);
router.delete('/:id', authenticate, authorizeRoles('RECRUITER', 'ADMIN'), internshipController.deleteInternship);

module.exports = router;
