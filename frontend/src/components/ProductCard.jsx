import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ProductCard.css'; 

const ProductCard = ({ product }) => {
  const { isAuthenticated } = useAuth();

  const handleAddToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const productExists = cart.find(item => item._id === product._id);
    
    if (productExists) {
      productExists.quantity = (productExists.quantity || 1) + 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Product added to cart!');
  };

  const handleBuyNow = () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const productExists = cart.find(item => item._id === product._id);
    
    if (productExists) {
      productExists.quantity = (productExists.quantity || 1) + 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Product added to cart! Proceed to checkout.');
  };

  const imageUrl = product.images?.[0] 
    ? `http://localhost:5000/${product.images[0]}`
    : 'https://via.placeholder.com/300x300?text=No+Image';

  return (
    <div className="product-card">
      <Link to={`/products/${product._id}`}>
        <div className="product-image">
          <img src={imageUrl} alt={product.name} />
          {product.discountPrice && (
            <span className="discount-badge">
              {Math.round((1 - product.discountPrice / product.price) * 100)}% OFF
            </span>
          )}
        </div>
        <div className="product-info">
          <p className="product-brand">{product.brand?.name}</p>
          <h3 className="product-name">{product.name}</h3>
          <div className="product-price">
            {product.discountPrice ? (
              <>
                <span className="current-price">₹{product.discountPrice}</span>
                <span className="original-price">₹{product.price}</span>
              </>
            ) : (
              <span className="current-price">₹{product.price}</span>
            )}
          </div>
        </div>
      </Link>
      {isAuthenticated && (
        <div className="product-actions">
          <button className="add-to-cart-btn" onClick={handleAddToCart}>
            Add to Cart
          </button>
          <button className="buy-now-btn" onClick={handleBuyNow}>
            Buy Now
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductCard;
