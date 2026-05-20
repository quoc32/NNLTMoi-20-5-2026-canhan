const { Op } = require('sequelize');
const { sequelize, User, Course, Cart, CartItem, Order, OrderItem } = require('../models');

const ORDER_STATUS = {
    NEW: 'NEW',
    CONFIRMED: 'CONFIRMED',
    PREPARING: 'PREPARING',
    SHIPPING: 'SHIPPING',
    DELIVERED: 'DELIVERED',
    CANCELED: 'CANCELED'
};

const CANCEL_REQUEST_STATUS = {
    NONE: 'NONE',
    REQUESTED: 'REQUESTED',
    APPROVED: 'APPROVED',
    REJECTED: 'REJECTED'
};

const CART_INCLUDE = [
    {
        model: CartItem,
        as: 'items',
        include: [{ model: Course }]
    }
];

const ORDER_INCLUDE = [
    {
        model: OrderItem,
        as: 'items',
        include: [{ model: Course }]
    }
];

const getCourseUnitPrice = (course) => {
    const price = Number(course.price || 0);
    const discount = Number(course.discount || 0);
    return Math.round(price * (1 - discount / 100) * 100) / 100;
};

const buildOrderNumber = () => `OD${Date.now()}`;

const getOrCreateCart = async (userId, transaction) => {
    const [cart] = await Cart.findOrCreate({
        where: { userId },
        defaults: { userId },
        transaction
    });

    return cart;
};

const loadCart = async (userId) => {
    const cart = await Cart.findOne({
        where: { userId },
        include: CART_INCLUDE
    });

    if (!cart) {
        return null;
    }

    const cartJson = cart.toJSON();
    const items = cartJson.items || [];
    const subtotal = items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
    const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

    return {
        ...cartJson,
        subtotal,
        itemCount
    };
};

const autoConfirmPendingOrders = async () => {
    const threshold = new Date(Date.now() - 30 * 60 * 1000);
    const pendingOrders = await Order.findAll({
        where: {
            status: ORDER_STATUS.NEW,
            createdAt: { [Op.lte]: threshold }
        }
    });

    for (const order of pendingOrders) {
        await order.update({
            status: ORDER_STATUS.CONFIRMED,
            confirmedAt: order.confirmedAt || new Date()
        });
    }
};

const loadOrders = async (userId) => {
    await autoConfirmPendingOrders();

    const orders = await Order.findAll({
        where: { userId },
        include: ORDER_INCLUDE,
        order: [['createdAt', 'DESC']]
    });

    return orders.map((order) => order.toJSON());
};

const loadOrderById = async (userId, orderId) => {
    await autoConfirmPendingOrders();

    const order = await Order.findOne({
        where: { id: orderId, userId },
        include: ORDER_INCLUDE
    });

    return order ? order.toJSON() : null;
};

