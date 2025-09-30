const express = require('express');
const { query } = require('express-validator');
const Product = require('../models/Product');
const { optionalAuth } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with filtering and pagination
// @access  Public
router.get('/', 
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('category').optional().trim(),
    query('minPrice').optional().isFloat({ min: 0 }).withMessage('Min price must be non-negative'),
    query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Max price must be non-negative'),
    query('search').optional().trim(),
    query('sortBy').optional().isIn(['name', 'price', 'createdAt', 'rating']).withMessage('Invalid sort field'),
    query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
  ],
  handleValidationErrors,
  optionalAuth,
  async (req, res) => {
    try {
      const {
        page = 1,
        limit = 12,
        category,
        minPrice,
        maxPrice,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        featured
      } = req.query;

      // Build filter object
      const filter = { isActive: true };

      if (category) {
        filter.category = category;
      }

      if (minPrice || maxPrice) {
        filter.price = {};
        if (minPrice) filter.price.$gte = parseFloat(minPrice);
        if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
      }

      if (search) {
        filter.$text = { $search: search };
      }

      if (featured === 'true') {
        filter.isFeatured = true;
      }

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // Execute query
      const [products, total] = await Promise.all([
        Product.find(filter)
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Product.countDocuments(filter)
      ]);

      // Calculate pagination info
      const totalPages = Math.ceil(total / parseInt(limit));
      const hasNextPage = parseInt(page) < totalPages;
      const hasPrevPage = parseInt(page) > 1;

      res.json({
        message: 'Products retrieved successfully',
        success: true,
        data: {
          products,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalProducts: total,
            hasNextPage,
            hasPrevPage,
            limit: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({
        message: 'Failed to retrieve products',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   GET /api/products/categories
// @desc    Get all product categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    
    res.json({
      message: 'Categories retrieved successfully',
      success: true,
      data: { categories }
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      message: 'Failed to retrieve categories',
      success: false,
      error: error.message
    });
  }
});

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    // First try to get featured products
    let products = await Product.find({ 
      isActive: true, 
      isFeatured: true 
    })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .lean();

    // If no featured products found, get recent products instead
    if (products.length === 0) {
      products = await Product.find({ 
        isActive: true 
      })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .lean();
    }

    res.json({
      message: 'Featured products retrieved successfully',
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({
      message: 'Failed to retrieve featured products',
      success: false,
      error: error.message
    });
  }
});

// @route   GET /api/products/search
// @desc    Search products
// @access  Public
router.get('/search', 
  [
    query('q').notEmpty().withMessage('Search query is required').trim(),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { q, limit = 20 } = req.query;

      const products = await Product.find({
        $and: [
          { isActive: true },
          {
            $or: [
              { name: { $regex: q, $options: 'i' } },
              { description: { $regex: q, $options: 'i' } },
              { tags: { $in: [new RegExp(q, 'i')] } },
              { brand: { $regex: q, $options: 'i' } }
            ]
          }
        ]
      })
      .limit(parseInt(limit))
      .sort({ rating: -1, createdAt: -1 })
      .lean();

      res.json({
        message: 'Search completed successfully',
        success: true,
        data: { 
          products,
          query: q,
          count: products.length
        }
      });
    } catch (error) {
      console.error('Search products error:', error);
      res.status(500).json({
        message: 'Search failed',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ 
      _id: req.params.id, 
      isActive: true 
    }).lean();

    if (!product) {
      return res.status(404).json({
        message: 'Product not found',
        success: false
      });
    }

    // Get related products (same category, excluding current product)
    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      isActive: true
    })
    .limit(4)
    .sort({ rating: -1 })
    .lean();

    res.json({
      message: 'Product retrieved successfully',
      success: true,
      data: { 
        product,
        relatedProducts
      }
    });
  } catch (error) {
    console.error('Get product error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid product ID',
        success: false
      });
    }

    res.status(500).json({
      message: 'Failed to retrieve product',
      success: false,
      error: error.message
    });
  }
});

module.exports = router;