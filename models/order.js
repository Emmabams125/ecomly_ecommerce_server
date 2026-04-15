const { Schema, model } = require('mongoose');
const { User } = require('./user');

const orderSchema = Schema(
    {
        orderItems: [{ type: Schema.Types.ObjectId, ref: 'OrderItem', required: true }],
        shippingAddress: { type: String, required: true },
        city: { type: String, required: true },
        postalCode: String,
        country: { type: String, requireed: true },
        phone: { type: String, required: true },
        paymentId: String,
        staus: {
            type: String,
            required: true,
            enum: [
                'pending',
                'process',
                'shipped',
                'out-for-dellivery',
                'delivered',
                'cancelled',
                'on-hold',
                'expired',
            ],
        },
        statusHistory: {
            required: true,
            default: ['pending'],
            type: [String],
            enum: [
                'pending',
                'process',
                'shipped',
                'out-for-dellivery',
                'delivered',
                'cancelled',
                'on-hold',
                'expired',
            ],
        },
        totalPrice: Number,
        User: { type: Schema.Types.ObjectId, ref: 'User' },
        dateOrdered: { type: Date, default: Date.now }
    }
);


orderSchema.set('toObject', { virtuals: true });
orderSchema.set('toJSON', { virtuals: true });

exports.Order = model('Order', orderSchema);