const addToCart = async (userId, courseId, quantity = 1) => {
    const transaction = await sequelize.transaction();

    try {
        const course = await Course.findByPk(courseId, { transaction });
        if (!course) {
            throw new Error('Course not found');
        }

        const cart = await getOrCreateCart(userId, transaction);
        const unitPrice = getCourseUnitPrice(course);
        const existingItem = await CartItem.findOne({
            where: { cartId: cart.id, courseId },
            transaction
        });

        if (existingItem) {
            const nextQuantity = Number(existingItem.quantity) + Number(quantity);
            await existingItem.update({
                quantity: nextQuantity,
                unitPrice,
                discount: course.discount || 0,
                lineTotal: nextQuantity * unitPrice,
                courseTitle: course.title,
                courseThumbnail: course.thumbnail,
                instructor: course.instructor
            }, { transaction });
        } else {
            await CartItem.create({
                cartId: cart.id,
                courseId,
                quantity,
                unitPrice,
                discount: course.discount || 0,
                lineTotal: quantity * unitPrice,
                courseTitle: course.title,
                courseThumbnail: course.thumbnail,
                instructor: course.instructor
            }, { transaction });
        }

        await transaction.commit();
        return await loadCart(userId);
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

const updateCartItem = async (userId, itemId, quantity) => {
    const cart = await Cart.findOne({ where: { userId } });
    if (!cart) {
        throw new Error('Cart is empty');
    }

    const item = await CartItem.findOne({ where: { id: itemId, cartId: cart.id } });
    if (!item) {
        throw new Error('Cart item not found');
    }

    if (quantity <= 0) {
        await item.destroy();
    } else {
        await item.update({
            quantity,
            lineTotal: quantity * Number(item.unitPrice)
        });
    }

    return await loadCart(userId);
};

const removeCartItem = async (userId, itemId) => {
    const cart = await Cart.findOne({ where: { userId } });
    if (!cart) {
        throw new Error('Cart is empty');
    }

    const item = await CartItem.findOne({ where: { id: itemId, cartId: cart.id } });
    if (!item) {
        throw new Error('Cart item not found');
    }

    await item.destroy();
    return await loadCart(userId);
};

const clearCart = async (userId) => {
    const cart = await Cart.findOne({ where: { userId } });
    if (!cart) {
        return null;
    }

    await CartItem.destroy({ where: { cartId: cart.id } });
    return await loadCart(userId);
};

const checkoutCart = async (userId, checkoutData = {}) => {
    const transaction = await sequelize.transaction();

    try {
        const user = await User.findByPk(userId, { transaction });
        if (!user) {
            throw new Error('User not found');
        }

        const cart = await Cart.findOne({
            where: { userId },
            include: [{ model: CartItem, as: 'items' }],
            transaction
        });

        if (!cart || !cart.items || cart.items.length === 0) {
            throw new Error('Cart is empty');
        }

        const paymentMethod = (checkoutData.paymentMethod || 'COD').toUpperCase();
        if (paymentMethod !== 'COD') {
            throw new Error('Only COD payment is supported');
        }

        const shippingName = checkoutData.shippingName || user.fullName || user.username;
        const shippingAddress = checkoutData.shippingAddress || user.address;
        if (!shippingAddress) {
            throw new Error('Shipping address is required');
        }

        const subtotal = cart.items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
        const order = await Order.create({
            userId,
            orderNumber: buildOrderNumber(),
            status: ORDER_STATUS.NEW,
            cancelRequestStatus: CANCEL_REQUEST_STATUS.NONE,
            subtotal,
            totalAmount: subtotal,
            paymentMethod: 'COD',
            paymentStatus: 'PENDING',
            shippingName,
            shippingPhone: checkoutData.shippingPhone || null,
            shippingAddress,
            note: checkoutData.note || null
        }, { transaction });

        const orderItems = cart.items.map((item) => ({
            orderId: order.id,
            courseId: item.courseId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount || 0,
            lineTotal: item.lineTotal,
            courseTitle: item.courseTitle,
            courseThumbnail: item.courseThumbnail,
            instructor: item.instructor
        }));

        await OrderItem.bulkCreate(orderItems, { transaction });
        await CartItem.destroy({ where: { cartId: cart.id }, transaction });

        await transaction.commit();

        return await loadOrderById(userId, order.id);
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

const cancelOrder = async (userId, orderId, reason) => {
    await autoConfirmPendingOrders();

    const order = await Order.findOne({ where: { id: orderId, userId } });
    if (!order) {
        throw new Error('Order not found');
    }

    if (order.status === ORDER_STATUS.DELIVERED || order.status === ORDER_STATUS.CANCELED) {
        throw new Error('Order can no longer be canceled');
    }

    const minutesSinceOrder = (Date.now() - new Date(order.createdAt).getTime()) / 60000;
    if (minutesSinceOrder > 30) {
        throw new Error('You can only cancel within 30 minutes of placing the order');
    }

    if (order.status === ORDER_STATUS.PREPARING) {
        await order.update({
            cancelRequestStatus: CANCEL_REQUEST_STATUS.REQUESTED,
            cancelRequestedAt: new Date(),
            cancelReason: reason || order.cancelReason || null
        });
        return await loadOrderById(userId, orderId);
    }

    await order.update({
        status: ORDER_STATUS.CANCELED,
        cancelRequestStatus: CANCEL_REQUEST_STATUS.APPROVED,
        canceledAt: new Date(),
        cancelReason: reason || order.cancelReason || null
    });

    return await loadOrderById(userId, orderId);
};

const updateOrderStatus = async (orderId, status) => {
    await autoConfirmPendingOrders();

    if (!Object.values(ORDER_STATUS).includes(status)) {
        throw new Error('Invalid order status');
    }

    const order = await Order.findByPk(orderId);
    if (!order) {
        throw new Error('Order not found');
    }

    const updates = { status };
    const now = new Date();

    if (status === ORDER_STATUS.CONFIRMED) updates.confirmedAt = order.confirmedAt || now;
    if (status === ORDER_STATUS.PREPARING) updates.preparingAt = order.preparingAt || now;
    if (status === ORDER_STATUS.SHIPPING) updates.shippingAt = order.shippingAt || now;
    if (status === ORDER_STATUS.DELIVERED) updates.deliveredAt = order.deliveredAt || now;
    if (status === ORDER_STATUS.CANCELED) updates.canceledAt = order.canceledAt || now;

    await order.update(updates);
    return order;
};

module.exports = {
    ORDER_STATUS,
    CANCEL_REQUEST_STATUS,
    loadCart,
    loadOrders,
    loadOrderById,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    checkoutCart,
    cancelOrder,
    updateOrderStatus,
    autoConfirmPendingOrders
};
