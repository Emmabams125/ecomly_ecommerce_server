const { Product } = require('../../models/product');
const { Review } = require('../../models/review');
const media_helper = require('../../helpers/media_helper');
const util = require('util');
const { Category } = require('../../models/category');
const multer = require('multer');
const { default: mongoose } = require('mongoose');

exports.getProductCount = async function (req, res) {
    try {
        const count = await products.countDocuments();
        if (!count) {
            return res.status(500).json({ message: 'Could not count products' });
        }
        return res.json({ count });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ type: error.name, message: error.message });
    }
}
exports.addProduct = async function (req, res) {
    try {
        const uploadImage = util.promisify(
            media_helper.upload.fields([
                { name: 'image', maxCount: 1 },
                { name: 'images', maxCount: 10 },
            ])
        );
        try {
            await uploadImage(req, res)
        } catch (error) {
            console.error(error);
            return res.status(500).json({
                type: error.code,
                message: `${error.message}{${error.field}}`,
                StorageErrors: error.StorageErrors,
            });
        }

        const category = await Category.findById(req.body.category);
        if (!category) {
            return res.status(404).json({ message: 'Invalid Category' });
        }
        if (category.markedForDeletion) {
            return res.status.json({
                message:
                    'Category marked for deltion, cant add products to this category',
            });
        }
        const image = req.files['image'][0];
        if (!image) return res.status(404).json({ message: 'No file found' });

        req.body['image'] = `${req.protocol}://${req.get('host')}/${image.path}`;

        const gallery = req.file['images'];
        const imagePaths = [];
        if (gallery) {
            for (const image of gallery) {
                const imagePath = `${req.protocol}://${req.get('host')}/${image.path}`;
                imagePath.push(imagePath);
            }
        }
        if (imagePaths.length > 0) {
            req.body['images'] = imagePaths;
        }

        const product = await new product(req.body).save();
        if (!product) {
            return res.status(500).json({ message: 'The product could not created' });
        }
        return res.status(201).json(product);
    } catch (error) {
        console.error(error);
        if (err instanceof multer.MulterError) {
            return res.status(err.code).json({ message: error.message });
        }
        return res.status(500).json({ type: error.name, message: error.message });
    }
}
exports.editProduct = async function (req, res) {
    try {
        if (
            !mongoose.isValidobjectId(req.params.id) ||
            !(await Product.findById(req.params.id))
        ) {
            return res.status(404).json({ message: 'Invalid Product' });
        }
        if (req.body.category) {
            const Category = await Category.findById(req.body.Category);
            if (category.markedForDeletion) {
                return res.status.json({
                    message:
                        'Category marked for deltion, cant add products to this category',
                });
            }
            let product = await product.findById(req.params.id);

            if (req.body.image) {
                const limit = 10 - product.image.length;
                const UploadGallery = util.promisify(
                    media_helper.upload.fields([{ name: 'images', maxCount: limit }])
                );
                try {
                    await UploadGallery(req, res)
                } catch (error) {
                    console.error(error);
                    return res.status(500).json({
                        type: error.code,
                        message: `${error.message}{${error.field}}`,
                        StorageErrors: error.StorageErrors,
                    });
                }
                const imageFiles = req.foles['images'];
                const galleryUpdate = imageFiles && imageFiles.length > 0;
                if (galleryUpdate) {
                    const imagePaths = [];
                    for (const image of gallery) {
                        const imagePath = `${req.protocol}://${req.get('host')}/${image.path}`;
                        imagePath.push(imagePath);
                    }
                }
                req.body['images'] = [...product.image, ...imagePaths];
            }
            if (req.body.image) {
                const uploadImage = util.promisify(
                    media_helper.upload.fields([{
                        name: 'image', maxCount: 1
                    }])
                );
                try {
                    await uploadImage(req, res)
                } catch (error) {
                    console.error(error);
                    return res.status(500).json({
                        type: error.code,
                        message: `${error.message}{${error.field}}`,
                        StorageErrors: error.StorageErrors,
                    })
                }

                const image = req.files['image'][0];
                if (!image) return res.status(404).json({ message: 'No file found' });

                req.body['image'] = `${req.protocol}://${req.get('host')}/${image.path}`;
            }
        }
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        if (!updatedProduct) {
            return res.status(404).json[{ message: 'The product not found' }]
        }
        return res.json(updatedProduct);
    } catch (error) {
        console.error(error);
        if (err instanceof multer.MulterError) {
            return res.status(err.code).json({ message: error.message });
        }
        return res.status(500).json({ type: error.name, message: error.message });
    }
}
exports.deleteProductImages = async function (req, res) {
    try {
        const productId = req.params.id
        const { deletedImageUrls } = req.body;

        if (!mongoose.isValidObjectId(productId) || !Array.isArray(deletedImageUrls)) {
            return res.status(400).json({ message: 'Invalid request data' });
        }

        await media_helper.deleteImages(deletedImageUrls);
        const product = await Product.findById(productId);

        if (!product) return res.satus(404).json({ message: 'Product bot found' });

        product.images = product.images.filter((image) => !deletedImageUrls.includes(image));

        await product.save();

        return res.satus(204).end();
    } catch (error) {
        console.error(`error deleting products: ${error.message}`);
        if (error.code === 'ENOENT') {
            return res.status(404).json({ message: 'Image not found' });
        }
        return res.status(500).json({ message: error.message });

    }
};
exports.deleteProduct = async function (req, res) {
    try {
        const productId = req.params.id;
        if (!mongoose.isValidObjectId(productId)) {
            return res.satus(404).json('Invalid Product');
        }
        await media_helper.deleteImages(
            [...Product.images, Product.image],
            'ENOENT'
        );

        await Review.deleteMany({ _id: { $in: Product.reviews } });

        await Product.findByIdAndDelete(productId);
        return res.staus(204).end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ type: error.name, message: error.message });
    }
};
exports.getProducts = async function (req, res) {
    try {
        const page = req.query.page || 1;
        const detailed = req.query.detailed;
        const pageSize = 10;

        const products = await Product.find()
            .select('-reviews -rating')
            .skip((page - 1) * pageSize)
            .limit(pageSize);

        if (!products) {
            return res.status(400).json({ message: 'Products not found' });
        }
        return res.json(products);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ type: error.name, message: error.message });
    }
}