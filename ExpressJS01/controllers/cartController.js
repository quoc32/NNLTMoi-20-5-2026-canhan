const cartService = require('../services/orderService');

const getCart = async (req, res) => {
    try {
        const cart = await cartService.loadCart(req.user.id);
        res.status(200).json({ success: true, data: cart || { items: [], subtotal: 0, itemCount: 0 } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const addItem = async (req, res) => {
    try {
        const { courseId, quantity } = req.body;
        const cart = await cartService.addToCart(req.user.id, courseId, quantity || 1);
        res.status(200).json({ success: true, message: 'Course added to cart', data: cart });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateItem = async (req, res) => {
    try {
        const { quantity } = req.body;
        const cart = await cartService.updateCartItem(req.user.id, req.params.itemId, Number(quantity));
        res.status(200).json({ success: true, message: 'Cart updated', data: cart });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const removeItem = async (req, res) => {
    try {
        const cart = await cartService.removeCartItem(req.user.id, req.params.itemId);
        res.status(200).json({ success: true, message: 'Cart item removed', data: cart });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const clearCart = async (req, res) => {
    try {
        const cart = await cartService.clearCart(req.user.id);
        res.status(200).json({ success: true, message: 'Cart cleared', data: cart || { items: [], subtotal: 0, itemCount: 0 } });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
