const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Product = require('../models/Product');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('-password');

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.json({
      user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      error: 'Server error while fetching profile'
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Please enter a valid phone number'),
  body('city')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('City cannot be empty'),
  body('governorate')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Governorate cannot be empty'),
  body('preferences.language')
    .optional()
    .isIn(['ar', 'en'])
    .withMessage('Language must be either ar or en'),
  body('preferences.notifications.email')
    .optional()
    .isBoolean()
    .withMessage('Email notifications must be a boolean'),
  body('preferences.notifications.push')
    .optional()
    .isBoolean()
    .withMessage('Push notifications must be a boolean'),
  body('preferences.notifications.sms')
    .optional()
    .isBoolean()
    .withMessage('SMS notifications must be a boolean')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'firstName', 'lastName', 'phone', 'city', 'governorate', 'preferences'
    ];
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'preferences') {
          // Merge preferences object
          user.preferences = { ...user.preferences, ...req.body.preferences };
        } else {
          user[field] = req.body[field];
        }
      }
    });

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        phone: user.phone,
        city: user.city,
        governorate: user.governorate,
        avatar: user.avatar,
        isVerified: user.isVerified,
        role: user.role,
        preferences: user.preferences,
        stats: user.stats
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      error: 'Server error while updating profile'
    });
  }
});

// @route   GET /api/users/products
// @desc    Get user's products
// @access  Private
router.get('/products', auth, [
  // Add query validation if needed
], async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    // Build filter
    const filter = { seller: req.user.userId };
    if (status) {
      filter.status = status;
    }

    // Execute query
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name nameAr slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments(filter)
    ]);

    // Calculate pagination
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNext = parseInt(page) < totalPages;
    const hasPrev = parseInt(page) > 1;

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        hasNext,
        hasPrev,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get user products error:', error);
    res.status(500).json({
      error: 'Server error while fetching user products'
    });
  }
});

// @route   GET /api/users/favorites
// @desc    Get user's favorite products
// @access  Private
router.get('/favorites', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Execute query
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [products, total] = await Promise.all([
      Product.find({
        favorites: req.user.userId,
        status: 'active',
        expiresAt: { $gt: new Date() }
      })
        .populate('category', 'name nameAr slug')
        .populate('seller', 'username firstName lastName city governorate avatar isVerified')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments({
        favorites: req.user.userId,
        status: 'active',
        expiresAt: { $gt: new Date() }
      })
    ]);

    // Calculate pagination
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNext = parseInt(page) < totalPages;
    const hasPrev = parseInt(page) > 1;

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        hasNext,
        hasPrev,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      error: 'Server error while fetching favorites'
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get public user profile
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('username firstName lastName city governorate avatar isVerified stats createdAt');

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Get user's active products count
    const activeProductsCount = await Product.countDocuments({
      seller: req.params.id,
      status: 'active',
      expiresAt: { $gt: new Date() }
    });

    res.json({
      user: {
        ...user.toObject(),
        activeProductsCount
      }
    });

  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({
      error: 'Server error while fetching user profile'
    });
  }
});

// @route   GET /api/users/:id/products
// @desc    Get public user's products
// @access  Public
router.get('/:id/products', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Check if user exists
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Execute query
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [products, total] = await Promise.all([
      Product.find({
        seller: req.params.id,
        status: 'active',
        expiresAt: { $gt: new Date() }
      })
        .populate('category', 'name nameAr slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments({
        seller: req.params.id,
        status: 'active',
        expiresAt: { $gt: new Date() }
      })
    ]);

    // Calculate pagination
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNext = parseInt(page) < totalPages;
    const hasPrev = parseInt(page) > 1;

    res.json({
      user: {
        id: user._id,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        city: user.city,
        governorate: user.governorate,
        avatar: user.avatar,
        isVerified: user.isVerified,
        stats: user.stats
      },
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        hasNext,
        hasPrev,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get public user products error:', error);
    res.status(500).json({
      error: 'Server error while fetching user products'
    });
  }
});

module.exports = router;

