const express = require('express');
const { body, param } = require('express-validator');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate({
        path: 'items.product',
        select: 'name price images stockCount isActive'
      });

    if (!cart) {
      return res.json({
        message: 'Cart retrieved successfully',
        success: true,
        data: {
          cart: {
            items: [],
            totalAmount: 0,
            totalItems: 0
          }
        }
      });
    }

    // Filter out inactive products and update cart
    const activeItems = cart.items.filter(item => 
      item.product && item.product.isActive
    );

    if (activeItems.length !== cart.items.length) {
      cart.items = activeItems;
      await cart.save();
    }

    res.json({
      message: 'Cart retrieved successfully',
      success: true,
      data: { cart }
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      message: 'Failed to retrieve cart',
      success: false,
      error: error.message
    });
  }
});

// @route   POST /api/cart
// @desc    Add item to cart
// @access  Private
router.post('/',
  authenticateToken,
  [
    body('productId')
      .isMongoId()
      .withMessage('Invalid product ID'),
    body('quantity')
      .isInt({ min: 1, max: 50 })
      .withMessage('Quantity must be between 1 and 50')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { productId, quantity } = req.body;

      // Check if product exists and is active
      const product = await Product.findOne({ 
        _id: productId, 
        isActive: true 
      });

      if (!product) {
        return res.status(404).json({
          message: 'Product not found or inactive',
          success: false
        });
      }

      // Check stock availability
      if (product.stockCount < quantity) {
        return res.status(400).json({
          message: `Only ${product.stockCount} items available in stock`,
          success: false
        });
      }

      // Find or create cart
      let cart = await Cart.findOne({ user: req.user._id });
      
      if (!cart) {
        cart = new Cart({ user: req.user._id, items: [] });
      }

      // Check if item already exists in cart
      const existingItemIndex = cart.items.findIndex(item => 
        item.product.toString() === productId
      );

      if (existingItemIndex >= 0) {
        // Update existing item
        const newQuantity = cart.items[existingItemIndex].quantity + quantity;
        
        if (newQuantity > product.stockCount) {
          return res.status(400).json({
            message: `Cannot add ${quantity} more items. Only ${product.stockCount - cart.items[existingItemIndex].quantity} more available`,
            success: false
          });
        }

        cart.items[existingItemIndex].quantity = newQuantity;
        cart.items[existingItemIndex].price = product.finalPrice || product.price;
      } else {
        // Add new item
        cart.items.push({
          product: productId,
          quantity,
          price: product.finalPrice || product.price
        });
      }

      await cart.save();

      // Populate and return updated cart
      await cart.populate({
        path: 'items.product',
        select: 'name price images stockCount isActive'
      });

      res.json({
        message: 'Item added to cart successfully',
        success: true,
        data: { cart }
      });
    } catch (error) {
      console.error('Add to cart error:', error);
      res.status(500).json({
        message: 'Failed to add item to cart',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   PUT /api/cart/:productId
// @desc    Update item quantity in cart
// @access  Private
router.put('/:productId',
  authenticateToken,
  [
    param('productId')
      .isMongoId()
      .withMessage('Invalid product ID'),
    body('quantity')
      .isInt({ min: 0, max: 50 })
      .withMessage('Quantity must be between 0 and 50')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { productId } = req.params;
      const { quantity } = req.body;

      const cart = await Cart.findOne({ user: req.user._id });
      
      if (!cart) {
        return res.status(404).json({
          message: 'Cart not found',
          success: false
        });
      }

      const itemIndex = cart.items.findIndex(item => 
        item.product.toString() === productId
      );

      if (itemIndex === -1) {
        return res.status(404).json({
          message: 'Item not found in cart',
          success: false
        });
      }

      if (quantity === 0) {
        // Remove item from cart
        cart.items.splice(itemIndex, 1);
      } else {
        // Check stock availability
        const product = await Product.findById(productId);
        if (!product || !product.isActive) {
          return res.status(404).json({
            message: 'Product not found or inactive',
            success: false
          });
        }

        if (product.stockCount < quantity) {
          return res.status(400).json({
            message: `Only ${product.stockCount} items available in stock`,
            success: false
          });
        }

        // Update quantity
        cart.items[itemIndex].quantity = quantity;
        cart.items[itemIndex].price = product.finalPrice || product.price;
      }

      await cart.save();

      // Populate and return updated cart
      await cart.populate({
        path: 'items.product',
        select: 'name price images stockCount isActive'
      });

      res.json({
        message: 'Cart updated successfully',
        success: true,
        data: { cart }
      });
    } catch (error) {
      console.error('Update cart error:', error);
      res.status(500).json({
        message: 'Failed to update cart',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   DELETE /api/cart/:productId
// @desc    Remove item from cart
// @access  Private
router.delete('/:productId',
  authenticateToken,
  [
    param('productId')
      .isMongoId()
      .withMessage('Invalid product ID')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { productId } = req.params;

      const cart = await Cart.findOne({ user: req.user._id });
      
      if (!cart) {
        return res.status(404).json({
          message: 'Cart not found',
          success: false
        });
      }

      const initialLength = cart.items.length;
      cart.items = cart.items.filter(item => 
        item.product.toString() !== productId
      );

      if (cart.items.length === initialLength) {
        return res.status(404).json({
          message: 'Item not found in cart',
          success: false
        });
      }

      await cart.save();

      // Populate and return updated cart
      await cart.populate({
        path: 'items.product',
        select: 'name price images stockCount isActive'
      });

      res.json({
        message: 'Item removed from cart successfully',
        success: true,
        data: { cart }
      });
    } catch (error) {
      console.error('Remove from cart error:', error);
      res.status(500).json({
        message: 'Failed to remove item from cart',
        success: false,
        error: error.message
      });
    }
  }
);

// @route   DELETE /api/cart
// @desc    Clear entire cart
// @access  Private
router.delete('/', authenticateToken, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      return res.json({
        message: 'Cart is already empty',
        success: true,
        data: {
          cart: {
            items: [],
            totalAmount: 0,
            totalItems: 0
          }
        }
      });
    }

    cart.clearCart();
    await cart.save();

    res.json({
      message: 'Cart cleared successfully',
      success: true,
      data: { cart }
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      message: 'Failed to clear cart',
      success: false,
      error: error.message
    });
  }
});

module.exports = router;