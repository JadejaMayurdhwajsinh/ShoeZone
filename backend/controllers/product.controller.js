const Product = require('../models/Product');
const { validationResult } = require('express-validator');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
    try {
        const { 
            category, 
            brand, 
            gender, 
            minPrice, 
            maxPrice, 
            isActive, 
            isFeatured,
            search,
            sortBy = 'createdAt',
            order = 'desc',
            page = 1, 
            limit = 10 
        } = req.query;
        
        // Build query
        let query = {};
        
        if (category) query.category = category;
        if (brand) query.brand = brand;
        if (gender) query.gender = gender;
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (isFeatured !== undefined) query.isFeatured = isFeatured === 'true';
        
        // Price range
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = parseFloat(minPrice);
            if (maxPrice) query.price.$lte = parseFloat(maxPrice);
        }
        
        // Search
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;
        const sortOrder = order === 'asc' ? 1 : -1;
        
        const products = await Product.find(query)
            .populate('category', 'name')
            .populate('brand', 'name logo')
            .populate('createdBy', 'name')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ [sortBy]: sortOrder });

        const total = await Product.countDocuments(query);

        res.json({
            success: true,
            data: products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('category', 'name description')
            .populate('brand', 'name description logo')
            .populate('createdBy', 'name');
        
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/ShopOwner
exports.createProduct = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { 
            name, 
            description, 
            price, 
            discountPrice, 
            category, 
            brand, 
            sizes, 
            color, 
            material, 
            gender,
            isFeatured 
        } = req.body;

        // Parse sizes if it's a string
        let parsedSizes = sizes;
        if (typeof sizes === 'string') {
            try {
                parsedSizes = JSON.parse(sizes);
            } catch (e) {
                return res.status(400).json({ message: 'Invalid sizes format' });
            }
        }

        // Handle multiple image uploads
        let images = [];
        if (req.files && req.files.length > 0) {
            images = req.files.map(file => file.path);
        }

        const product = await Product.create({
            name,
            description,
            price,
            discountPrice,
            category,
            brand,
            sizes: parsedSizes,
            color,
            material,
            gender,
            isFeatured,
            images,
            createdBy: req.user._id
        });

        const populatedProduct = await Product.findById(product._id)
            .populate('category', 'name')
            .populate('brand', 'name');

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: populatedProduct
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/ShopOwner
exports.updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const { 
            name, 
            description, 
            price, 
            discountPrice, 
            category, 
            brand, 
            sizes, 
            color, 
            material, 
            gender,
            isFeatured,
            isActive 
        } = req.body;

        // Parse sizes if it's a string
        let parsedSizes = sizes;
        if (typeof sizes === 'string') {
            try {
                parsedSizes = JSON.parse(sizes);
            } catch (e) {
                return res.status(400).json({ message: 'Invalid sizes format' });
            }
        }

        const updateData = {
            name,
            description,
            price,
            discountPrice,
            category,
            brand,
            sizes: parsedSizes,
            color,
            material,
            gender,
            isFeatured,
            isActive
        };

        // Handle multiple image uploads
        if (req.files && req.files.length > 0) {
            updateData.images = req.files.map(file => file.path);
        }

        // Remove undefined fields
        Object.keys(updateData).forEach(key => 
            updateData[key] === undefined && delete updateData[key]
        );

        product = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        )
        .populate('category', 'name')
        .populate('brand', 'name');

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/ShopOwner
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        await Product.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update product stock
// @route   PATCH /api/products/:id/stock
// @access  Private/ShopOwner
exports.updateStock = async (req, res) => {
    try {
        const { sizes } = req.body;

        let product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        product = await Product.findByIdAndUpdate(
            req.params.id,
            { sizes },
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Stock updated successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res) => {
    try {
        const { limit = 8 } = req.query;

        const products = await Product.find({ isFeatured: true, isActive: true })
            .populate('category', 'name')
            .populate('brand', 'name logo')
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get products by category
// @route   GET /api/products/category/:categoryId
// @access  Public
exports.getProductsByCategory = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;

        const products = await Product.find({ 
            category: req.params.categoryId, 
            isActive: true 
        })
            .populate('category', 'name')
            .populate('brand', 'name logo')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        const total = await Product.countDocuments({ 
            category: req.params.categoryId, 
            isActive: true 
        });

        res.json({
            success: true,
            data: products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get products by brand
// @route   GET /api/products/brand/:brandId
// @access  Public
exports.getProductsByBrand = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;

        const products = await Product.find({ 
            brand: req.params.brandId, 
            isActive: true 
        })
            .populate('category', 'name')
            .populate('brand', 'name logo')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        const total = await Product.countDocuments({ 
            brand: req.params.brandId, 
            isActive: true 
        });

        res.json({
            success: true,
            data: products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
