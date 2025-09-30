const express = require('express');
const { body, query } = require('express-validator');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// @route   POST /api/orders
// @desc    Create new order from cart
// @access  Private
router.post('/',
  authenticateToken,
  [
    body('shippingAddress.firstName')
      .notEmpty()
      .withMessage('First name is required')
      .trim(),
    body('shippingAddress.lastName')
      .notEmpty()
      .withMessage('Last name is required')
      .trim(),
    body('shippingAddress.street')
      .notEmpty()
      .withMessage('Street address is required')
      .trim(),
    body('shippingAddress.city')
      .notEmpty()
      .withMessage('City is required')
      .trim(),
    body('shippingAddress.state')
      .notEmpty()
      .withMessage('State is required')
      .trim(),
    body('shippingAddress.zipCode')
      .notEmpty()
      .withMessage('ZIP code is required')
      .trim(),
    body('shippingAddress.country')
      .optional()
      .trim(),
    body('shippingAddress.phone')
      .optional()
      .matches(/^\+?[\d\s-()]+$/)
      .withMessage('Invalid phone number format'),
    body('paymentMethod')
      .isIn(['credit_card', 'debit_card', 'paypal', 'stripe', 'cash_on_delivery'])
      .withMessage('Invalid payment method'),
    body('notes')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Notes cannot exceed 500 characters')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { shippingAddress, paymentMethod, notes } = req.body;

      // Get user's cart
      const cart = await Cart.findOne({ user: req.user._id })
        .populate('items.product');

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          message: 'Cart is empty',
          success: false
        });
      }

      // Validate stock availability and prepare order items
      const orderItems = [];
      let subtotal = 0;

      for (const cartItem of cart.items) {
        const product = cartItem.product;

        if (!product || !product.isActive) {
          return res.status(400).json({
            message: `Product ${product?.name || 'Unknown'} is no longer available`,
            success: false
          });
        }

        if (product.stockCount < cartItem.quantity) {
          return res.status(400).json({
            message: `Insufficient stock for ${product.name}. Only ${product.stockCount} available`,
            success: false
          });
        }

        const itemTotal = cartItem.price * cartItem.quantity;
        subtotal += itemTotal;

        orderItems.push({
          product: product._id,
          productName: product.name,
          productImage: product.images[0]?.url || '',
          quantity: cartItem.quantity,
          price: cartItem.price,
          total: itemTotal
        });
      }

      // Calculate taxes and shipping (mock calculation)
      const tax = subtotal * 0.08; // 8% tax
      const shipping = subtotal > 100 ? 0 : 10; // Free shipping over $100
      const total = subtotal + tax + shipping;

      // Create order
      const order = new Order({
        user: req.user._id,
        items: orderItems,
        shippingAddress,
        paymentMethod,
        notes,
        subtotal,
        tax,
        shipping,
        total
      });

      await order.save();

      // Update product stock counts
      for (const cartItem of cart.items) {
        await Product.findByIdAndUpdate(
          cartItem.product._id,
          { $inc: { stockCount: -cartItem.quantity } }
        );
      }

      // Clear user's cart
      cart.clearCart();
      await cart.save();

      // Populate order details for response
      await order.populate('user', 'username email');

      res.status(201).json({
        message: 'Order placed successfully',
        success: true,
        data: { order }
      });
    } catch (error) {
      console.error('Create order error:', error);
      res.status(500).json({
        message: 'Failed to create order',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get('/',
  authenticateToken,
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('status')
      .optional()
      .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
      .withMessage('Invalid order status')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const {
        page = 1,
        limit = 10,
        status
      } = req.query;

      // Build filter
      const filter = { user: req.user._id };
      if (status) {
        filter.orderStatus = status;
      }

      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // Get orders
      const [orders, total] = await Promise.all([
        Order.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Order.countDocuments(filter)
      ]);

      // Calculate pagination info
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
            hasNextPage: parseInt(page) < totalPages,
            hasPrevPage: parseInt(page) > 1,
            limit: parseInt(limit)
          }
        }
      });
    } catch (error) {
      console.error('Get orders error:', error);
      res.status(500).json({
        message: 'Failed to retrieve orders',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('items.product', 'name images').lean();

    if (!order) {
      return res.status(404).json({
        message: 'Order not found',
        success: false
      });
    }

    res.json({
      message: 'Order retrieved successfully',
      success: true,
      data: { order }
    });
  } catch (error) {
    console.error('Get order error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid order ID',
        success: false
      });
    }

    res.status(500).json({
      message: 'Failed to retrieve order',
      success: false,
      error: error.message
    });
  }
});

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel order (only if pending or confirmed)
// @access  Private
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        message: 'Order not found',
        success: false
      });
    }

    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({
        message: 'Order cannot be cancelled at this stage',
        success: false
      });
    }

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stockCount: item.quantity } }
      );
    }

    // Update order status
    order.updateStatus('cancelled', 'Cancelled by customer');
    await order.save();

    res.json({
      message: 'Order cancelled successfully',
      success: true,
      data: { order }
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      message: 'Failed to cancel order',
      success: false,
      error: error.message
    });
  }
});

module.exports = router;