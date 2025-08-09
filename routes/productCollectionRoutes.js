const express = require('express');
const router = express.Router();
const ProductCollection = require('../models/ProductCollection');
const Product = require('../models/Product'); // Needed to validate product IDs and populate
const Category = require('../models/Category'); // Needed for suggestedOnCategories if populated
const { auth } = require('../middleware/authMiddleware'); // For admin protection
const mongoose = require('mongoose');

// Middleware to get the multer upload instances from app settings
router.use((req, res, next) => {
    // Access the multer upload instance set in server.js
    req.upload = req.app.get('multer_upload');
    next();
});

// Helper to check if array of product IDs are valid and exist
async function validateProductIds(productIds) {
    if (!Array.isArray(productIds) || productIds.length === 0) {
        return { valid: true, message: 'No products provided or array is empty.' };
    }
    const existingProducts = await Product.find({ _id: { $in: productIds } }).select('_id');
    if (existingProducts.length !== productIds.length) {
        const foundIds = existingProducts.map(p => p._id.toString());
        const invalidIds = productIds.filter(id => !foundIds.includes(id));
        return { valid: false, message: `Invalid or non-existent product IDs: ${invalidIds.join(', ')}`};
    }
    return { valid: true };
}

// 1. POST Create a new Product Collection (Admin Only)
router.post('/', auth, async (req, res) => {
    // ✅ FIX: Use fields upload to handle both image and data properly
    req.upload.fields([{ name: 'imageUrl', maxCount: 1 }])(req, res, async (err) => {
        if (err) {
            console.error('Multer error during collection creation:', err);
            return res.status(400).json({ message: err.message || 'File upload error.' });
        }

        if (!req.user.isAdmin) {
            return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
        }

        const products = req.body.products ? (Array.isArray(req.body.products) ? req.body.products : [req.body.products]) : [];
        const suggestedOnProducts = req.body.suggestedOnProducts ? (Array.isArray(req.body.suggestedOnProducts) ? req.body.suggestedOnProducts : [req.body.suggestedOnProducts]) : [];
        const suggestedOnCategories = req.body.suggestedOnCategories ? (Array.isArray(req.body.suggestedOnCategories) ? req.body.suggestedOnCategories : [req.body.suggestedOnCategories]) : [];
        const tags = req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : [];

        const { name, name_ar, description, description_ar } = req.body;

        const collectionImageUrl = req.files && req.files.imageUrl && req.files.imageUrl.length > 0 ? `/uploads/collections/${req.files.imageUrl[0].filename}` : '/images/placeholder-collection.jpg';

        if (!name || !name_ar || products.length === 0) {
            return res.status(400).json({ message: 'Collection name (English and Arabic) and at least one product are required.' });
        }

        const productValidation = await validateProductIds(products);
        if (!productValidation.valid) {
            return res.status(400).json({ message: `Invalid products in collection: ${productValidation.message}` });
        }

        const suggestedProductsValidation = await validateProductIds(suggestedOnProducts);
        if (!suggestedProductsValidation.valid) {
            return res.status(400).json({ message: `Invalid product IDs for suggestions: ${suggestedProductsValidation.message}` });
        }

        try {
            const newCollection = new ProductCollection({
                name,
                name_ar,
                description,
                description_ar,
                imageUrl: collectionImageUrl,
                products,
                suggestedOnProducts,
                suggestedOnCategories,
                tags
            });

            const savedCollection = await newCollection.save();
            res.status(201).json({ message: 'تم إنشاء مجموعة المنتجات بنجاح!', collection: savedCollection });

        } catch (err) {
            console.error('خطأ أثناء إنشاء مجموعة المنتجات:', err);
            if (err.code === 11000) {
                return res.status(409).json({ message: 'توجد مجموعة بهذا الاسم أو الاسم العربي بالفعل.' });
            }
            res.status(500).json({ message: 'فشل إنشاء مجموعة المنتجات بسبب خطأ في الخادم.' });
        }
    });
});

