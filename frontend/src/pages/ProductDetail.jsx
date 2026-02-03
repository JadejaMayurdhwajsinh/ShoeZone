import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { productAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await productAPI.getOne(id);
        setProduct(response.data.data);
        if (response.data.data.sizes?.length > 0) {
          setSelectedSize(response.data.data.sizes[0]);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const productExists = cart.find(item => item._id === product._id);
    
    if (productExists) {
      productExists.quantity = (productExists.quantity || 1) + 1;
    } else {
      cart.push({ ...product, quantity: 1, selectedSize });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Product added to cart!');
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      alert('Please login to continue');
      navigate('/login');
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const productExists = cart.find(item => item._id === product._id);
    
    if (productExists) {
      productExists.quantity = (productExists.quantity || 1) + 1;
    } else {
      cart.push({ ...product, quantity: 1, selectedSize });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    navigate('/cart');
  };

  if (loading) return <Loading />;

  if (!product) {
    return (
      <div className="container">
        <div className="empty-state">
          <p>Product not found</p>
          <Link to="/products" className="btn btn-primary mt-2">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = product.images?.[selectedImage] 
    ? `http://localhost:5000/${product.images[selectedImage]}`
    : 'https://via.placeholder.com/500x500?text=No+Image';

  return (
    <div className="product-detail-page">
      <div className="container">
        <Link to="/products" className="back-link">
          <FaArrowLeft /> Back to Products
        </Link>

        <div className="product-detail">
          {/* Product Images */}
          <div className="product-images">
            <div className="main-image">
              <img src={imageUrl} alt={product.name} />
              {product.discountPrice && (
                <span className="discount-badge">
                  {Math.round((1 - product.discountPrice / product.price) * 100)}% OFF
                </span>
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="image-thumbnails">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img src={`http://localhost:5000/${img}`} alt={`${product.name} ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="product-info-detail">
            <div className="product-meta">
              <Link to={`/products?brand=${product.brand?._id}`} className="product-brand-link">
                {product.brand?.name}
              </Link>
              <span className="product-gender">{product.gender}</span>
            </div>

            <h1>{product.name}</h1>

            <div className="product-price-detail">
              {product.discountPrice ? (
                <>
                  <span className="current-price">₹{product.discountPrice}</span>
                  <span className="original-price">₹{product.price}</span>
                  <span className="discount-text">
                    You save ₹{product.price - product.discountPrice}
                  </span>
                </>
              ) : (
                <span className="current-price">₹{product.price}</span>
              )}
            </div>

            <div className="product-category">
              <strong>Category:</strong>{' '}
              <Link to={`/products?category=${product.category?._id}`}>
                {product.category?.name}
              </Link>
            </div>

            {product.color && (
              <div className="product-color">
                <strong>Color:</strong> {product.color}
              </div>
            )}

            {product.material && (
              <div className="product-material">
                <strong>Material:</strong> {product.material}
              </div>
            )}

            {/* Size Selection */}
            {product.sizes?.length > 0 && (
              <div className="product-sizes">
                <strong>Select Size:</strong>
                <div className="size-options">
                  {product.sizes.map((sizeObj, index) => (
                    <button
                      key={index}
                      className={`size-btn ${selectedSize === sizeObj ? 'active' : ''} ${sizeObj.stock === 0 ? 'out-of-stock' : ''}`}
                      onClick={() => sizeObj.stock > 0 && setSelectedSize(sizeObj)}
                      disabled={sizeObj.stock === 0}
                    >
                      {sizeObj.size}
                      {sizeObj.stock === 0 && <span className="oos-label">Out of Stock</span>}
                    </button>
                  ))}
                </div>
                {selectedSize && (
                  <p className="stock-info">
                    {selectedSize.stock > 0 
                      ? `${selectedSize.stock} items in stock`
                      : 'Out of stock'}
                  </p>
                )}
              </div>
            )}

            <div className="product-description">
              <strong>Description:</strong>
              <p>{product.description}</p>
            </div>

            {isAuthenticated && (
              <div className="product-actions">
                <button className="btn btn-add-to-cart" onClick={handleAddToCart}>
                  Add to Cart
                </button>
                <button className="btn btn-buy-now" onClick={handleBuyNow}>
                  Buy Now
                </button>
              </div>
            )}

            {!isAuthenticated && (
              <div className="login-prompt">
                <p>Please <Link to="/login">login</Link> to purchase items</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
