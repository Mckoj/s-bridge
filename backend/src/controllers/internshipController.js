const prisma = require('../config/db');
const { calculateMatchScore } = require('../services/matchService');

/**
 * Get all internships with search and filters.
 * Returns match score for students.
 */
async function getAllInternships(req, res) {
  try {
    const { search, location, type, skills } = req.query;

    // Build filter query
    const where = { status: 'OPEN' };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (location) {
      where.location = { contains: location, mode: 'insensitive' };
    }

    if (type) {
      where.internshipType = { equals: type, mode: 'insensitive' };
    }

    if (skills) {
      // Find internships matching any of the specified skill names
      const skillNames = skills.split(',').map(s => s.trim().toLowerCase());
      where.skills = {
        some: {
          skill: {
            name: { in: skillNames }
          }
        }
      };
    }

    const internships = await prisma.internship.findMany({
      where,
      include: {
        skills: {
          include: { skill: true }
        },
        recruiter: {
          select: { companyName: true, companyWebsite: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // If request user is a student, compute match score for recommendations
    let result = internships;
    if (req.user && req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id },
        include: { skills: true }
      });

      if (student) {
        result = internships.map(internship => {
          const matchScore = calculateMatchScore(student, internship);
          return {
            ...internship,
            matchScore
          };
        }).sort((a, b) => b.matchScore - a.matchScore); // Recommend highest scores first
      }
    }

    res.json({ success: true, internships: result });
  } catch (error) {
    console.error('Error fetching internships:', error);
    res.status(500).json({ error: 'Failed to fetch internships' });
  }
}

/**
 * Get single internship details.
 */
async function getInternshipById(req, res) {
  try {
    const { id } = req.params;

    const internship = await prisma.internship.findUnique({
      where: { id },
      include: {
        skills: {
          include: { skill: true }
        },
        recruiter: {
          include: { companyProfile: true }
        }
      }
    });

    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }

    // Add match percentage if request is from a student
    let matchScore = 0;
    if (req.user && req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id },
        include: { skills: true }
      });
      if (student) {
        matchScore = calculateMatchScore(student, internship);
      }
    }

    res.json({ success: true, internship: { ...internship, matchScore } });
  } catch (error) {
    console.error('Error fetching internship details:', error);
    res.status(500).json({ error: 'Failed to fetch internship details' });
  }
}

/**
 * Create a new internship posting (Recruiter only).
 */
async function createInternship(req, res) {
  try {
    const { title, description, location, internshipType, salary, duration, targetProgrammes, skills } = req.body;

    if (!title || !description || !location || !internshipType || !duration) {
      return res.status(400).json({ error: 'Required fields are missing' });
    }

    const recruiter = req.user.recruiter;
    if (!recruiter) {
      return res.status(403).json({ error: 'Only recruiters can post internships' });
    }

    const newInternship = await prisma.$transaction(async (tx) => {
      const created = await tx.internship.create({
        data: {
          recruiterId: recruiter.id,
          title,
          description,
          location,
          internshipType,
          salary: salary ? parseFloat(salary) : null,
          duration,
          targetProgrammes,
          status: 'OPEN'
        }
      });

      if (skills && Array.isArray(skills)) {
        for (const skillName of skills) {
          const trimmedSkill = skillName.trim().toLowerCase();
          if (trimmedSkill.length === 0) continue;

          const dbSkill = await tx.skill.upsert({
            where: { name: trimmedSkill },
            update: {},
            create: { name: trimmedSkill }
          });

          await tx.internshipSkill.create({
            data: {
              internshipId: created.id,
              skillId: dbSkill.id
            }
          });
        }
      }

      return tx.internship.findUnique({
        where: { id: created.id },
        include: {
          skills: {
            include: { skill: true }
          }
        }
      });
    });

    res.status(201).json({ success: true, internship: newInternship });
  } catch (error) {
    console.error('Error creating internship:', error);
    res.status(500).json({ error: 'Failed to post internship' });
  }
}

/**
 * Edit an internship (Recruiter who created it or Admin).
 */
async function updateInternship(req, res) {
  try {
    const { id } = req.params;
    const { title, description, location, internshipType, salary, duration, status, targetProgrammes, skills } = req.body;

    const internship = await prisma.internship.findUnique({ where: { id } });
    if (!internship) {
      return res.status(404).json({ error: 'Internship posting not found' });
    }

    // Check ownership or admin privilege
    if (req.user.role !== 'ADMIN' && req.user.recruiter?.id !== internship.recruiterId) {
      return res.status(403).json({ error: 'Unauthorized to update this internship posting' });
    }

    const updatedInternship = await prisma.$transaction(async (tx) => {
      const updated = await tx.internship.update({
        where: { id },
        data: {
          title,
          description,
          location,
          internshipType,
          salary: salary ? parseFloat(salary) : null,
          duration,
          status,
          targetProgrammes
        }
      });

      if (skills && Array.isArray(skills)) {
        // Delete all current skills for the internship
        await tx.internshipSkill.deleteMany({
          where: { internshipId: id }
        });

        for (const skillName of skills) {
          const trimmedSkill = skillName.trim().toLowerCase();
          if (trimmedSkill.length === 0) continue;

          const dbSkill = await tx.skill.upsert({
            where: { name: trimmedSkill },
            update: {},
            create: { name: trimmedSkill }
          });

          await tx.internshipSkill.create({
            data: {
              internshipId: id,
              skillId: dbSkill.id
            }
          });
        }
      }

      return tx.internship.findUnique({
        where: { id },
        include: {
          skills: {
            include: { skill: true }
          }
        }
      });
    });

    res.json({ success: true, internship: updatedInternship });
  } catch (error) {
    console.error('Error updating internship:', error);
    res.status(500).json({ error: 'Failed to update internship details' });
  }
}

/**
 * Delete internship.
 */
async function deleteInternship(req, res) {
  try {
    const { id } = req.params;

    const internship = await prisma.internship.findUnique({ where: { id } });
    if (!internship) {
      return res.status(404).json({ error: 'Internship posting not found' });
    }

    if (req.user.role !== 'ADMIN' && req.user.recruiter?.id !== internship.recruiterId) {
      return res.status(403).json({ error: 'Unauthorized to delete this internship' });
    }

    await prisma.internship.delete({
      where: { id }
    });

    res.json({ success: true, message: 'Internship posting deleted successfully' });
  } catch (error) {
    console.error('Error deleting internship:', error);
    res.status(500).json({ error: 'Failed to delete internship posting' });
  }
}

module.exports = {
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship
};
