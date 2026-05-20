const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { checkout, getOrders, getOrderDetail, cancelOrder, updateStatus } = require('../controllers/orderController');

router.use(authMiddleware);

router.get('/', getOrders);
router.post('/checkout', checkout);
router.get('/:orderId', getOrderDetail);
router.patch('/:orderId/cancel', cancelOrder);
router.patch('/:orderId/status', updateStatus);

module.exports = router;