// 2. GET All Product Collections (Public access, can be filtered by admin status)
router.get('/', async (req, res) => {
    console.log('[ProductCollectionRoutes] GET /: Request received.');
    try {
        const { search, sort, page = 1, limit = 12, lang = 'en' } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);
        let query = {};

        if (search) {
            query.$or = [
                 { name: { $regex: search, $options: 'i' } },
                 { name_ar: { $regex: search, $options: 'i' } }
            ];
        }

        let sortOptions = {};
        if (sort === 'name-asc') {
            sortOptions.name = 1;
        } else if (sort === 'name-desc') {
            sortOptions.name = -1;
        } else if (sort === 'createdAt-desc') {
            sortOptions.createdAt = -1;
        } else {
            sortOptions.createdAt = -1;
        }

        const totalCollections = await ProductCollection.countDocuments(query);
        const collections = await ProductCollection.find(query)
                                                .sort(sortOptions)
                                                .skip(skip)
                                                .limit(parseInt(limit));

        const totalPages = Math.ceil(totalCollections / parseInt(limit));

        console.log('[ProductCollectionRoutes] GET /: Collections fetched from DB.', collections.length);

        const collectionsForResponse = collections.map(collection => {
            const collectionObject = collection.toObject();

            // ✅ MODIFIED: Use Arabic name and description if available and language is 'ar'
            collectionObject.name = (lang === 'ar' && collectionObject.name_ar) ? collectionObject.name_ar : collectionObject.name;
            collectionObject.description = (lang === 'ar' && collectionObject.description_ar) ? collectionObject.description_ar : collectionObject.description;

            // ✅ FIX: Use the main imageUrl for both English and Arabic pages
            collectionObject.imageUrl = collectionObject.imageUrl;

            if (collectionObject.products && collectionObject.products.length > 0) {
                 collectionObject.products = collectionObject.products.map(product => {
                    const productObj = product.toObject ? product.toObject() : product;
                    if (productObj.isOnFlashSale && productObj.flashSalePrice !== null && productObj.flashSaleEndDate && new Date(productObj.flashSaleEndDate) > new Date()) {
                        return {
                            ...productObj,
                            originalPrice: productObj.price,
                            price: productObj.flashSalePrice
                        };
                    }
                    return productObj;
                });
            }
            return collectionObject;
        });

        console.log('[ProductCollectionRoutes] GET /: Sending response with pagination.');
        res.status(200).json({
            collections: collectionsForResponse,
            totalPages: totalPages,
            currentPage: parseInt(page)
        });
    } catch (err) {
        console.error('خطأ أثناء جلب مجموعات المنتجات:', err);
        res.status(500).json({ message: 'فشل استرداد مجموعات المنتجات بسبب خطأ في الخادم.' });
    }
});

// 3. GET Single Product Collection by ID (Public Access)
router.get('/:id', async (req, res) => {
    try {
        const lang = req.query.lang || 'en';
        const collection = await ProductCollection.findById(req.params.id)
                                                  .populate('products')
                                                  .populate('suggestedOnCategories')
                                                  .populate('suggestedOnProducts');

        if (!collection) {
            return res.status(404).json({ message: 'لم يتم العثور على مجموعة المنتجات.' });
        }

        const collectionObject = collection.toObject();

        // ✅ MODIFIED: Use Arabic name and description if available and language is 'ar'
        collectionObject.name = (lang === 'ar' && collectionObject.name_ar) ? collectionObject.name_ar : collectionObject.name;
        collectionObject.description = (lang === 'ar' && collectionObject.description_ar) ? collectionObject.description_ar : collectionObject.description;
        // ✅ FIX: Ensure imageUrl is always included in the response
        collectionObject.imageUrl = collectionObject.imageUrl;

        if (collectionObject.products) {
            collectionObject.products = collectionObject.products.map(product => {
                const productObj = product.toObject ? product.toObject() : product;
                if (productObj.isOnFlashSale && productObj.flashSalePrice !== null && productObj.flashSaleEndDate && new Date(productObj.flashSaleEndDate) > new Date()) {
                    return {
                        ...productObj,
                        originalPrice: productObj.price,
                        price: productObj.flashSalePrice
                    };
                }
                return productObj;
            });
        }
        res.status(200).json(collectionObject);

    } catch (err) {
        console.error('خطأ أثناء جلب مجموعة منتجات واحدة:', err);
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'تنسيق معرف المجموعة غير صالح.' });
        }
        res.status(500).json({ message: 'فشل استرداد مجموعة المنتجات بسبب خطأ في الخادم.' });
    }
});

