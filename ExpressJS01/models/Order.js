const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Order = sequelize.define('Order', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    orderNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    status: {
        type: DataTypes.ENUM('NEW', 'CONFIRMED', 'PREPARING', 'SHIPPING', 'DELIVERED', 'CANCELED'),
        allowNull: false,
        defaultValue: 'NEW',
    },
    cancelRequestStatus: {
        type: DataTypes.ENUM('NONE', 'REQUESTED', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'NONE',
    },
    cancelReason: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    cancelRequestedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    canceledAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    confirmedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    preparingAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    shippingAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    deliveredAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    subtotal: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
    },
    totalAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
    },
    paymentMethod: {
        type: DataTypes.ENUM('COD'),
        allowNull: false,
        defaultValue: 'COD',
    },
    paymentStatus: {
        type: DataTypes.ENUM('PENDING', 'PAID', 'FAILED'),
        allowNull: false,
        defaultValue: 'PENDING',
    },
    shippingName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    shippingPhone: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    shippingAddress: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    note: {
        type: DataTypes.TEXT,
        allowNull: true,
    }
}, {
    timestamps: true,
});

module.exports = Order;
