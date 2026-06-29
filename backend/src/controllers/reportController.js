const prisma = require('../config/db');

/**
 * Submit internship report (Student only).
 */
async function submitReport(req, res) {
  try {
    const { internshipId, title, fileUrl } = req.body;

    if (!internshipId || !title || !fileUrl) {
      return res.status(400).json({ error: 'Internship ID, title, and file URL are required' });
    }

    const student = req.user.student;
    if (!student) {
      return res.status(403).json({ error: 'Only students can submit internship reports' });
    }

    const report = await prisma.report.create({
      data: {
        studentId: student.id,
        internshipId,
        title,
        fileUrl,
        status: 'PENDING'
      }
    });

    // Notify University admins (or create a system notification)
    const uniAdmins = await prisma.user.findMany({
      where: { role: 'UNIVERSITY' }
    });

    for (const admin of uniAdmins) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          title: 'New Progress Report Submitted',
          message: `Student ${student.firstName} ${student.lastName} has submitted report "${title}".`,
          type: 'REPORT'
        }
      });
    }

    res.status(201).json({ success: true, report });
  } catch (error) {
    console.error('Error submitting report:', error);
    res.status(500).json({ error: 'Failed to submit report' });
  }
}

/**
 * Get reports list based on role.
 */
async function getReports(req, res) {
  try {
    const filter = {};

    if (req.user.role === 'STUDENT') {
      filter.studentId = req.user.student.id;
    }

    const reports = await prisma.report.findMany({
      where: filter,
      include: {
        student: true,
        internship: {
          include: {
            recruiter: { select: { companyName: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, reports });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
}

/**
 * Review/Approve progress report (University/Admin only).
 */
async function reviewReport(req, res) {
  try {
    const { id } = req.params;
    const { status, comment } = req.body; // APPROVED or REJECTED

    if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Valid status (APPROVED or REJECTED) is required' });
    }

    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        student: true
      }
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (req.user.role !== 'UNIVERSITY' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only university admins can approve or reject reports' });
    }

    const updatedReport = await prisma.report.update({
      where: { id },
      data: { status, comment }
    });

    // Notify Student
    await prisma.notification.create({
      data: {
        userId: report.student.userId,
        title: `Report Reviewed: ${status}`,
        message: `Your progress report "${report.title}" has been ${status.toLowerCase()} by the university advisor.${comment ? ' Comment: ' + comment : ''}`,
        type: 'REPORT'
      }
    });

    res.json({ success: true, report: updatedReport });
  } catch (error) {
    console.error('Error reviewing report:', error);
    res.status(500).json({ error: 'Failed to review report' });
  }
}

module.exports = {
  submitReport,
  getReports,
  reviewReport
};
