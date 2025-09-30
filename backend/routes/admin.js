const express = require('express');
const { body, query, param } = require('express-validator');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// Apply authentication and admin middleware to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// PRODUCT MANAGEMENT

// @route   GET /api/admin/products
// @desc    Get all products for admin (including inactive)
// @access  Admin
router.get('/products',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('status').optional().isIn(['active', 'inactive', 'all'])
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const {
        page = 1,
        limit = 20,
        status = 'all',
        search
      } = req.query;

      // Build filter
      const filter = {};
      if (status !== 'all') {
        filter.isActive = status === 'active';
      }
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { brand: { $regex: search, $options: 'i' } }
        ];
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [products, total] = await Promise.all([
        Product.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Product.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(total / parseInt(limit));

      res.json({
        message: 'Products retrieved successfully',
        success: true,
        data: {
          products,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalProducts: total,
            limit: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Admin get products error:', error);
      res.status(500).json({
        message: 'Failed to retrieve products',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   POST /api/admin/products
// @desc    Create new product
// @access  Admin
router.post('/products',
  [
    body('name')
      .notEmpty()
      .withMessage('Product name is required')
      .isLength({ max: 100 })
      .withMessage('Name cannot exceed 100 characters'),
    body('description')
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ max: 2000 })
      .withMessage('Description cannot exceed 2000 characters'),
    body('price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('category')
      .isIn(['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports & Outdoors', 'Beauty & Health', 'Toys & Games', 'Automotive', 'Food & Beverages', 'Other'])
      .withMessage('Invalid category'),
    body('stockCount')
      .isInt({ min: 0 })
      .withMessage('Stock count must be a non-negative integer'),
    body('images')
      .isArray({ min: 1 })
      .withMessage('At least one image is required'),
    body('images.*.url')
      .isURL()
      .withMessage('Invalid image URL')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const productData = req.body;

      // Generate SKU if not provided
      if (!productData.sku) {
        const timestamp = Date.now().toString().slice(-6);
        const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        productData.sku = `SKU-${timestamp}-${randomNum}`;
      }

      const product = new Product(productData);
      await product.save();

      res.status(201).json({
        message: 'Product created successfully',
        success: true,
        data: { product }
      });
    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({
        message: 'Failed to create product',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   PUT /api/admin/products/:id
// @desc    Update product
// @access  Admin
router.put('/products/:id',
  [
    param('id').isMongoId().withMessage('Invalid product ID'),
    body('name').optional().isLength({ max: 100 }),
    body('description').optional().isLength({ max: 2000 }),
    body('price').optional().isFloat({ min: 0 }),
    body('stockCount').optional().isInt({ min: 0 }),
    body('category').optional().isIn(['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports & Outdoors', 'Beauty & Health', 'Toys & Games', 'Automotive', 'Food & Beverages', 'Other'])
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );

      if (!product) {
        return res.status(404).json({
          message: 'Product not found',
          success: false
        });
      }

      res.json({
        message: 'Product updated successfully',
        success: true,
        data: { product }
      });
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({
        message: 'Failed to update product',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   DELETE /api/admin/products/:id
// @desc    Delete product (soft delete)
// @access  Admin
router.delete('/products/:id',
  [param('id').isMongoId().withMessage('Invalid product ID')],
  handleValidationErrors,
  async (req, res) => {
    try {
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
      );

      if (!product) {
        return res.status(404).json({
          message: 'Product not found',
          success: false
        });
      }

      res.json({
        message: 'Product deleted successfully',
        success: true,
        data: { product }
      });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({
        message: 'Failed to delete product',
        success: false,
        error: error.message
      });
    }
  }
);

// ORDER MANAGEMENT

// @route   GET /api/admin/orders
// @desc    Get all orders for admin
// @access  Admin
router.get('/orders',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('status').optional().isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        search
      } = req.query;

      // Build filter
      const filter = {};
      if (status) {
        filter.orderStatus = status;
      }
      if (search) {
        filter.$or = [
          { orderNumber: { $regex: search, $options: 'i' } },
          { 'shippingAddress.firstName': { $regex: search, $options: 'i' } },
          { 'shippingAddress.lastName': { $regex: search, $options: 'i' } }
        ];
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [orders, total] = await Promise.all([
        Order.find(filter)
          .populate('user', 'username email')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Order.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(total / parseInt(limit));

      res.json({
        message: 'Orders retrieved successfully',
        success: true,
        data: {
          orders,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalOrders: total,
            limit: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Admin get orders error:', error);
      res.status(500).json({
        message: 'Failed to retrieve orders',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   PUT /api/admin/orders/:id/status
// @desc    Update order status
// @access  Admin
router.put('/orders/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid order ID'),
    body('status')
      .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
      .withMessage('Invalid order status'),
    body('notes').optional().isLength({ max: 500 }),
    body('trackingNumber').optional().trim()
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { status, notes, trackingNumber } = req.body;

      const order = await Order.findById(req.params.id);
      if (!order) {
        return res.status(404).json({
          message: 'Order not found',
          success: false
        });
      }

      // Update order status
      order.updateStatus(status, notes);
      
      if (trackingNumber) {
        order.trackingNumber = trackingNumber;
      }

      await order.save();

      // Populate user info
      await order.populate('user', 'username email');

      res.json({
        message: 'Order status updated successfully',
        success: true,
        data: { order }
      });
    } catch (error) {
      console.error('Update order status error:', error);
      res.status(500).json({
        message: 'Failed to update order status',
        success: false,
        error: error.message
      });
    }
  }
);

// DASHBOARD STATS

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Admin
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalUsers,
      recentOrders
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'pending' }),
      User.countDocuments({ role: 'customer' }),
      Order.find()
        .populate('user', 'username email')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    // Calculate total revenue
    const revenueResult = await Order.aggregate([
      { $match: { orderStatus: { $in: ['delivered', 'shipped'] } } },
      { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    // Get monthly order stats for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyStats = await Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          orders: { $sum: 1 },
          revenue: { $sum: '$total' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      message: 'Dashboard data retrieved successfully',
      success: true,
      data: {
        stats: {
          totalProducts,
          activeProducts,
          totalOrders,
          pendingOrders,
          totalUsers,
          totalRevenue
        },
        recentOrders,
        monthlyStats
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      message: 'Failed to retrieve dashboard data',
      success: false,
      error: error.message
    });
  }
});

module.exports = router;