const prisma = require('../config/db');

/**
 * Get list of all recruiters (Admin & University only).
 */
async function getAllRecruiters(req, res) {
  try {
    const recruiters = await prisma.recruiter.findMany({
      include: {
        companyProfile: true,
        user: {
          select: { email: true, isVerified: true }
        }
      }
    });
    res.json({ success: true, recruiters });
  } catch (error) {
    console.error('Error fetching recruiters:', error);
    res.status(500).json({ error: 'Failed to fetch recruiters list' });
  }
}

/**
 * Get recruiter details.
 */
async function getRecruiterById(req, res) {
  try {
    const { id } = req.params;
    const recruiter = await prisma.recruiter.findUnique({
      where: { id },
      include: {
        companyProfile: true,
        user: {
          select: { email: true }
        },
        internships: true
      }
    });

    if (!recruiter) {
      return res.status(404).json({ error: 'Recruiter not found' });
    }

    res.json({ success: true, recruiter });
  } catch (error) {
    console.error('Error fetching recruiter details:', error);
    res.status(500).json({ error: 'Failed to fetch recruiter details' });
  }
}

/**
 * Update recruiter profile and nested company details.
 */
async function updateRecruiter(req, res) {
  try {
    const { id } = req.params;
    const { companyName, companyWebsite, position, description, logoUrl, industry, size, address, website } = req.body;

    const recruiter = await prisma.recruiter.findUnique({ where: { id } });
    if (!recruiter) {
      return res.status(404).json({ error: 'Recruiter profile not found' });
    }

    // Authorization: Recruiter themselves or Admin
    if (req.user.role !== 'ADMIN' && req.user.recruiter?.id !== recruiter.id) {
      return res.status(403).json({ error: 'Unauthorized to edit this profile' });
    }

    const updatedRecruiter = await prisma.$transaction(async (tx) => {
      // 1. Update Recruiter base information
      const updated = await tx.recruiter.update({
        where: { id },
        data: {
          companyName,
          companyWebsite,
          position
        }
      });

      // 2. Create or Update CompanyProfile
      await tx.companyProfile.upsert({
        where: { recruiterId: id },
        create: {
          recruiterId: id,
          description,
          logoUrl,
          industry,
          size,
          address,
          website: website || companyWebsite
        },
        update: {
          description,
          logoUrl,
          industry,
          size,
          address,
          website
        }
      });

      return tx.recruiter.findUnique({
        where: { id },
        include: { companyProfile: true }
      });
    });

    res.json({ success: true, recruiter: updatedRecruiter });
  } catch (error) {
    console.error('Error updating recruiter profile:', error);
    res.status(500).json({ error: 'Failed to update recruiter details' });
  }
}

module.exports = {
  getAllRecruiters,
  getRecruiterById,
  updateRecruiter
};
