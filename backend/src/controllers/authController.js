const prisma = require('../config/db');
const { hashPassword, comparePassword, generateToken, sendEmail } = require('../utils/helpers');
const crypto = require('crypto');

/**
 * Register user and create corresponding role profile.
 */
async function register(req, res) {
  try {
    const { email, password, role, firstName, lastName, companyName, universityName, domain } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ error: 'Email, password, and role are required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const passwordHash = await hashPassword(password);

    // Create user and profile in a transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          role,
          isVerified: role === 'ADMIN' // Admin auto-verified for prototype
        }
      });

      if (role === 'STUDENT') {
        if (!firstName || !lastName) throw new Error('First and last name are required for students');
        await tx.student.create({
          data: {
            userId: newUser.id,
            firstName,
            lastName
          }
        });
      } else if (role === 'RECRUITER') {
        if (!companyName) throw new Error('Company name is required for recruiters');
        await tx.recruiter.create({
          data: {
            userId: newUser.id,
            companyName,
            isApproved: false // Requires Admin/Uni review
          }
        });
      } else if (role === 'UNIVERSITY') {
        if (!universityName || !domain) throw new Error('University name and domain are required');
        await tx.university.create({
          data: {
            userId: newUser.id,
            universityName,
            domain
          }
        });
      }

      return newUser;
    });

    // Generate Verification Token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        email: user.email,
        token: verificationToken,
        expiresAt
      }
    });

    // Send verification email (mocked or real)
    await sendEmail({
      to: user.email,
      subject: 'Verify Your Email Address',
      text: `Welcome to S-Bridge! Please verify your email using this token: ${verificationToken}`,
      html: `<p>Welcome to S-Bridge!</p><p>Please verify your email using token: <strong>${verificationToken}</strong></p>`
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email to verify your account.',
      userId: user.id
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ error: error.message || 'Registration failed' });
  }
}

/**
 * Verify Email Address.
 */
async function verifyEmail(req, res) {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    const verification = await prisma.emailVerificationToken.findUnique({
      where: { token }
    });

    if (!verification || verification.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired verification token' });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: verification.userId },
        data: { isVerified: true }
      }),
      prisma.emailVerificationToken.delete({
        where: { id: verification.id }
      })
    ]);

    res.json({ success: true, message: 'Email verified successfully. You can now login.' });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ error: 'Email verification failed' });
  }
}

/**
 * User login.
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        student: {
          include: {
            skills: {
              include: { skill: true }
            }
          }
        },
        recruiter: true,
        university: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ error: 'Please verify your email before logging in.' });
    }

    if (user.role === 'RECRUITER' && !user.recruiter.isApproved) {
      return res.status(403).json({ error: 'Your recruiter account is pending approval by the administration.' });
    }

    const token = generateToken(user.id, user.role);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.student || user.recruiter || user.university
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login process encountered an error' });
  }
}

/**
 * Logout placeholder.
 */
async function logout(req, res) {
  res.json({ success: true, message: 'Logged out successfully' });
}

/**
 * Forgot password.
 */
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Respond with success to prevent user enumeration
      return res.json({ success: true, message: 'Password reset link sent if account exists' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        email,
        token,
        expiresAt
      }
    });

    await sendEmail({
      to: email,
      subject: 'Reset Your Password',
      text: `Reset your password using token: ${token}`,
      html: `<p>Reset your password using token: <strong>${token}</strong></p>`
    });

    res.json({ success: true, message: 'Password reset link sent if account exists' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to request password reset' });
  }
}

/**
 * Reset password using token.
 */
async function resetPassword(req, res) {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    const resetRequest = await prisma.passwordResetToken.findUnique({
      where: { token }
    });

    if (!resetRequest || resetRequest.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired password reset token' });
    }

    const passwordHash = await hashPassword(password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRequest.userId },
        data: { passwordHash }
      }),
      prisma.passwordResetToken.delete({
        where: { id: resetRequest.id }
      })
    ]);

    res.json({ success: true, message: 'Password reset successful. You can now login.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
}

/**
 * Get current user.
 */
async function getMe(req, res) {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      profile: req.user.student || req.user.recruiter || req.user.university
    }
  });
}

/**
 * Login or register with Google.
 */
async function googleLogin(req, res) {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    let email;
    let firstName = 'Google';
    let lastName = 'User';

    // Check for mock login in development or test environments
    if ((process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') && token.startsWith('MOCK_GOOGLE_TOKEN')) {
      email = 'google_student@sbridge.com';
      firstName = 'Google';
      lastName = 'Student';
    } else {
      // Real token verification using Google API info endpoint
      try {
        const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
        if (!response.ok) {
          throw new Error('Google token validation failed');
        }
        const data = await response.json();
        
        if (!data.email) {
          return res.status(400).json({ error: 'Email not provided by Google account' });
        }
        
        email = data.email;
        firstName = data.given_name || 'Google';
        lastName = data.family_name || 'User';
      } catch (err) {
        console.error('Google token verification error:', err);
        return res.status(401).json({ error: 'Invalid Google token' });
      }
    }

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email },
      include: {
        student: {
          include: {
            skills: {
              include: { skill: true }
            }
          }
        },
        recruiter: true,
        university: true
      }
    });

    if (!user) {
      // Auto-register as a Student
      const passwordHash = await hashPassword(crypto.randomBytes(16).toString('hex'));
      user = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            email,
            passwordHash,
            role: 'STUDENT',
            isVerified: true // Google emails are pre-verified
          }
        });

        const newStudent = await tx.student.create({
          data: {
            userId: newUser.id,
            firstName,
            lastName
          },
          include: {
            skills: {
              include: { skill: true }
            }
          }
        });

        return {
          ...newUser,
          student: newStudent,
          recruiter: null,
          university: null
        };
      });
    }

    // Generate token
    const jwtToken = generateToken(user.id, user.role);

    res.json({
      success: true,
      token: jwtToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.student || user.recruiter || user.university
      }
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ error: 'Google login process encountered an error' });
  }
}

module.exports = {
  register,
  verifyEmail,
  login,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
  googleLogin
};
