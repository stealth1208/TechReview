const { PrismaClient } = require('@prisma/client');

const userPrisma = new PrismaClient();

/**
 * Get user profile
 */
async function getUserProfile(req, res) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    // Get user with assessment statistics
    const user = await userPrisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
        preferences: true,
        emailVerified: true,
        createdAt: true,
        lastLoginAt: true,
        assessments: {
          where: {
            status: 'COMPLETED'
          },
          select: {
            id: true,
            score: true,
            categoryId: true,
            category: {
              select: {
                name: true
              }
            },
            completedAt: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'User not found'
      });
    }

    // Calculate assessment statistics
    const completedAssessments = user.assessments;
    const totalAssessments = completedAssessments.length;
    const averageScore = totalAssessments > 0
      ? completedAssessments.reduce((sum, assessment) => sum + assessment.score, 0) / totalAssessments
      : 0;

    // Get unique categories completed
    const categoriesCompleted = new Set(completedAssessments.map(a => a.categoryId)).size;

    // Find best category (highest average score)
    const categoryScores = {};
    completedAssessments.forEach(assessment => {
      const categoryName = assessment.category.name;
      if (!categoryScores[categoryName]) {
        categoryScores[categoryName] = { total: 0, count: 0 };
      }
      categoryScores[categoryName].total += assessment.score;
      categoryScores[categoryName].count += 1;
    });

    let bestCategory = null;
    let bestScore = 0;
    Object.entries(categoryScores).forEach(([category, data]) => {
      const avgScore = data.total / data.count;
      if (avgScore > bestScore) {
        bestScore = avgScore;
        bestCategory = category;
      }
    });

    // Parse preferences JSON
    let preferences = {};
    try {
      preferences = user.preferences ? JSON.parse(user.preferences) : {};
    } catch (error) {
      preferences = {};
    }

    const userProfile = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      profilePicture: user.profilePicture,
      preferences: preferences,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
      assessmentStats: {
        totalAssessments,
        averageScore: Math.round(averageScore * 100) / 100,
        categoriesCompleted,
        bestCategory
      }
    };

    res.status(200).json(userProfile);

  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get user profile'
    });
  }
}

/**
 * Update user profile
 */
async function updateUserProfile(req, res) {
  try {
    const userId = req.user?.userId;
    const { firstName, lastName, preferences } = req.body;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    // Validate input
    if (firstName && (typeof firstName !== 'string' || firstName.length > 50)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'First name must be a string with maximum 50 characters'
      });
    }

    if (lastName && (typeof lastName !== 'string' || lastName.length > 50)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Last name must be a string with maximum 50 characters'
      });
    }

    // Prepare update data
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (preferences !== undefined) {
      try {
        updateData.preferences = JSON.stringify(preferences);
      } catch (error) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Preferences must be a valid JSON object'
        });
      }
    }

    // Update user
    const updatedUser = await userPrisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
        preferences: true,
        emailVerified: true,
        createdAt: true,
        lastLoginAt: true
      }
    });

    // Parse preferences for response
    let parsedPreferences = {};
    try {
      parsedPreferences = updatedUser.preferences ? JSON.parse(updatedUser.preferences) : {};
    } catch (error) {
      parsedPreferences = {};
    }

    const responseUser = {
      ...updatedUser,
      preferences: parsedPreferences
    };

    res.status(200).json(responseUser);

  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update user profile'
    });
  }
}

/**
 * Get user sessions (for multi-device management)
 */
async function getUserSessions(req, res) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const sessions = await userPrisma.userSession.findMany({
      where: {
        userId: userId,
        isActive: true,
        expiresAt: {
          gt: new Date()
        }
      },
      select: {
        id: true,
        deviceId: true,
        deviceType: true,
        browserInfo: true,
        lastActivityAt: true,
        createdAt: true
      },
      orderBy: {
        lastActivityAt: 'desc'
      }
    });

    res.status(200).json(sessions);

  } catch (error) {
    console.error('Get user sessions error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get user sessions'
    });
  }
}

/**
 * Revoke user session
 */
async function revokeUserSession(req, res) {
  try {
    const userId = req.user?.userId;
    const { sessionId } = req.params;

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    // Check if session belongs to user
    const session = await userPrisma.userSession.findFirst({
      where: {
        id: sessionId,
        userId: userId,
        isActive: true
      }
    });

    if (!session) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Session not found or already revoked'
      });
    }

    // Revoke session
    await userPrisma.userSession.update({
      where: { id: sessionId },
      data: { isActive: false }
    });

    res.status(200).json({
      message: 'Session revoked successfully'
    });

  } catch (error) {
    console.error('Revoke user session error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to revoke session'
    });
  }
}

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUserSessions,
  revokeUserSession
};