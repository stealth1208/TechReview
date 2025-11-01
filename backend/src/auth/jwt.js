const jwt = require('jsonwebtoken');

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'your-super-secret-access-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key';
const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d'; // 7 days

/**
 * Generate access and refresh token pair
 */
function generateTokenPair(payload) {
  const accessToken = jwt.sign(
    { ...payload, type: 'access' },
    JWT_ACCESS_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { ...payload, type: 'refresh' },
    JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );

  return { accessToken, refreshToken };
}

/**
 * Verify access token
 */
function verifyAccessToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_ACCESS_SECRET);
    if (decoded.type !== 'access') {
      throw new Error('Invalid token type');
    }
    return {
      userId: decoded.userId,
      email: decoded.email,
      sessionId: decoded.sessionId
    };
  } catch (error) {
    throw new Error('Invalid access token');
  }
}

/**
 * Verify refresh token
 */
function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }
    return {
      userId: decoded.userId,
      email: decoded.email,
      sessionId: decoded.sessionId
    };
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
}

/**
 * Get token expiration time
 */
function getTokenExpiration(tokenType = 'access') {
  const now = new Date();
  if (tokenType === 'access') {
    return new Date(now.getTime() + 15 * 60 * 1000); // 15 minutes
  } else if (tokenType === 'refresh') {
    return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
  }
  return now;
}

module.exports = {
  generateTokenPair,
  verifyAccessToken,
  verifyRefreshToken,
  getTokenExpiration
};