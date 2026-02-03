import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FaSearch, FaBoxOpen, FaCheckCircle, FaTruck, FaHome, FaTimesCircle } from 'react-icons/fa';
import { orderAPI } from '../services/api';
import Loading from '../components/Loading';
import './TrackOrder.css';

const TrackOrder = () => {
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (searchParams.get('orderId')) {
      handleSearch();
    }
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!orderId.trim()) {
      setError('Please enter an order ID');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const response = await orderAPI.track(orderId.trim());
      setOrder(response.data.data);
    } catch (error) {
      setError('Order not found. Please check the order ID and try again.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'cancelled':
        return <FaTimesCircle className="status-icon cancelled" />;
      case 'delivered':
        return <FaHome className="status-icon delivered" />;
      case 'shipped':
        return <FaTruck className="status-icon shipped" />;
      case 'confirmed':
      case 'processing':
        return <FaCheckCircle className="status-icon processing" />;
      default:
        return <FaBoxOpen className="status-icon pending" />;
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      pending: 'Order Pending',
      confirmed: 'Order Confirmed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled'
    };
    return statusMap[status] || status;
  };

  return (
    <div className="track-order-page">
      <div className="container">
        <div className="track-header">
          <h1>Track Your Order</h1>
          <p>Enter your order ID to track your order status</p>
        </div>

        <form onSubmit={handleSearch} className="search-form">
          <div className="search-input-wrapper">
            <input
              type="text"
              className="form-control search-input"
              placeholder="Enter Order ID (e.g., ORD2601310001)"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
            />
            <button type="submit" className="btn btn-primary search-btn">
              <FaSearch /> Track
            </button>
          </div>
        </form>

        {loading && <Loading />}

        {error && searched && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        {order && (
          <div className="order-details">
            <div className="order-header">
              <div className="order-id-info">
                <span className="label">Order ID</span>
                <span className="value">{order.orderId}</span>
              </div>
              <div className="order-date">
                <span className="label">Order Date</span>
                <span className="value">
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
              </div>
              <div className="order-status">
                {getStatusIcon(order.orderStatus)}
                <span className={`status-text ${order.orderStatus}`}>
                  {getStatusText(order.orderStatus)}
                </span>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="timeline-section">
              <h3>Order Progress</h3>
              <div className="timeline">
                {order.statusHistory?.map((history, index) => (
                  <div key={index} className="timeline-item">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <span className="timeline-status">{getStatusText(history.status)}</span>
                      <span className="timeline-date">
                        {new Date(history.timestamp).toLocaleString('en-IN')}
                      </span>
                      {history.note && <span className="timeline-note">{history.note}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Items */}
            <div className="items-section">
              <h3>Order Items</h3>
              <div className="order-items">
                {order.items?.map((item, index) => (
                  <div key={index} className="order-item">
                    <img 
                      src={item.image ? `http://localhost:5000/${item.image}` : 'https://via.placeholder.com/80x80'} 
                      alt={item.name} 
                    />
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p>{item.brand} | Size: {item.size}</p>
                      <p>Qty: {item.quantity} × ₹{item.price}</p>
                    </div>
                    <div className="item-total">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping & Payment Info */}
            <div className="info-grid">
              <div className="info-card">
                <h3>Shipping Address</h3>
                <p><strong>{order.shippingAddress?.name}</strong></p>
                <p>{order.shippingAddress?.address}</p>
                <p>{order.shippingAddress?.city} - {order.shippingAddress?.pincode}</p>
                <p>Phone: {order.shippingAddress?.phone}</p>
                <p>Email: {order.shippingAddress?.email}</p>
              </div>
              <div className="info-card">
                <h3>Payment Info</h3>
                <p><strong>Method:</strong> {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</p>
                <p><strong>Status:</strong> <span className={`payment-status ${order.paymentStatus}`}>{order.paymentStatus}</span></p>
                <div className="total-info">
                  <p><strong>Total Amount:</strong></p>
                  <p className="total-amount">₹{order.totalAmount}</p>
                </div>
              </div>
            </div>

            <div className="track-actions">
              <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
