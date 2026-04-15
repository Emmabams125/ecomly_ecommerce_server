const { Schema, model, Types } = require("mongoose");

const userSchema = Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    paymentCustomerId: String,
    street: String,
    apartment: String,
    city: String,
    postalcode: String,
    country: String,
    phone: { type: String, required: true, trim: true },
    isAdmin: { type: Boolean, default: false },
    resetPasswordOtp: Number,
    resetPasswordOtpExpires: Date,
    cart: [{ type: Schema.Types.ObjectId, ref: 'CartProduct' }],
    wishlist: [
        {
            productId: { type: Types.ObjectId, ref: 'Product', required: true },
            productName: { type: String, required: true },
            productImage: { type: String, required: true },
            productPrice: { type: String, required: true },
        },
    ],
});

// Fix typo here
userSchema.index({ email: 1 }, { unique: true });

userSchema.set('toObject', { virtuals: true });
userSchema.set('toJSON', { virtuals: true });

exports.User = model('User', userSchema);
