const mongoose = require('mongoose');

// Define a sub-schema for product variants
const variantOptionSchema = new mongoose.Schema({
    value: { type: String, required: true },
    value_ar: { type: String }, // NEW: Arabic value for the option
    priceAdjustment: { type: Number, default: 0 },
    stock: { type: Number, default: 0, min: 0 },
    imageUrl: { type: String }
});

const variantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    options: [variantOptionSchema]
});

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    name_ar: { // NEW: Arabic product name
        type: String,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    description_ar: { // NEW: Arabic description
        type: String,
        trim: true,
    },
    shortDescription: {
        type: String,
        trim: true,
        maxlength: 250
    },
    shortDescription_ar: { // NEW: Arabic short description
        type: String,
        trim: true,
        maxlength: 250
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    imageUrl: {
        type: String,
        required: true,
    },
    imageUrls: [String],
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true,
    },
    tags: [String],
    isFeatured: {
        type: Boolean,
        default: false,
    },
    isBestSeller: {
        type: Boolean,
        default: false,
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
    },
    minStockThreshold: {
        type: Number,
        default: 10,
        min: 0
    },
    totalSold: {
        type: Number,
        default: 0,
        min: 0
    },
    specifications: {
        type: String,
    },
    specifications_ar: { // NEW: Arabic specifications
        type: String,
    },
    shippingAndReturns: {
        type: String,
    },
    shippingAndReturns_ar: { // NEW: Arabic shipping and returns info
        type: String,
    },
    variants: [variantSchema], // Array of variant groups
    reviews: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Review'
    }],
    isOnFlashSale: {
        type: Boolean,
        default: false
    },
    flashSalePrice: {
        type: Number,
        min: 0,
        default: null
    },
    flashSaleEndDate: {
        type: Date,
        default: null
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
