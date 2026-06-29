const prisma = require('../config/db');

/**
 * Calculates the match score between a student and an internship.
 * @param {Object} student - Student object with skills, programme, experience, gpa.
 * @param {Object} internship - Internship object with skills, targetProgrammes.
 * @returns {number} Match score percentage (0 - 100).
 */
function calculateMatchScore(student, internship) {
  let skillsScore = 0;
  let programmeScore = 0;
  let experienceScore = 0;
  let gpaScore = 0;

  // 1. Skills Match (40%)
  const internshipSkillIds = internship.skills.map(s => s.skillId);
  if (internshipSkillIds.length === 0) {
    skillsScore = 40; // No skills required = full points
  } else {
    const studentSkillIds = student.skills.map(s => s.skillId);
    const matchingSkills = internshipSkillIds.filter(id => studentSkillIds.includes(id));
    skillsScore = (matchingSkills.length / internshipSkillIds.length) * 40;
  }

  // 2. Programme Match (30%)
  if (!internship.targetProgrammes) {
    programmeScore = 30; // No target programme specified = full points
  } else if (student.programme) {
    // targetProgrammes stored as comma separated or JSON string, e.g. "Computer Science, Software Engineering"
    const targets = internship.targetProgrammes
      .split(',')
      .map(p => p.trim().toLowerCase());
    const studentProg = student.programme.trim().toLowerCase();
    
    const isMatch = targets.some(target => studentProg.includes(target) || target.includes(studentProg));
    if (isMatch) {
      programmeScore = 30;
    }
  }

  // 3. Experience Match (20%)
  if (student.experience && student.experience.trim().length > 5) {
    experienceScore = 20;
  }

  // 4. GPA Match (10%)
  if (student.gpa) {
    // Normalised against a standard 4.0 scale (GPA / 4.0 * 10) capped at 10
    const normalizedGPA = Math.min((student.gpa / 4.0) * 10, 10);
    gpaScore = normalizedGPA > 0 ? normalizedGPA : 0;
  }

  const totalScore = skillsScore + programmeScore + experienceScore + gpaScore;
  return Math.round(totalScore * 10) / 10; // Round to 1 decimal place
}

/**
 * Update scores for a specific application.
 */
async function updateApplicationMatchScore(applicationId) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      student: {
        include: { skills: true }
      },
      internship: {
        include: { skills: true }
      }
    }
  });

  if (!application) return null;

  const matchScore = calculateMatchScore(application.student, application.internship);
  
  return prisma.application.update({
    where: { id: applicationId },
    data: { matchScore }
  });
}

/**
 * Get matched internships for a student.
 */
async function getRecommendedInternships(studentId) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { skills: true }
  });

  if (!student) return [];

  const internships = await prisma.internship.findMany({
    where: { status: 'OPEN' },
    include: {
      skills: true,
      recruiter: {
        select: { companyName: true }
      }
    }
  });

  const recommendations = internships.map(internship => {
    const matchScore = calculateMatchScore(student, internship);
    return {
      ...internship,
      matchScore
    };
  });

  // Sort by match score descending
  return recommendations.sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Rank students for a recruiter's internship.
 */
async function getRankedCandidates(internshipId) {
  const internship = await prisma.internship.findUnique({
    where: { id: internshipId },
    include: { skills: true }
  });

  if (!internship) return [];

  const students = await prisma.student.findMany({
    include: {
      skills: true,
      user: {
        select: { email: true }
      }
    }
  });

  const candidates = students.map(student => {
    const matchScore = calculateMatchScore(student, internship);
    return {
      ...student,
      matchScore
    };
  });

  return candidates.sort((a, b) => b.matchScore - a.matchScore);
}

module.exports = {
  calculateMatchScore,
  updateApplicationMatchScore,
  getRecommendedInternships,
  getRankedCandidates
};
