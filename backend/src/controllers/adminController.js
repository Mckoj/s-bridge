const prisma = require('../config/db');

/**
 * Get system analytics dashboard data (Admin only).
 */
async function getDashboardStats(req, res) {
  try {
    const studentCount = await prisma.student.count();
    const recruiterCount = await prisma.recruiter.count();
    const pendingRecruiters = await prisma.recruiter.count({
      where: { isApproved: false }
    });
    const internshipCount = await prisma.internship.count();
    const applicationCount = await prisma.application.count();
    const reportCount = await prisma.report.count();

    res.json({
      success: true,
      stats: {
        students: studentCount,
        recruiters: recruiterCount,
        pendingRecruiters,
        internships: internshipCount,
        applications: applicationCount,
        reports: reportCount
      }
    });
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
}

/**
 * Get all users across the system.
 */
async function getAllUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      include: {
        student: true,
        recruiter: true,
        university: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, users });
  } catch (error) {
    console.error('Error fetching all users:', error);
    res.status(500).json({ error: 'Failed to fetch users list' });
  }
}

/**
 * Approve a recruiter registration.
 */
async function approveRecruiter(req, res) {
  try {
    const { id } = req.params; // Recruiter profile ID

    const recruiter = await prisma.recruiter.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!recruiter) {
      return res.status(404).json({ error: 'Recruiter not found' });
    }

    const updated = await prisma.recruiter.update({
      where: { id },
      data: { isApproved: true }
    });

    // Notify Recruiter
    await prisma.notification.create({
      data: {
        userId: recruiter.userId,
        title: 'Account Approved',
        message: 'Your recruiter account has been approved by the system administrator. You can now post internships.',
        type: 'SYSTEM'
      }
    });

    res.json({ success: true, recruiter: updated });
  } catch (error) {
    console.error('Error approving recruiter:', error);
    res.status(500).json({ error: 'Failed to approve recruiter account' });
  }
}

/**
 * Suspend/Unsuspend user.
 * (We simulate this by checking status or deleting, for prototype we can delete)
 */
async function deleteUser(req, res) {
  try {
    const { id } = req.params; // User ID

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role === 'ADMIN' && id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own admin account' });
    }

    await prisma.user.delete({ where: { id } });

    res.json({ success: true, message: 'User account deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user account' });
  }
}

module.exports = {
  getDashboardStats,
  getAllUsers,
  approveRecruiter,
  deleteUser
};
