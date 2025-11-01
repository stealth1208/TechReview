const { PrismaClient } = require('@prisma/client');
const { hashPassword, comparePassword, validatePassword } = require('./password.js');
const { generateTokenPair, verifyRefreshToken, getTokenExpiration } = require('./jwt.js');

const authControllerPrisma = new PrismaClient();

/**
 * Register a new user
 */
async function register(req, res) {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Email and password are required'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Invalid email format'
      });
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Password validation failed',
        details: passwordValidation.errors
      });
    }

    // Check if user already exists
    const existingUser = await authControllerPrisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (existingUser) {
      return res.status(409).json({
        error: 'Registration Failed',
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await authControllerPrisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash: hashedPassword,
        firstName: firstName || null,
        lastName: lastName || null,
        emailVerified: false
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        emailVerified: true,
        createdAt: true
      }
    });

    // Generate tokens
    const tokenPair = generateTokenPair({
      userId: user.id,
      email: user.email,
      sessionId: 'temp-session-id' // Will be replaced with actual session
    });

    // Generate device ID for this session
    const deviceId = req.headers['x-device-id'] || `device-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const userAgent = req.headers['user-agent'] || '';

    // Determine device type based on user agent
    let deviceType = 'DESKTOP';
    if (userAgent.includes('Mobile') || userAgent.includes('Android') || userAgent.includes('iPhone')) {
      deviceType = 'MOBILE';
    } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
      deviceType = 'TABLET';
    }

    // Create user session
    const session = await authControllerPrisma.userSession.create({
      data: {
        userId: user.id,
        deviceId: deviceId,
        refreshToken: tokenPair.refreshToken,
        deviceType: deviceType,
        browserInfo: userAgent.substring(0, 255), // Limit length
        ipAddress: req.ip || req.connection.remoteAddress || null,
        userAgent: userAgent.substring(0, 255), // Limit length
        isActive: true,
        lastActivityAt: new Date(),
        expiresAt: getTokenExpiration('refresh')
      }
    });

    // Regenerate access token with actual session ID
    const finalTokenPair = generateTokenPair({
      userId: user.id,
      email: user.email,
      sessionId: session.id
    });

    // Update session with new refresh token
    await authControllerPrisma.userSession.update({
      where: { id: session.id },
      data: { refreshToken: finalTokenPair.refreshToken }
    });

    res.status(201).json({
      message: 'User registered successfully',
      user,
      tokens: {
        accessToken: finalTokenPair.accessToken,
        refreshToken: finalTokenPair.refreshToken,
        expiresAt: getTokenExpiration('access')
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration Failed',
      message: 'Internal server error during registration'
    });
  }
}

/**
 * Login user
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Email and password are required'
      });
    }

    // Find user
    const user = await authControllerPrisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (!user) {
      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid email or password'
      });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid email or password'
      });
    }

    // Deactivate any existing sessions for this user (optional - for single session)
    // await authControllerPrisma.userSession.updateMany({
    //   where: { userId: user.id, isActive: true },
    //   data: { isActive: false }
    // });

    // Generate tokens
    const tokenPair = generateTokenPair({
      userId: user.id,
      email: user.email,
      sessionId: 'temp-session-id'
    });

    // Generate device ID for this session
    const deviceId = req.headers['x-device-id'] || `device-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const userAgent = req.headers['user-agent'] || '';

    // Determine device type based on user agent
    let deviceType = 'DESKTOP';
    if (userAgent.includes('Mobile') || userAgent.includes('Android') || userAgent.includes('iPhone')) {
      deviceType = 'MOBILE';
    } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
      deviceType = 'TABLET';
    }

    // Check if session with this device already exists and remove it
    await authControllerPrisma.userSession.deleteMany({
      where: {
        userId: user.id,
        deviceId: deviceId
      }
    });

    // Create new session
    const session = await authControllerPrisma.userSession.create({
      data: {
        userId: user.id,
        deviceId: deviceId,
        refreshToken: tokenPair.refreshToken,
        deviceType: deviceType,
        browserInfo: userAgent.substring(0, 255), // Limit length
        ipAddress: req.ip || req.connection.remoteAddress || null,
        userAgent: userAgent.substring(0, 255), // Limit length
        isActive: true,
        lastActivityAt: new Date(),
        expiresAt: getTokenExpiration('refresh')
      }
    });

    // Regenerate tokens with actual session ID
    const finalTokenPair = generateTokenPair({
      userId: user.id,
      email: user.email,
      sessionId: session.id
    });

    // Update session
    await authControllerPrisma.userSession.update({
      where: { id: session.id },
      data: { refreshToken: finalTokenPair.refreshToken }
    });

    // Update last login
    await authControllerPrisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const userResponse = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      emailVerified: user.emailVerified,
      lastLoginAt: new Date()
    };

    res.json({
      message: 'Login successful',
      user: userResponse,
      tokens: {
        accessToken: finalTokenPair.accessToken,
        refreshToken: finalTokenPair.refreshToken,
        expiresAt: getTokenExpiration('access')
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Authentication Failed',
      message: 'Internal server error during login'
    });
  }
}

