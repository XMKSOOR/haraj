const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        error: 'No token provided, authorization denied'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user exists
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        error: 'Token is not valid'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        error: 'Account is deactivated'
      });
    }

    // Add user info to request
    req.user = decoded;
    next();

  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Token is not valid'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token has expired'
      });
    }

    res.status(500).json({
      error: 'Server error during authentication'
    });
  }
};

// Optional auth middleware (doesn't require token but adds user if present)
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);
      
      if (user && user.isActive) {
        req.user = decoded;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

// Admin middleware
const adminAuth = async (req, res, next) => {
  try {
    // First authenticate user
    await auth(req, res, async () => {
      const user = await User.findById(req.user.userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({
          error: 'Access denied. Admin privileges required.'
        });
      }
      
      next();
    });
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(500).json({
      error: 'Server error during admin authentication'
    });
  }
};

// Moderator middleware
const moderatorAuth = async (req, res, next) => {
  try {
    // First authenticate user
    await auth(req, res, async () => {
      const user = await User.findById(req.user.userId);
      
      if (!user || !['admin', 'moderator'].includes(user.role)) {
        return res.status(403).json({
          error: 'Access denied. Moderator privileges required.'
        });
      }
      
      next();
    });
  } catch (error) {
    console.error('Moderator auth error:', error);
    res.status(500).json({
      error: 'Server error during moderator authentication'
    });
  }
};

module.exports = {
  auth,
  optionalAuth,
  adminAuth,
  moderatorAuth
};

