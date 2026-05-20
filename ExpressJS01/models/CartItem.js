const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const CartItem = sequelize.define('CartItem', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    cartId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    courseId: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    unitPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
    },
    discount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    lineTotal: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
    },
    courseTitle: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    courseThumbnail: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    instructor: {
        type: DataTypes.STRING,
        allowNull: false,
    }
}, {
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['cartId', 'courseId']
        }
    ]
});

module.exports = CartItem;
