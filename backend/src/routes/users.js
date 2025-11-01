const express = require('express');
const { getUserProfile, updateUserProfile, getUserSessions, revokeUserSession } = require('../users/controller.js');
const { authenticateToken } = require('../middleware/auth.js');

const userRouter = express.Router();

// All user routes require authentication
userRouter.use(authenticateToken);

// Get user profile
userRouter.get('/profile', getUserProfile);

// Update user profile
userRouter.put('/profile', updateUserProfile);

// Get user sessions
userRouter.get('/sessions', getUserSessions);

// Revoke user session
userRouter.delete('/sessions/:sessionId', revokeUserSession);

module.exports = userRouter;