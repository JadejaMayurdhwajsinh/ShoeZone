const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide product name'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please provide product description']
    },
    price: {
        type: Number,
        required: [true, 'Please provide product price'],
        min: 0
    },
    discountPrice: {
        type: Number,
        min: 0
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Please provide product category']
    },
    brand: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Brand',
        required: [true, 'Please provide product brand']
    },
    images: [{
        type: String
    }],
    sizes: [{
        size: {
            type: Number,
            required: true
        },
        stock: {
            type: Number,
            required: true,
            default: 0
        }
    }],
    color: {
        type: String,
        trim: true
    },
    material: {
        type: String,
        trim: true
    },
    gender: {
        type: String,
        enum: ['men', 'women', 'kids', 'unisex'],
        default: 'unisex'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Virtual for total stock
productSchema.virtual('totalStock').get(function() {
    return this.sizes.reduce((total, size) => total + size.stock, 0);
});

// Ensure virtuals are included in JSON output
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
