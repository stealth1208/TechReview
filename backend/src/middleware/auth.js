const { verifyAccessToken } = require('../auth/jwt.js');
const { PrismaClient } = require('@prisma/client');

const authPrisma = new PrismaClient();

// Admin emails - in production this should be in environment variables
const ADMIN_EMAILS = [
  'admin@seniorreviews.com',
  'superuser@seniorreviews.com',
  'admin' // Default admin user
];

/**
 * Middleware to authenticate JWT tokens
 */
async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Access token required'
      });
    }

    // Verify the token
    const tokenPayload = verifyAccessToken(token);

    // Check if session is still valid
    const session = await authPrisma.userSession.findFirst({
      where: {
        id: tokenPayload.sessionId,
        userId: tokenPayload.userId,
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
        message: 'Invalid or expired session'
      });
    }

    // Update last activity
    await authPrisma.userSession.update({
      where: { id: session.id },
      data: { lastActivityAt: new Date() }
    });

    // Attach user info to request
    req.user = {
      userId: session.user.id,
      email: session.user.email,
      sessionId: session.id,
      isAdmin: ADMIN_EMAILS.includes(session.user.email)
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid access token'
    });
  }
}

/**
 * Admin authentication middleware
 */
async function authenticateAdmin(req, res, next) {
  try {
    // First authenticate the token
    await new Promise((resolve, reject) => {
      authenticateToken(req, res, (error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    // Check if user is admin
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Admin access required'
      });
    }

    next();
  } catch (error) {
    console.error('Admin authentication error:', error);
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid access token'
    });
  }
}

/**
 * Optional authentication middleware - doesn't fail if no token
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return next();
    }

    const tokenPayload = verifyAccessToken(token);
    const session = await authPrisma.userSession.findFirst({
      where: {
        id: tokenPayload.sessionId,
        userId: tokenPayload.userId,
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

    if (session) {
      req.user = {
        userId: session.user.id,
        email: session.user.email,
        sessionId: session.id,
        isAdmin: ADMIN_EMAILS.includes(session.user.email)
      };

      // Update last activity
      await authPrisma.userSession.update({
        where: { id: session.id },
        data: { lastActivityAt: new Date() }
      });
    }

    next();
  } catch (error) {
    // Don't fail for optional auth, just continue without user
    next();
  }
}

module.exports = {
  authenticateToken,
  authenticateAdmin,
  optionalAuth
};