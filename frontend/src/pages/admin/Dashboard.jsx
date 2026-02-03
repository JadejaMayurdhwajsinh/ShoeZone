import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaUsers, FaBoxes, FaTags, FaCopyright, FaShoppingCart } from 'react-icons/fa';
import { userAPI, productAPI, categoryAPI, brandAPI, orderAPI } from '../../services/api';
import Loading from '../../components/Loading';
import './Admin.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    categories: 0,
    brands: 0,
    orders: 0,
    revenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, productsRes, categoriesRes, brandsRes, orderStatsRes] = await Promise.all([
          userAPI.getAll({ limit: 1 }),
          productAPI.getAll({ limit: 1 }),
          categoryAPI.getAll(),
          brandAPI.getAll(),
          orderAPI.getStats()
        ]);

        setStats({
          users: usersRes.data.pagination?.total || 0,
          products: productsRes.data.pagination?.total || 0,
          categories: categoriesRes.data.count || 0,
          brands: brandsRes.data.count || 0,
          orders: orderStatsRes.data.data.totalOrders || 0,
          revenue: orderStatsRes.data.data.totalRevenue || 0
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <Loading />;

  const statCards = [
    { title: 'Total Users', value: stats.users, icon: FaUsers, color: '#3b82f6', link: '/admin/users' },
    { title: 'Total Products', value: stats.products, icon: FaBoxes, color: '#22c55e', link: '/admin/products' },
    { title: 'Categories', value: stats.categories, icon: FaTags, color: '#f59e0b', link: '/admin/categories' },
    { title: 'Brands', value: stats.brands, icon: FaCopyright, color: '#8b5cf6', link: '/admin/brands' },
    { title: 'Total Orders', value: stats.orders, icon: FaShoppingCart, color: '#ec4899', link: '/admin/orders' },
    { title: 'Total Revenue', value: `₹${stats.revenue.toFixed(0)}`, icon: FaShoppingCart, color: '#06b6d4', link: '/admin/orders' }
  ];

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Dashboard</h1>
          <p>Welcome to ShoeZone Admin Panel</p>
        </div>

        <div className="stats-grid">
          {statCards.map((stat, index) => (
            <Link key={index} to={stat.link} className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: stat.color }}>
                <stat.icon />
              </div>
              <div className="stat-info">
                <h3>{stat.value}</h3>
                <p>{stat.title}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/admin/users" className="action-card">
              <FaUsers />
              <span>Manage Users</span>
            </Link>
            <Link to="/admin/products" className="action-card">
              <FaBoxes />
              <span>Manage Products</span>
            </Link>
            <Link to="/admin/categories" className="action-card">
              <FaTags />
              <span>Manage Categories</span>
            </Link>
            <Link to="/admin/brands" className="action-card">
              <FaCopyright />
              <span>Manage Brands</span>
            </Link>
            <Link to="/admin/orders" className="action-card">
              <FaShoppingCart />
              <span>Manage Orders</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
