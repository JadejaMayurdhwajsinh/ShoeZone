import { useState, useEffect } from 'react';
import { FaEye, FaTrash, FaEdit, FaDownload } from 'react-icons/fa';
import { orderAPI } from '../../services/api';
import '../admin/Admin.css';
// import '../admin/ManageOrders.css';

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingStatus, setEditingStatus] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, [page, filterStatus, searchTerm]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10,
        ...(filterStatus && { status: filterStatus }),
        ...(searchTerm && { search: searchTerm })
      };
      const response = await orderAPI.getAll(params);
      setOrders(response.data.data);
      setTotalPages(response.data.pages);
      setError('');
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await orderAPI.update(orderId, { orderStatus: newStatus });
      fetchOrders();
      setEditingStatus(null);
      alert('Order status updated successfully');
    } catch (err) {
      console.error('Error updating order:', err);
      alert('Failed to update order status');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await orderAPI.delete(orderId);
        fetchOrders();
        alert('Order deleted successfully');
      } catch (err) {
        console.error('Error deleting order:', err);
        alert('Failed to delete order');
      }
    }
  };

  const handleDownloadInvoice = (order) => {
    // Generate a simple text invoice
    let invoiceText = `
INVOICE
================================
Order Number: ${order.orderNumber}
Order Date: ${new Date(order.createdAt).toLocaleDateString()}
Order Status: ${order.orderStatus}
Payment Status: ${order.paymentStatus}

CUSTOMER DETAILS
================================
Name: ${order.customer.fullName}
Email: ${order.customer.email}
Phone: ${order.customer.phone}
Address: ${order.customer.address}
City: ${order.customer.city}
State: ${order.customer.state}
Postal Code: ${order.customer.postalCode}

ORDER ITEMS
================================
`;

    order.items.forEach((item, index) => {
      invoiceText += `${index + 1}. ${item.product?.name || 'Product'}
   Quantity: ${item.quantity}
   Price: ₹${item.price}
   Total: ₹${item.price * item.quantity}

`;
    });

    invoiceText += `
PAYMENT SUMMARY
================================
Subtotal: ₹${order.subtotal.toFixed(2)}
Tax (18%): ₹${order.tax.toFixed(2)}
Shipping: ₹${order.shippingCost.toFixed(2)}
Total: ₹${order.totalAmount.toFixed(2)}

Payment Method: ${order.paymentMethod}
`;

    // Download as txt file
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(invoiceText));
    element.setAttribute('download', `${order.orderNumber}-invoice.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading && page === 1) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="manage-orders">
      <div className="header">
        <h2>Manage Orders</h2>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filters">
        <input
          type="text"
          placeholder="Search by order number, customer name, email..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
          className="search-input"
        />
        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setPage(1);
          }}
          className="filter-select"
        >
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="table-responsive">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order._id}>
                <td className="order-number">{order.orderNumber}</td>
                <td>
                  <div className="customer-info">
                    <p className="customer-name">{order.customer.fullName}</p>
                    <p className="customer-email">{order.customer.email}</p>
                  </div>
                </td>
                <td className="items-count">{order.items.length} items</td>
                <td className="total-amount">₹{order.totalAmount.toFixed(2)}</td>
                <td>
                  <select
                    value={editingStatus === order._id ? editingStatus : order.orderStatus}
                    onChange={(e) => {
                      if (editingStatus === order._id) {
                        handleStatusUpdate(order._id, e.target.value);
                      } else {
                        setEditingStatus(order._id);
                      }
                    }}
                    className={`status-select status-${order.orderStatus.toLowerCase()}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
                <td>
                  <span className={`payment-status ${order.paymentStatus.toLowerCase()}`}>
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="order-date">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
                <td className="actions">
                  <button
                    className="btn-action view"
                    onClick={() => handleViewOrder(order)}
                    title="View Details"
                  >
                    <FaEye />
                  </button>
                  <button
                    className="btn-action download"
                    onClick={() => handleDownloadInvoice(order)}
                    title="Download Invoice"
                  >
                    <FaDownload />
                  </button>
                  <button
                    className="btn-action delete"
                    onClick={() => handleDeleteOrder(order._id)}
                    title="Delete Order"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && !loading && (
        <div className="no-data">No orders found</div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setPage(prev => Math.max(1, prev - 1))}
            disabled={page === 1}
          >
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      )}

      {/* Order Details Modal */}
      {showModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Order Details</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="order-details">
                <div className="detail-section">
                  <h4>Order Information</h4>
                  <p><strong>Order Number:</strong> {selectedOrder.orderNumber}</p>
                  <p><strong>Order Date:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                  <p><strong>Status:</strong> {selectedOrder.orderStatus}</p>
                  <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                  <p><strong>Payment Status:</strong> {selectedOrder.paymentStatus}</p>
                </div>

                <div className="detail-section">
                  <h4>Customer Information</h4>
                  <p><strong>Name:</strong> {selectedOrder.customer.fullName}</p>
                  <p><strong>Email:</strong> {selectedOrder.customer.email}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customer.phone}</p>
                  <p><strong>Address:</strong> {selectedOrder.customer.address}</p>
                  <p><strong>City:</strong> {selectedOrder.customer.city}, {selectedOrder.customer.state} {selectedOrder.customer.postalCode}</p>
                </div>

                <div className="detail-section">
                  <h4>Order Items</h4>
                  <div className="items-list">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="item">
                        <p><strong>{item.product?.name}</strong></p>
                        <p>Quantity: {item.quantity} × ₹{item.price} = ₹{(item.quantity * item.price).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Payment Summary</h4>
                  <p><strong>Subtotal:</strong> ₹{selectedOrder.subtotal.toFixed(2)}</p>
                  <p><strong>Tax (18%):</strong> ₹{selectedOrder.tax.toFixed(2)}</p>
                  <p><strong>Shipping:</strong> ₹{selectedOrder.shippingCost.toFixed(2)}</p>
                  <p className="total"><strong>Total Amount:</strong> ₹{selectedOrder.totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageOrders;
