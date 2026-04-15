const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categories');
const { route } = require('./admin');

router.get('/', categoriesController.getCategories);
router.get('/:id', categoriesController.getCategoriesById);

module.exports = router;