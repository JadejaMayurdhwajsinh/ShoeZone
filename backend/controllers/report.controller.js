const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Brand = require('../models/Brand');

// @desc    Get Sales Report
// @route   GET /api/reports/sales
// @access  Private/Admin
exports.getSalesReport = async (req, res) => {
    try {
        const { startDate, endDate, status } = req.query;

        let matchQuery = {};

        // Date filter
        if (startDate || endDate) {
            matchQuery.createdAt = {};
            if (startDate) {
                matchQuery.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                matchQuery.createdAt.$lte = end;
            }
        }

        // Status filter
        if (status && status !== 'all') {
            matchQuery.orderStatus = status;
        }

        // Get orders
        const orders = await Order.find(matchQuery)
            .sort({ createdAt: -1 })
            .populate('user', 'name email');

        // Calculate summary statistics
        const totalOrders = orders.length;
        const totalRevenue = orders
            .filter(o => o.orderStatus !== 'cancelled')
            .reduce((sum, o) => sum + o.totalAmount, 0);
        
        const completedOrders = orders.filter(o => o.orderStatus === 'delivered').length;
        const pendingOrders = orders.filter(o => o.orderStatus === 'pending').length;
        const cancelledOrders = orders.filter(o => o.orderStatus === 'cancelled').length;

        // Daily sales breakdown
        const dailySales = {};
        orders.forEach(order => {
            if (order.orderStatus !== 'cancelled') {
                const date = order.createdAt.toISOString().split('T')[0];
                if (!dailySales[date]) {
                    dailySales[date] = { date, orders: 0, revenue: 0 };
                }
                dailySales[date].orders += 1;
                dailySales[date].revenue += order.totalAmount;
            }
        });

        // Payment method breakdown
        const paymentBreakdown = {
            cod: orders.filter(o => o.paymentMethod === 'cod' && o.orderStatus !== 'cancelled').length,
            online: orders.filter(o => o.paymentMethod === 'online' && o.orderStatus !== 'cancelled').length
        };

        // Top selling products
        const productSales = {};
        orders.forEach(order => {
            if (order.orderStatus !== 'cancelled') {
                order.items.forEach(item => {
                    const key = item.name;
                    if (!productSales[key]) {
                        productSales[key] = { name: item.name, quantity: 0, revenue: 0 };
                    }
                    productSales[key].quantity += item.quantity;
                    productSales[key].revenue += item.price * item.quantity;
                });
            }
        });

        const topProducts = Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10);

        res.json({
            success: true,
            data: {
                summary: {
                    totalOrders,
                    totalRevenue,
                    completedOrders,
                    pendingOrders,
                    cancelledOrders,
                    averageOrderValue: totalOrders > 0 ? Math.round(totalRevenue / (totalOrders - cancelledOrders)) : 0
                },
                dailySales: Object.values(dailySales).sort((a, b) => new Date(a.date) - new Date(b.date)),
                paymentBreakdown,
                topProducts,
                orders: orders.map(o => ({
                    orderId: o.orderId,
                    customer: o.shippingAddress?.name,
                    email: o.shippingAddress?.email,
                    phone: o.shippingAddress?.phone,
                    items: o.items?.length,
                    totalAmount: o.totalAmount,
                    paymentMethod: o.paymentMethod,
                    paymentStatus: o.paymentStatus,
                    orderStatus: o.orderStatus,
                    createdAt: o.createdAt
                }))
            }
        });
    } catch (error) {
        console.error('Sales report error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get Product Report
// @route   GET /api/reports/products
// @access  Private/Admin
exports.getProductReport = async (req, res) => {
    try {
        const { category, brand, stockStatus } = req.query;

        let matchQuery = {};

        if (category) {
            matchQuery.category = category;
        }

        if (brand) {
            matchQuery.brand = brand;
        }

        // Get all products
        const products = await Product.find(matchQuery)
            .populate('category', 'name')
            .populate('brand', 'name')
            .sort({ createdAt: -1 });

        // Calculate stock status for each product
        const productsWithStock = products.map(product => {
            const totalStock = product.sizes.reduce((sum, s) => sum + s.stock, 0);
            let stockStatus = 'in-stock';
            if (totalStock === 0) {
                stockStatus = 'out-of-stock';
            } else if (totalStock <= 10) {
                stockStatus = 'low-stock';
            }

            return {
                _id: product._id,
                name: product.name,
                category: product.category?.name || 'N/A',
                brand: product.brand?.name || 'N/A',
                price: product.price,
                discountPrice: product.discountPrice,
                sizes: product.sizes,
                totalStock,
                stockStatus,
                color: product.color,
                gender: product.gender,
                isFeatured: product.isFeatured,
                createdAt: product.createdAt
            };
        });

        // Filter by stock status if provided
        let filteredProducts = productsWithStock;
        if (stockStatus && stockStatus !== 'all') {
            filteredProducts = productsWithStock.filter(p => p.stockStatus === stockStatus);
        }

        // Summary statistics
        const totalProducts = products.length;
        const inStockProducts = productsWithStock.filter(p => p.stockStatus === 'in-stock').length;
        const lowStockProducts = productsWithStock.filter(p => p.stockStatus === 'low-stock').length;
        const outOfStockProducts = productsWithStock.filter(p => p.stockStatus === 'out-of-stock').length;
        const totalInventoryValue = productsWithStock.reduce((sum, p) => {
            const price = p.discountPrice || p.price;
            return sum + (price * p.totalStock);
        }, 0);

        // Category breakdown
        const categoryBreakdown = {};
        productsWithStock.forEach(p => {
            const cat = p.category;
            if (!categoryBreakdown[cat]) {
                categoryBreakdown[cat] = { name: cat, count: 0, stock: 0 };
            }
            categoryBreakdown[cat].count += 1;
            categoryBreakdown[cat].stock += p.totalStock;
        });

        // Brand breakdown
        const brandBreakdown = {};
        productsWithStock.forEach(p => {
            const br = p.brand;
            if (!brandBreakdown[br]) {
                brandBreakdown[br] = { name: br, count: 0, stock: 0 };
            }
            brandBreakdown[br].count += 1;
            brandBreakdown[br].stock += p.totalStock;
        });

        // Get categories and brands for filters
        const categories = await Category.find().select('name');
        const brands = await Brand.find().select('name');

        res.json({
            success: true,
            data: {
                summary: {
                    totalProducts,
                    inStockProducts,
                    lowStockProducts,
                    outOfStockProducts,
                    totalInventoryValue
                },
                categoryBreakdown: Object.values(categoryBreakdown),
                brandBreakdown: Object.values(brandBreakdown),
                products: filteredProducts,
                filters: {
                    categories: categories.map(c => ({ _id: c._id, name: c.name })),
                    brands: brands.map(b => ({ _id: b._id, name: b.name }))
                }
            }
        });
    } catch (error) {
        console.error('Product report error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
