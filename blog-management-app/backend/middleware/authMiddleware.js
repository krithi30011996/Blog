const { verifyToken } = require('../utils/auth');

function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7).trim();
}

/**
 * Requires a valid JWT token; returns 401 if missing or invalid.
 */
function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please sign in.',
    });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please sign in again.',
    });
  }

  req.user = decoded;
  return next();
}

/**
 * Attaches req.user if a valid JWT is present, otherwise proceeds as guest.
 */
function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (token) {
    const decoded = verifyToken(token);
    if (decoded) {
      req.user = decoded;
    }
  }
  return next();
}

module.exports = {
  requireAuth,
  optionalAuth,
};
