const { Stripe } = require('stripe')(process.env.STRIPE_KEY);
const { User } = require('../models/user'); // Make sure you imported User!

exports.getUsers = async (_, res) => {
    try {
        const users = await User.find().select('name email id isAdmin');
        if (!users) {
            return res.status(404).json({ message: 'Users not found' });
        }
        return res.status(200).json(users); // You forgot to send the users
    } catch (error) {
        console.error(error);
        return res.status(500).json({ type: error.name, message: error.message });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select(
            '-passwordHash -resetPasswordOtp -resetPasswordOtpExpires -cart'
        );
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json(user); // You forgot to send the user
    } catch (error) {
        console.error(error);
        return res.status(500).json({ type: error.name, message: error.message });
    }
};


exports.updateUser = async (req, res) => {
    try {
        const { name, email, phone } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, email, phone },
            { new: true },
        );
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        user.passwordHash = undefined;
        User.cart = undefined;
        return res.json(user);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ type: error.name, message: error.message });
    }
};

exports.getPaymentProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        } else if (!user.paymentCustomerId) {
            return res.status(404).json({
                message:
                    'You do not have a payment profile yet,Complete an order to see your payment profile',
            });
        }
        const session = await Stripe.billingPortal.sessions.create({
            customer: user.paymentCustomerId,
            return_url: 'https://emmabams.biz/ecomly',
        });
        return res.json({ url: session.url });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ type: error.name, message: error.message });
    }
}