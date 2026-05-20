const orderService = require('../services/orderService');

const checkout = async (req, res) => {
    try {
        const order = await orderService.checkoutCart(req.user.id, req.body);
        res.status(201).json({ success: true, message: 'Order created successfully', data: order });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await orderService.loadOrders(req.user.id);
        res.status(200).json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getOrderDetail = async (req, res) => {
    try {
        const order = await orderService.loadOrderById(req.user.id, req.params.orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        res.status(200).json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const cancelOrder = async (req, res) => {
    try {
        const order = await orderService.cancelOrder(req.user.id, req.params.orderId, req.body.reason);
        res.status(200).json({ success: true, message: 'Cancel request processed', data: order });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await orderService.updateOrderStatus(req.params.orderId, status);
        res.status(200).json({ success: true, message: 'Order status updated', data: order });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = { checkout, getOrders, getOrderDetail, cancelOrder, updateStatus };
