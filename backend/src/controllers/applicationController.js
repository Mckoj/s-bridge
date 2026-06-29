const prisma = require('../config/db');
const { calculateMatchScore } = require('../services/matchService');

/**
 * Apply for an internship (Student only).
 */
async function applyForInternship(req, res) {
  try {
    const { internshipId, coverLetter, resumeUrl } = req.body;

    if (!internshipId) {
      return res.status(400).json({ error: 'Internship ID is required' });
    }

    const student = req.user.student;
    if (!student) {
      return res.status(403).json({ error: 'Only student profiles can apply for internships' });
    }

    // Check if internship exists and is open
    const internship = await prisma.internship.findUnique({
      where: { id: internshipId },
      include: {
        skills: true,
        recruiter: true
      }
    });

    if (!internship || internship.status !== 'OPEN') {
      return res.status(400).json({ error: 'This internship is no longer open for applications' });
    }

    // Check if student already applied
    const existingApplication = await prisma.application.findFirst({
      where: {
        studentId: student.id,
        internshipId: internshipId
      }
    });

    if (existingApplication) {
      return res.status(400).json({ error: 'You have already applied for this internship' });
    }

    // Calculate match score
    const studentWithSkills = await prisma.student.findUnique({
      where: { id: student.id },
      include: { skills: true }
    });

    const matchScore = calculateMatchScore(studentWithSkills, internship);

    // Create application
    const application = await prisma.application.create({
      data: {
        studentId: student.id,
        internshipId,
        coverLetter,
        resumeUrl: resumeUrl || student.cvUrl,
        matchScore
      }
    });

    // Notify Recruiter
    await prisma.notification.create({
      data: {
        userId: internship.recruiter.userId,
        title: 'New Internship Application',
        message: `${student.firstName} ${student.lastName} has applied for "${internship.title}" with a match score of ${matchScore}%`,
        type: 'APPLICATION'
      }
    });

    res.status(201).json({ success: true, application });
  } catch (error) {
    console.error('Error applying for internship:', error);
    res.status(500).json({ error: 'Failed to submit application' });
  }
}

/**
 * View applications based on role.
 */
async function getApplications(req, res) {
  try {
    const { status } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    // Determine records to fetch based on user role
    if (req.user.role === 'STUDENT') {
      filter.studentId = req.user.student.id;
    } else if (req.user.role === 'RECRUITER') {
      filter.internship = {
        recruiterId: req.user.recruiter.id
      };
    }

    const applications = await prisma.application.findMany({
      where: filter,
      include: {
        student: {
          include: {
            skills: { include: { skill: true } }
          }
        },
        internship: {
          include: {
            recruiter: {
              select: { companyName: true }
            }
          }
        }
      },
      orderBy: [
        { matchScore: 'desc' }, // Sort by suitability first
        { createdAt: 'desc' }
      ]
    });

    res.json({ success: true, applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
}

/**
 * Update application status (Recruiter/Admin only).
 */
async function updateApplicationStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body; // PENDING, REVIEWING, ACCEPTED, REJECTED, WITHDRAWN

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        internship: true,
        student: true
      }
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Recruiter who created the post or Admin can update status
    if (req.user.role !== 'ADMIN' && req.user.recruiter?.id !== application.internship.recruiterId) {
      return res.status(403).json({ error: 'Unauthorized to change application status' });
    }

    const updatedApplication = await prisma.application.update({
      where: { id },
      data: { status }
    });

    // Notify Student of status change
    await prisma.notification.create({
      data: {
        userId: application.student.userId,
        title: `Application Update: ${status}`,
        message: `Your application for "${application.internship.title}" at ${req.user.recruiter?.companyName || 'Recruiter'} has been updated to "${status}".`,
        type: 'APPLICATION'
      }
    });

    res.json({ success: true, application: updatedApplication });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ error: 'Failed to update application status' });
  }
}

module.exports = {
  applyForInternship,
  getApplications,
  updateApplicationStatus
};