// 4. PUT Update a Product Collection (Admin Only)
router.put('/:id', auth, async (req, res) => {
    req.upload.fields([{ name: 'imageUrl', maxCount: 1 }])(req, res, async (err) => {
        if (err) {
            console.error('Multer error during collection update:', err);
            return res.status(400).json({ message: err.message || 'File upload error.' });
        }

        if (!req.user.isAdmin) {
            return res.status(403).json({ message: 'تم رفض الوصول. مطلوب امتيازات المسؤول.' });
        }

        const products = req.body.products ? (Array.isArray(req.body.products) ? req.body.products : [req.body.products]) : [];
        const suggestedOnProducts = req.body.suggestedOnProducts ? (Array.isArray(req.body.suggestedOnProducts) ? req.body.suggestedOnProducts : [req.body.suggestedOnProducts]) : [];
        const suggestedOnCategories = req.body.suggestedOnCategories ? (Array.isArray(req.body.suggestedOnCategories) ? req.body.suggestedOnCategories : [req.body.suggestedOnCategories]) : [];
        const tags = req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : [];
        const { name, name_ar, description, description_ar } = req.body;

        const existingCollection = await ProductCollection.findById(req.params.id);
        if (!existingCollection) {
            return res.status(404).json({ message: 'لم يتم العثور على مجموعة المنتجات.' });
        }

        let updateFields = {
            name,
            name_ar,
            description,
            description_ar,
            products,
            suggestedOnProducts,
            suggestedOnCategories,
            tags,
            updatedAt: Date.now()
        };

        if (req.files && req.files.imageUrl && req.files.imageUrl.length > 0) {
            updateFields.imageUrl = `/uploads/collections/${req.files.imageUrl[0].filename}`;
        } else {
            updateFields.imageUrl = existingCollection.imageUrl;
        }

        if (!name || !name_ar || products.length === 0) {
            return res.status(400).json({ message: 'مطلوب اسم المجموعة باللغتين الإنجليزية والعربية، ومنتج واحد على الأقل.' });
        }

        const productValidation = await validateProductIds(products);
        if (!productValidation.valid) {
            return res.status(400).json({ message: `منتجات غير صالحة في المجموعة: ${productValidation.message}` });
        }

        const suggestedProductsValidation = await validateProductIds(suggestedOnProducts);
        if (!suggestedProductsValidation.valid) {
            return res.status(400).json({ message: `معرفات المنتجات غير صالحة للاقتراحات: ${suggestedProductsValidation.message}` });
        }

        try {
            const updatedCollection = await ProductCollection.findByIdAndUpdate(
                req.params.id,
                updateFields,
                { new: true, runValidators: true }
            );

            if (!updatedCollection) {
                return res.status(404).json({ message: 'لم يتم العثور على مجموعة المنتجات.' });
            }

            res.status(200).json({ message: 'تم تحديث مجموعة المنتجات بنجاح!', collection: updatedCollection });

        } catch (err) {
            console.error('خطأ أثناء تحديث مجموعة المنتجات:', err);
            if (err.name === 'CastError') {
                return res.status(400).json({ message: 'تنسيق معرف المجموعة غير صالح.' });
            }
            if (err.code === 11000) {
                return res.status(409).json({ message: 'توجد مجموعة بهذا الاسم أو الاسم العربي بالفعل.' });
            }
            res.status(500).json({ message: 'فشل تحديث مجموعة المنتجات بسبب خطأ في الخادم.' });
        }
    });
});

// 5. DELETE a Product Collection (Admin Only)
router.delete('/:id', auth, async (req, res) => {
    if (!req.user.isAdmin) {
        return res.status(403).json({ message: 'تم رفض الوصول. مطلوب امتيازات المسؤول.' });
    }

    try {
        const deletedCollection = await ProductCollection.findByIdAndDelete(req.params.id);

        if (!deletedCollection) {
            return res.status(404).json({ message: 'لم يتم العثور على مجموعة المنتجات.' });
        }

        res.status(200).json({ message: 'تم حذف مجموعة المنتجات بنجاح!' });

    } catch (err) {
        console.error('خطأ أثناء حذف مجموعة المنتجات:', err);
        if (err.name === 'CastError') {
            return res.status(400).json({ message: 'تنسيق معرف المجموعة غير صالح.' });
        }
        res.status(500).json({ message: 'فشل حذف مجموعة المنتجات بسبب خطأ في الخادم.' });
    }
});

module.exports = router;
