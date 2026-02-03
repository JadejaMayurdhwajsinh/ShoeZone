import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaTrash } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import './Cart.css';

const Cart = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    state: '',
  });

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    setCartItems(cart);
  };

  const handleRemoveItem = (productId) => {
    const updatedCart = cartItems.filter(item => item._id !== productId);
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    const updatedCart = cartItems.map(item =>
      item._id === productId ? { ...item, quantity: newQuantity } : item
    );
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const handleClearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cart');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.fullName || !formData.email || !formData.phone || 
        !formData.address || !formData.city || !formData.state || !formData.postalCode) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      // Prepare order data - only send essential product fields
      const orderItems = cartItems.map(item => ({
        product: item._id,
        name: item.name,
        price: item.discountPrice || item.price,
        quantity: item.quantity || 1,
        selectedSize: item.selectedSize
      }));

      const orderData = {
        items: orderItems,
        customer: formData,
        subtotal: calculateSubtotal(),
        tax: calculateTax(),
        shippingCost: 0,
        totalAmount: calculateFinalTotal(),
        paymentMethod: 'Cash on Delivery'
      };

      // Send order to backend
      const response = await orderAPI.create(orderData);
      
      if (response.data.success) {
        // Clear cart from localStorage
        handleClearCart();
        setShowCheckout(false);
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          address: '',
          city: '',
          postalCode: '',
          state: '',
        });

        alert(`Order placed successfully! Order ID: ${response.data.data.orderNumber}`);
        navigate('/products');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert(error.response?.data?.message || 'Error placing order. Please try again.');
    } finally {
      setLoading(false);
    }
  };
 
  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.discountPrice || item.price;
      return total + (price * (item.quantity || 1));
    }, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.18;
  };

  const calculateFinalTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  if (!isAuthenticated) {
    return (
      <div className="container">
        <div className="empty-state">
          <p>Please login to view your cart</p>
          <Link to="/login" className="btn btn-primary mt-2">
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0 && !showCheckout) {
    return (
      <div className="cart-page">
        <div className="container">
          <Link to="/products" className="back-link">
            <FaArrowLeft /> Back to Products
          </Link>
          <div className="empty-state">
            <p>Your cart is empty</p>
            <Link to="/products" className="btn btn-primary mt-2">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <Link to="/products" className="back-link">
          <FaArrowLeft /> Back to Products
        </Link>

        <h1>Shopping Cart</h1>

        <div className="cart-content">
          <div className="cart-items-section">
            {cartItems.map(item => (
              <div key={item._id} className="cart-item">
                <div className="item-image">
                  <img
                    src={item.images?.[0] ? `http://localhost:5000/${item.images[0]}` : 'https://via.placeholder.com/150x150?text=No+Image'}
                    alt={item.name}
                  />
                </div>
                <div className="item-details">
                  <h3>{item.name}</h3>
                  <p className="item-brand">{item.brand?.name}</p>
                  <p className="item-price">
                    ₹{item.discountPrice || item.price}
                    {item.discountPrice && <span className="original-price">₹{item.price}</span>}
                  </p>
                </div>
                <div className="item-quantity">
                  <button onClick={() => handleQuantityChange(item._id, (item.quantity || 1) - 1)}>−</button>
                  <input 
                    type="number" 
                    value={item.quantity || 1}
                    onChange={(e) => handleQuantityChange(item._id, parseInt(e.target.value))}
                    min="1"
                  />
                  <button onClick={() => handleQuantityChange(item._id, (item.quantity || 1) + 1)}>+</button>
                </div>
                <div className="item-total">
                  <p>₹{((item.discountPrice || item.price) * (item.quantity || 1)).toFixed(2)}</p>
                </div>
                <button 
                  className="remove-btn"
                  onClick={() => handleRemoveItem(item._id)}
                  title="Remove from cart"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>

          {!showCheckout && (
            <div className="cart-summary">
              <div className="summary-card">
                <h3>Order Summary</h3>
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>₹{calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Tax (18%):</span>
                  <span>₹{calculateTax().toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping:</span>
                  <span>Free</span>
                </div>
                <hr />
                <div className="summary-row total">
                  <span>Total Amount:</span>
                  <span>₹{calculateFinalTotal().toFixed(2)}</span>
                </div>
                <button 
                  className="btn btn-primary btn-block"
                  onClick={() => setShowCheckout(true)}
                >
                  Proceed to Checkout
                </button>
                <button 
                  className="btn btn-secondary btn-block mt-2"
                  onClick={() => window.location.href = '/products'}
                >
                  Continue Shopping
                </button>
                <button 
                  className="btn btn-danger btn-block mt-2"
                  onClick={handleClearCart}
                >
                  Clear Cart
                </button>
              </div>
            </div>
          )}

          {showCheckout && (
            <div className="checkout-section">
              <div className="checkout-card">
                <h3>Delivery Address</h3>
                <form onSubmit={handlePlaceOrder}>
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Enter your phone number"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Address *</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter your complete address"
                      rows="3"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>City *</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="Enter your city"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>State *</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        placeholder="Enter your state"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Postal Code *</label>
                      <input
                        type="text"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        placeholder="Enter postal code"
                        required
                      />
                    </div>
                  </div>

                  <div className="payment-method">
                    <h4>Payment Method</h4>
                    <div className="payment-option selected">
                      <input type="radio" id="cod" name="payment" value="cod" defaultChecked />
                      <label htmlFor="cod">
                        <strong>Cash on Delivery</strong>
                        <p>Pay when you receive your order</p>
                      </label>
                    </div>
                  </div>

                  <div className="order-total">
                    <h4>Order Total: ₹{calculateFinalTotal().toFixed(2)}</h4>
                  </div>

                  <div className="form-actions">
                    <button 
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowCheckout(false)}
                      disabled={loading}
                    >
                      Back
                    </button>
                    <button 
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? 'Placing Order...' : 'Place Order'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default Cart;
