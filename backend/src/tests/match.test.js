const { calculateMatchScore } = require('../services/matchService');

describe('Internship Matching Algorithm Tests', () => {
  test('Should return 100% match for fully qualified candidates', () => {
    const student = {
      gpa: 4.0,
      programme: 'Computer Science',
      experience: 'Interned at Google for 3 months',
      skills: [
        { skillId: 'react-id' },
        { skillId: 'node-id' }
      ]
    };

    const internship = {
      targetProgrammes: 'Computer Science, Software Engineering',
      skills: [
        { skillId: 'react-id' },
        { skillId: 'node-id' }
      ]
    };

    const score = calculateMatchScore(student, internship);
    expect(score).toBe(100);
  });

  test('Should calculate correct score for partial matches', () => {
    // Student matches:
    // - 1 of 2 skills (20% out of 40%)
    // - Programme match (30% out of 30%)
    // - No experience (0% out of 20%)
    // - 3.2 GPA (3.2 / 4.0 * 10 = 8% out of 10%)
    // Expected total: 20 + 30 + 0 + 8 = 58%
    const student = {
      gpa: 3.2,
      programme: 'Software Engineering',
      experience: '',
      skills: [
        { skillId: 'react-id' }
      ]
    };

    const internship = {
      targetProgrammes: 'Computer Science, Software Engineering',
      skills: [
        { skillId: 'react-id' },
        { skillId: 'node-id' }
      ]
    };

    const score = calculateMatchScore(student, internship);
    expect(score).toBe(58);
  });

  test('Should return 0% match for completely unqualified candidates', () => {
    const student = {
      gpa: 0,
      programme: 'History',
      experience: '',
      skills: []
    };

    const internship = {
      targetProgrammes: 'Computer Science',
      skills: [
        { skillId: 'react-id' }
      ]
    };

    const score = calculateMatchScore(student, internship);
    expect(score).toBe(0);
  });
});
