import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaCheckCircle, FaBoxOpen, FaTruck, FaHome } from 'react-icons/fa';
import { orderAPI } from '../services/api';
import Loading from '../components/Loading';
import './OrderSuccess.css';

const OrderSuccess = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await orderAPI.track(orderId);
        setOrder(response.data.data);
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  if (loading) return <Loading />;

  return (
    <div className="order-success-page">
      <div className="container">
        <div className="success-card">
          <div className="success-icon">
            <FaCheckCircle />
          </div>
          <h1>Order Placed Successfully!</h1>
          <p className="order-id">Order ID: <strong>{orderId}</strong></p>
          
          {order && (
            <>
              <div className="order-summary">
                <h3>Order Summary</h3>
                <div className="summary-items">
                  {order.items?.map((item, index) => (
                    <div key={index} className="summary-item">
                      <span>{item.name} (Size: {item.size}) × {item.quantity}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="summary-total">
                  <span>Total Amount</span>
                  <span>₹{order.totalAmount}</span>
                </div>
              </div>

              <div className="shipping-info">
                <h3>Shipping To</h3>
                <p><strong>{order.shippingAddress?.name}</strong></p>
                <p>{order.shippingAddress?.address}</p>
                <p>{order.shippingAddress?.city} - {order.shippingAddress?.pincode}</p>
                <p>Phone: {order.shippingAddress?.phone}</p>
              </div>

              <div className="order-status-info">
                <h3>Order Status</h3>
                <div className="status-timeline">
                  <div className={`status-step ${['pending', 'confirmed', 'processing', 'shipped', 'delivered'].includes(order.orderStatus) ? 'active' : ''}`}>
                    <FaBoxOpen />
                    <span>Order Placed</span>
                  </div>
                  <div className={`status-step ${['confirmed', 'processing', 'shipped', 'delivered'].includes(order.orderStatus) ? 'active' : ''}`}>
                    <FaCheckCircle />
                    <span>Confirmed</span>
                  </div>
                  <div className={`status-step ${['shipped', 'delivered'].includes(order.orderStatus) ? 'active' : ''}`}>
                    <FaTruck />
                    <span>Shipped</span>
                  </div>
                  <div className={`status-step ${order.orderStatus === 'delivered' ? 'active' : ''}`}>
                    <FaHome />
                    <span>Delivered</span>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="success-actions">
            <Link to="/products" className="btn btn-primary">
              Continue Shopping
            </Link>
            <Link to={`/track-order?orderId=${orderId}`} className="btn btn-outline">
              Track Order
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
