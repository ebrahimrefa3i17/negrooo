const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Category = require('../models/Category');

// Helper function to build product query based on filters
async function buildProductQuery(filters) {
    const { search, category, minPrice, maxPrice, sort, page, limit, bestsellers, imageSearchIds, variants } = filters;
    const query = {};
    const sortOptions = {};

    // NEW: Search both English and Arabic fields
    if (search) {
        query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { name_ar: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { description_ar: { $regex: search, $options: 'i' } },
            { specifications: { $regex: search, $options: 'i' } },
            { specifications_ar: { $regex: search, $options: 'i' } }
        ];
    }

    if (category && category !== 'All') {
        const cat = await Category.findOne({
            $or: [
                { name: category },
                { name_ar: category }
            ]
        });
        if (cat) {
            const descendantIds = await getDescendantCategoryIds(cat._id);
            query.category = { $in: descendantIds };
        } else {
            query.category = null;
        }
    }

    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = parseFloat(minPrice);
        if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    if (variants && Array.isArray(variants) && variants.length > 0) {
        query.$and = query.$and || [];
        variants.forEach(v => {
            query.$and.push({
                'variants.name': v.name,
                'variants.options.value': v.value
            });
        });
    }

    switch (sort) {
        case 'priceAsc':
            sortOptions.price = 1;
            break;
        case 'priceDesc':
            sortOptions.price = -1;
            break;
        case 'nameAsc':
            sortOptions.name = 1;
            break;
        case 'nameDesc':
            sortOptions.name = -1;
            break;
        case 'createdAtDesc':
            sortOptions.createdAt = -1;
            break;
        case 'totalSoldDesc':
            sortOptions.totalSold = -1;
            break;
        default:
            sortOptions.createdAt = -1;
    }

    if (bestsellers === true) {
        sortOptions.totalSold = -1;
    }

    if (imageSearchIds) {
        const idsArray = imageSearchIds.split(',');
        query._id = { $in: idsArray };
    }

    return { query, sortOptions };
}

// Helper function to recursively get all descendant category IDs (copied for self-containment)
async function getDescendantCategoryIds(categoryId) {
    let descendantIds = [categoryId];
    let directChildren = await Category.find({ parentCategory: categoryId }).select('_id');

    for (const child of directChildren) {
        const grandChildren = await getDescendantCategoryIds(child._id);
        descendantIds = descendantIds.concat(grandChildren);
    }
    return descendantIds;
}


// Render Products List Page (HTML Page Route)
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 9;
        const skip = (page - 1) * limit;
        const lang = req.baseUrl.includes('/ar') ? 'ar' : 'en'; // NEW: Determine language from URL

        const initialFilters = {
            search: req.query.search || '',
            category: req.query.category || 'All',
            minPrice: req.query.minPrice || '',
            maxPrice: req.query.maxPrice || '',
            sort: req.query.sort || '',
            page: page,
            imageSearchIds: req.query.imageSearchIds || '',
            variants: req.query.variants ? JSON.parse(req.query.variants) : undefined
        };

        const { query, sortOptions } = await buildProductQuery(initialFilters);

        const products = await Product.find(query)
            .sort(sortOptions)
            .skip(skip)
            .limit(limit);

        const totalProducts = await Product.countDocuments(query);
        const allCategories = await Category.find({}).sort({ name: 1 });


        res.render('products', {
            title: 'Our Products',
            products: products,
            allCategories: allCategories,
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit),
            totalItems: totalProducts,
            initialFilters: initialFilters,
            lang: lang // NEW: Pass language to the EJS template
        });

    } catch (err) {
        console.error('Error rendering products page:', err);
        res.status(500).send('Failed to load products page.');
    }
});

// Render Public Product Details Page (when a product is clicked)
router.get('/:id', async (req, res) => {
    try {
        const productId = req.params.id;
        const lang = req.baseUrl.includes('/ar') ? 'ar' : 'en'; // NEW: Determine language from URL
        console.log('DEBUG: Requesting product ID:', productId);
        const product = await Product.findById(productId);

        if (!product) {
            console.log('DEBUG: Product not found for ID:', productId);
            return res.render('product-detail', {
                title: 'Product Not Found',
                product: null,
                lang: lang // NEW: Pass language
            });
        }
        console.log('DEBUG: Product found:', product.name, 'ID:', product._id);
        res.render('product-detail', {
            title: product.name,
            product: product,
            lang: lang // NEW: Pass language
        });
    } catch (err) {
        console.error('DEBUG ERROR in /products/details/:id route:', err);
        if (err.name === 'CastError') {
            return res.status(400).send('Invalid product ID format.');
        }
        res.status(500).send('Failed to load product details page.');
    }
});


module.exports = router;
