const Brand = require('../models/Brand');
const Product = require('../models/Product');
const { validationResult } = require('express-validator');

// @desc    Get all brands
// @route   GET /api/brands
// @access  Public
exports.getBrands = async (req, res) => {
    try {
        const { isActive, search } = req.query;
        
        let query = {};
        
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const brands = await Brand.find(query)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: brands.length,
            data: brands
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get single brand
// @route   GET /api/brands/:id
// @access  Public
exports.getBrand = async (req, res) => {
    try {
        const brand = await Brand.findById(req.params.id)
            .populate('createdBy', 'name email');
        
        if (!brand) {
            return res.status(404).json({ message: 'Brand not found' });
        }

        res.json({
            success: true,
            data: brand
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create brand
// @route   POST /api/brands
// @access  Private/ShopOwner
exports.createBrand = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, description } = req.body;

        // Check if brand exists
        const brandExists = await Brand.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (brandExists) {
            return res.status(400).json({ message: 'Brand already exists' });
        }

        const brand = await Brand.create({
            name,
            description,
            logo: req.file ? req.file.path : null,
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: 'Brand created successfully',
            data: brand
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update brand
// @route   PUT /api/brands/:id
// @access  Private/ShopOwner
exports.updateBrand = async (req, res) => {
    try {
        const { name, description, isActive } = req.body;

        let brand = await Brand.findById(req.params.id);
        
        if (!brand) {
            return res.status(404).json({ message: 'Brand not found' });
        }

        // Check if name is being changed and if it already exists
        if (name && name.toLowerCase() !== brand.name.toLowerCase()) {
            const nameExists = await Brand.findOne({ 
                name: { $regex: new RegExp(`^${name}$`, 'i') },
                _id: { $ne: req.params.id }
            });
            if (nameExists) {
                return res.status(400).json({ message: 'Brand name already exists' });
            }
        }

        const updateData = { name, description, isActive };
        if (req.file) {
            updateData.logo = req.file.path;
        }

        brand = await Brand.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Brand updated successfully',
            data: brand
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete brand
// @route   DELETE /api/brands/:id
// @access  Private/ShopOwner
exports.deleteBrand = async (req, res) => {
    try {
        const brand = await Brand.findById(req.params.id);
        
        if (!brand) {
            return res.status(404).json({ message: 'Brand not found' });
        }

        // Check if brand has products
        const productsCount = await Product.countDocuments({ brand: req.params.id });
        if (productsCount > 0) {
            return res.status(400).json({ 
                message: `Cannot delete brand. ${productsCount} product(s) are associated with this brand.` 
            });
        }

        await Brand.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Brand deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