/**
 * Refresh access token
 */
async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Refresh token required'
      });
    }

    // Verify refresh token
    const tokenPayload = verifyRefreshToken(refreshToken);

    // Find session
    const session = await authControllerPrisma.userSession.findFirst({
      where: {
        id: tokenPayload.sessionId,
        userId: tokenPayload.userId,
        refreshToken: refreshToken,
        isActive: true,
        expiresAt: {
          gt: new Date()
        }
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            emailVerified: true
          }
        }
      }
    });

    if (!session) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired refresh token'
      });
    }

    // Generate new token pair
    const newTokenPair = generateTokenPair({
      userId: session.user.id,
      email: session.user.email,
      sessionId: session.id
    });

    // Update session with new refresh token
    await authControllerPrisma.userSession.update({
      where: { id: session.id },
      data: {
        refreshToken: newTokenPair.refreshToken,
        lastActivityAt: new Date()
      }
    });

    res.json({
      message: 'Tokens refreshed successfully',
      tokens: {
        accessToken: newTokenPair.accessToken,
        refreshToken: newTokenPair.refreshToken,
        expiresAt: getTokenExpiration('access')
      }
    });

  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid refresh token'
    });
  }
}

/**
 * Logout user
 */
async function logout(req, res) {
  try {
    const { refreshToken } = req.body;
    const sessionId = req.user?.sessionId;

    // If we have a session ID from auth middleware, use it
    if (sessionId) {
      await authControllerPrisma.userSession.update({
        where: { id: sessionId },
        data: { isActive: false }
      });
    }
    // Otherwise, try to find by refresh token
    else if (refreshToken) {
      await authControllerPrisma.userSession.updateMany({
        where: {
          refreshToken: refreshToken,
          isActive: true
        },
        data: { isActive: false }
      });
    }

    res.json({
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error);
    // Return success even on error to prevent information leakage
    res.json({
      message: 'Logout successful'
    });
  }
}

/**
 * Get current user profile
 */
async function getProfile(req, res) {
  try {
    const userId = req.user.userId;

    const user = await authControllerPrisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        emailVerified: true,
        createdAt: true,
        lastLoginAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        error: 'User Not Found',
        message: 'User profile not found'
      });
    }

    res.json({
      user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      error: 'Profile Fetch Failed',
      message: 'Failed to fetch user profile'
    });
  }
}

/**
 * Update user profile
 */
async function updateProfile(req, res) {
  try {
    const userId = req.user.userId;
    const { firstName, lastName } = req.body;

    const updatedUser = await authControllerPrisma.user.update({
      where: { id: userId },
      data: {
        firstName: firstName || null,
        lastName: lastName || null
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        emailVerified: true,
        createdAt: true,
        lastLoginAt: true
      }
    });

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      error: 'Profile Update Failed',
      message: 'Failed to update user profile'
    });
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  getProfile,
  updateProfile
};