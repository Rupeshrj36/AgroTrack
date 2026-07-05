const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

/**
 * protect: verifies the JWT sent in the Authorization header (Bearer token),
 * attaches the authenticated user (minus password) to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('User no longer exists');
      }

      if (!req.user.isActive) {
        res.status(403);
        throw new Error('Account has been deactivated');
      }

      return next();
    } catch (error) {
      res.status(401);
      throw new Error('Not authorized, invalid or expired token');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token provided');
  }
});

/**
 * requireApproval: blocks farmers whose account has not yet been approved by an admin.
 */
const requireApproval = asyncHandler(async (req, res, next) => {
  if (req.user.role === 'farmer' && !req.user.isApproved) {
    res.status(403);
    throw new Error('Your account is pending admin approval');
  }
  next();
});

module.exports = { protect, requireApproval };
