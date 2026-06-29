const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorizeRoles } = require('../middleware/auth');

router.get('/', authenticate, authorizeRoles('ADMIN', 'UNIVERSITY'), studentController.getAllStudents);
router.get('/:id', authenticate, studentController.getStudentById);
router.put('/:id', authenticate, studentController.updateStudent);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), studentController.deleteStudent);

module.exports = router;
