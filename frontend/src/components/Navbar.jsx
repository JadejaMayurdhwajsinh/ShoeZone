import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingBag, FaUser, FaSignOutAlt, FaTachometerAlt, FaShoppingCart } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isShopOwner, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <FaShoppingBag />
            <span>ShoeZone</span>
          </Link>

          <ul className="navbar-menu">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/products">Products</Link></li>
            <li><Link to="/categories">Categories</Link></li>
            <li><Link to="/brands">Brands</Link></li>
          </ul>

          <div className="navbar-actions">
            {isAuthenticated && (
              <Link to="/cart" className="btn btn-outline btn-sm cart-btn">
                <FaShoppingCart /> Cart
              </Link>
            )}
            {user ? (
              <>
                {isShopOwner() && (
                  <Link to="/admin/dashboard" className="btn btn-primary btn-sm">
                    <FaTachometerAlt /> Dashboard
                  </Link>
                )}
                <div className="user-menu">
                  <span className="user-name">
                    <FaUser /> {user.name}
                  </span>
                  <button onClick={handleLogout} className="btn btn-outline btn-sm">
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
