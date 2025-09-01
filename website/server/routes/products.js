const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { auth, optionalAuth } = require('../middleware/auth');
const uploadImage = require('../utils/uploadImage');

const router = express.Router();

// Validation middleware
const createProductValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category')
    .isMongoId()
    .withMessage('Valid category ID is required'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('condition')
    .isIn(['new', 'like_new', 'good', 'fair', 'poor'])
    .withMessage('Invalid condition value'),
  body('location.governorate')
    .trim()
    .notEmpty()
    .withMessage('Governorate is required'),
  body('location.city')
    .trim()
    .notEmpty()
    .withMessage('City is required')
];

// @route   GET /api/products
// @desc    Get all products with filters
// @access  Public
router.get('/', optionalAuth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('category').optional().isMongoId().withMessage('Invalid category ID'),
  query('governorate').optional().trim(),
  query('city').optional().trim(),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Min price must be positive'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Max price must be positive'),
  query('condition').optional().isIn(['new', 'like_new', 'good', 'fair', 'poor']),
  query('sort').optional().isIn(['newest', 'oldest', 'price_low', 'price_high', 'popular']),
  query('urgent').optional().isBoolean(),
  query('featured').optional().isBoolean()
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

    const {
      page = 1,
      limit = 20,
      category,
      governorate,
      city,
      minPrice,
      maxPrice,
      condition,
      sort = 'newest',
      urgent,
      featured,
      search
    } = req.query;

    // Build filter object
    const filter = {
      status: 'active',
      expiresAt: { $gt: new Date() }
    };

    if (category) filter.category = category;
    if (governorate) filter['location.governorate'] = new RegExp(governorate, 'i');
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (condition) filter.condition = condition;
    if (urgent !== undefined) filter.isUrgent = urgent === 'true';
    if (featured !== undefined) filter.isFeatured = featured === 'true';

    // Price filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // Search filter
    if (search) {
      filter.$text = { $search: search };
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'newest':
        sortObj = { createdAt: -1 };
        break;
      case 'oldest':
        sortObj = { createdAt: 1 };
        break;
      case 'price_low':
        sortObj = { price: 1 };
        break;
      case 'price_high':
        sortObj = { price: -1 };
        break;
      case 'popular':
        sortObj = { views: -1 };
        break;
      default:
        sortObj = { createdAt: -1 };
    }

    // Execute query
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name nameAr slug')
        .populate('seller', 'username firstName lastName city governorate avatar isVerified')
        .sort(sortObj)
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
    console.error('Get products error:', error);
    res.status(500).json({
      error: 'Server error while fetching products'
    });
  }
});

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name nameAr slug')
      .populate('seller', 'username firstName lastName city governorate avatar isVerified stats')
      .populate('favorites', 'username');

    if (!product) {
      return res.status(404).json({
        error: 'Product not found'
      });
    }

    // Increment views if user is not the seller
    if (!req.user || req.user.userId !== product.seller._id.toString()) {
      await product.incrementViews();
    }

    // Check if product is in user's favorites
    let isFavorited = false;
    if (req.user) {
      isFavorited = product.favorites.some(fav => fav._id.toString() === req.user.userId);
    }

    res.json({
      product: {
        ...product.toObject(),
        isFavorited
      }
    });

  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      error: 'Server error while fetching product'
    });
  }
});

// @route   POST /api/products
// @desc    Create a new product
// @access  Private
router.post('/', auth, createProductValidation, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    // Check if category exists
    const category = await Category.findById(req.body.category);
    if (!category) {
      return res.status(400).json({
        error: 'Category not found'
      });
    }

    // Create product
    const product = new Product({
      ...req.body,
      seller: req.user.userId,
      status: 'pending' // Will be approved by admin/moderator
    });

    await product.save();

    // Populate category and seller info
    await product.populate('category', 'name nameAr slug');
    await product.populate('seller', 'username firstName lastName city governorate avatar isVerified');

    res.status(201).json({
      message: 'Product created successfully',
      product
    });

  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      error: 'Server error while creating product'
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private
router.put('/:id', auth, createProductValidation, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors.array() 
      });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        error: 'Product not found'
      });
    }

    // Check if user is the seller or admin
    if (product.seller.toString() !== req.user.userId) {
      return res.status(403).json({
        error: 'Not authorized to update this product'
      });
    }

    // Update product
    Object.assign(product, req.body);
    await product.save();

    // Populate category and seller info
    await product.populate('category', 'name nameAr slug');
    await product.populate('seller', 'username firstName lastName city governorate avatar isVerified');

    res.json({
      message: 'Product updated successfully',
      product
    });

  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      error: 'Server error while updating product'
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        error: 'Product not found'
      });
    }

    // Check if user is the seller or admin
    if (product.seller.toString() !== req.user.userId) {
      return res.status(403).json({
        error: 'Not authorized to delete this product'
      });
    }

    await product.remove();

    res.json({
      message: 'Product deleted successfully'
    });

  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      error: 'Server error while deleting product'
    });
  }
});

// @route   POST /api/products/:id/favorite
// @desc    Add/remove product from favorites
// @access  Private
router.post('/:id/favorite', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        error: 'Product not found'
      });
    }

    const isFavorited = product.favorites.includes(req.user.userId);
    
    if (isFavorited) {
      await product.removeFromFavorites(req.user.userId);
      res.json({
        message: 'Product removed from favorites',
        isFavorited: false
      });
    } else {
      await product.addToFavorites(req.user.userId);
      res.json({
        message: 'Product added to favorites',
        isFavorited: true
      });
    }

  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      error: 'Server error while updating favorites'
    });
  }
});

// @route   POST /api/products/:id/images
// @desc    Upload product images
// @access  Private
router.post('/:id/images', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        error: 'Product not found'
      });
    }

    // Check if user is the seller
    if (product.seller.toString() !== req.user.userId) {
      return res.status(403).json({
        error: 'Not authorized to update this product'
      });
    }

    // Handle image upload (implementation depends on your upload service)
    // This is a placeholder - you'll need to implement actual image upload
    const uploadedImages = await uploadImage(req.files);

    // Add images to product
    product.images.push(...uploadedImages);
    await product.save();

    res.json({
      message: 'Images uploaded successfully',
      images: product.images
    });

  } catch (error) {
    console.error('Upload images error:', error);
    res.status(500).json({
      error: 'Server error while uploading images'
    });
  }
});

module.exports = router;

