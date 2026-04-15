const cron = require('node-cron');
const { CartProduct } = require('../models/cart_product');
const { Product } = require('../models/product');
const mongoose = require("mongoose");

cron.schedule('0 0 * * *', async function () {
    try {
        const categoriesToBeDeleted = await Category.find({
            markedForDeletion: true,
        });
        for (const category of categoriesToBeDeleted) {
            const categoryProductsCount = await Product.countDocuments({
                category: category.id,
            });
            if (categoryProductsCount < 1) await category.deleteOne();
        }
        console.log('CRON job completed at', new Date());
    } catch (error) {
        console.error('CRON  job error:', error);
    }
});

cron.schedule('*/30 * * * *', async function () {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        console.log('Reservation Release Cron job started at', new Date());

        const expiredReservation = await CartProduct.find({
            reserved: true,
            reservationExpiry: { $lte: new Date() },
        }).session(session);

        for (const cartProduct of expiredReservation) {
            const product = await Product.findById(cartProduct.product).session(session);

            if (product) {
                const updatedProduct = await product.findByIdAndUpdate(
                    product._id,
                    { $inc: { countInStock: cartProduct.quantity } },
                    { new: true, runValidators: true, session }
                );

                if (!updatedProduct) {
                    console.error('Error occured: Product update failed.Postential concurrency issue')
                    await session.abortTransaction();
                    return;
                }
            }

            await CartProduct.findByIdAndUpdate(
                cartProduct._id,
                { reserved: false },
                { session }
            );
        }

        await session.commitTransaction();

        console.log('Reservation Release Cron job completed at', new Date());
    } catch (error) {
        console.error(error);
        await session.abortTransaction();
        return res.status(500).json({ type: error.name, message: error.message });
    } finally {
        await session.endSession();
    }
});