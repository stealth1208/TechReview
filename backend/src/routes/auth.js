const express = require('express');
const { register, login, refresh, logout } = require('../auth/controller.js');
const { authenticateToken } = require('../middleware/auth.js');

const authRouter = express.Router();

// Register endpoint
authRouter.post('/register', register);

// Login endpoint
authRouter.post('/login', login);

// Refresh token endpoint
authRouter.post('/refresh', refresh);

// Logout endpoint (requires authentication)
authRouter.post('/logout', authenticateToken, logout);

module.exports = authRouter;