const express = require('express');
const router = express.Router();
const productsController = require('../controllers/products');
const reviewsController = require('../controllers/reviews');
const adminRouter = require('./admin');

router.get('/', productsController.getProducts);
router.get('/search', productsController.searchProducts);

router.get('/:id', productsController.getProductById);
router.post('/:id/reviews', reviewsController.leaveReview);
router.get('/:id/reviews', reviewsController.getProductReview);

module.exports = router;