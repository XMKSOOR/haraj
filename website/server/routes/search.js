const express = require('express');
const { query, validationResult } = require('express-validator');
const Product = require('../models/Product');
const Category = require('../models/Category');

const router = express.Router();

// @route   GET /api/search
// @desc    Advanced search with filters
// @access  Public
router.get('/', [
  query('q').optional().trim(),
  query('category').optional().isMongoId().withMessage('Invalid category ID'),
  query('governorate').optional().trim(),
  query('city').optional().trim(),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Min price must be positive'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Max price must be positive'),
  query('condition').optional().isIn(['new', 'like_new', 'good', 'fair', 'poor']),
  query('sort').optional().isIn(['relevance', 'newest', 'oldest', 'price_low', 'price_high', 'popular']),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('urgent').optional().isBoolean(),
  query('featured').optional().isBoolean(),
  query('negotiable').optional().isBoolean()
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
      q: searchQuery,
      category,
      governorate,
      city,
      minPrice,
      maxPrice,
      condition,
      sort = 'relevance',
      page = 1,
      limit = 20,
      urgent,
      featured,
      negotiable
    } = req.query;

    // Build filter object
    const filter = {
      status: 'active',
      expiresAt: { $gt: new Date() }
    };

    // Text search
    if (searchQuery) {
      filter.$text = { $search: searchQuery };
    }

    // Category filter
    if (category) {
      // Get all subcategories
      const subcategories = await Category.find({ parent: category });
      const categoryIds = [category, ...subcategories.map(cat => cat._id)];
      filter.category = { $in: categoryIds };
    }

    // Location filters
    if (governorate) {
      filter['location.governorate'] = new RegExp(governorate, 'i');
    }
    if (city) {
      filter['location.city'] = new RegExp(city, 'i');
    }

    // Price filters
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // Condition filter
    if (condition) {
      filter.condition = condition;
    }

    // Boolean filters
    if (urgent !== undefined) filter.isUrgent = urgent === 'true';
    if (featured !== undefined) filter.isFeatured = featured === 'true';
    if (negotiable !== undefined) filter.isNegotiable = negotiable === 'true';

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'relevance':
        if (searchQuery) {
          sortObj = { score: { $meta: 'textScore' } };
        } else {
          sortObj = { createdAt: -1 };
        }
        break;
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
    
    let query = Product.find(filter)
      .populate('category', 'name nameAr slug')
      .populate('seller', 'username firstName lastName city governorate avatar isVerified')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    // Add text score for relevance sorting
    if (searchQuery && sort === 'relevance') {
      query = query.select({ score: { $meta: 'textScore' } });
    }

    const [products, total] = await Promise.all([
      query.lean(),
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
      },
      filters: {
        searchQuery,
        category,
        governorate,
        city,
        minPrice,
        maxPrice,
        condition,
        sort,
        urgent,
        featured,
        negotiable
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      error: 'Server error during search'
    });
  }
});

// @route   GET /api/search/suggestions
// @desc    Get search suggestions
// @access  Public
router.get('/suggestions', [
  query('q').trim().isLength({ min: 2 }).withMessage('Query must be at least 2 characters')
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

    const { q: searchQuery } = req.query;

    // Search in products
    const productSuggestions = await Product.find({
      $text: { $search: searchQuery },
      status: 'active',
      expiresAt: { $gt: new Date() }
    })
    .select('title category')
    .populate('category', 'name nameAr')
    .limit(5)
    .lean();

    // Search in categories
    const categorySuggestions = await Category.find({
      $text: { $search: searchQuery },
      isActive: true
    })
    .select('name nameAr slug')
    .limit(3)
    .lean();

    // Get popular searches (you might want to implement this with a separate collection)
    const popularSearches = [
      'سيارات',
      'عقارات',
      'إلكترونيات',
      'أثاث',
      'وظائف'
    ];

    res.json({
      suggestions: {
        products: productSuggestions,
        categories: categorySuggestions,
        popular: popularSearches
      }
    });

  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({
      error: 'Server error while fetching suggestions'
    });
  }
});

// @route   GET /api/search/autocomplete
// @desc    Get autocomplete results
// @access  Public
router.get('/autocomplete', [
  query('q').trim().isLength({ min: 1 }).withMessage('Query is required')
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

    const { q: searchQuery } = req.query;

    // Search in product titles
    const productResults = await Product.find({
      title: { $regex: searchQuery, $options: 'i' },
      status: 'active',
      expiresAt: { $gt: new Date() }
    })
    .select('title category')
    .populate('category', 'name nameAr')
    .limit(10)
    .lean();

    // Search in category names
    const categoryResults = await Category.find({
      $or: [
        { name: { $regex: searchQuery, $options: 'i' } },
        { nameAr: { $regex: searchQuery, $options: 'i' } }
      ],
      isActive: true
    })
    .select('name nameAr slug')
    .limit(5)
    .lean();

    res.json({
      results: {
        products: productResults,
        categories: categoryResults
      }
    });

  } catch (error) {
    console.error('Autocomplete error:', error);
    res.status(500).json({
      error: 'Server error during autocomplete'
    });
  }
});

// @route   GET /api/search/filters
// @desc    Get available filters for search
// @access  Public
router.get('/filters', async (req, res) => {
  try {
    const { category } = req.query;

    // Get price range
    const priceAggregation = [
      { $match: { status: 'active', expiresAt: { $gt: new Date() } } }
    ];

    if (category) {
      const subcategories = await Category.find({ parent: category });
      const categoryIds = [category, ...subcategories.map(cat => cat._id)];
      priceAggregation[0].$match.category = { $in: categoryIds };
    }

    priceAggregation.push(
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      }
    );

    const priceRange = await Product.aggregate(priceAggregation);

    // Get available conditions
    const conditions = await Product.distinct('condition', {
      status: 'active',
      expiresAt: { $gt: new Date() }
    });

    // Get available governorates
    const governorates = await Product.distinct('location.governorate', {
      status: 'active',
      expiresAt: { $gt: new Date() }
    });

    // Get available cities (if governorate is specified)
    let cities = [];
    if (req.query.governorate) {
      cities = await Product.distinct('location.city', {
        'location.governorate': req.query.governorate,
        status: 'active',
        expiresAt: { $gt: new Date() }
      });
    }

    res.json({
      filters: {
        priceRange: priceRange[0] || { minPrice: 0, maxPrice: 0 },
        conditions,
        governorates,
        cities
      }
    });

  } catch (error) {
    console.error('Get filters error:', error);
    res.status(500).json({
      error: 'Server error while fetching filters'
    });
  }
});

module.exports = router;

