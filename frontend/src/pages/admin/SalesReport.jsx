import { useState, useEffect } from 'react';
import { FaDownload, FaCalendar, FaChartLine, FaShoppingCart, FaRupeeSign, FaCheckCircle } from 'react-icons/fa';
import { reportAPI } from '../../services/api';
import Loading from '../../components/Loading';
import { toast } from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Reports.css';

const SalesReport = () => {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    status: 'all'
  });

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await reportAPI.getSalesReport(filters);
      setReport(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch sales report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleFilter = () => {
    fetchReport();
  };

  const downloadPDF = () => {
    if (!report) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(20);
    doc.setTextColor(99, 102, 241);
    doc.text('Sales Report', pageWidth / 2, 20, { align: 'center' });

    // Date range
    doc.setFontSize(10);
    doc.setTextColor(100);
    const dateRange = filters.startDate && filters.endDate 
      ? `${filters.startDate} to ${filters.endDate}`
      : 'All Time';
    doc.text(`Report Period: ${dateRange}`, pageWidth / 2, 28, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, 34, { align: 'center' });

    // Summary Section
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Summary', 14, 48);

    doc.setFontSize(10);
    const summaryData = [
      ['Total Orders', report.summary.totalOrders.toString()],
      ['Total Revenue', `Rs. ${report.summary.totalRevenue.toLocaleString()}`],
      ['Completed Orders', report.summary.completedOrders.toString()],
      ['Pending Orders', report.summary.pendingOrders.toString()],
      ['Cancelled Orders', report.summary.cancelledOrders.toString()],
      ['Average Order Value', `Rs. ${report.summary.averageOrderValue.toLocaleString()}`]
    ];

    autoTable(doc, {
      startY: 52,
      head: [['Metric', 'Value']],
      body: summaryData,
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241] },
      styles: { fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold' } }
    });

    // Payment Breakdown
    let yPos = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.text('Payment Methods', 14, yPos);

    autoTable(doc, {
      startY: yPos + 5,
      head: [['Method', 'Orders']],
      body: [
        ['Cash on Delivery', report.paymentBreakdown.cod.toString()],
        ['Online Payment', report.paymentBreakdown.online.toString()]
      ],
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241] },
      styles: { fontSize: 10 }
    });

    // Top Products
    if (report.topProducts.length > 0) {
      yPos = doc.lastAutoTable.finalY + 15;
      doc.setFontSize(14);
      doc.text('Top Selling Products', 14, yPos);

      autoTable(doc, {
        startY: yPos + 5,
        head: [['Product', 'Quantity Sold', 'Revenue']],
        body: report.topProducts.map(p => [
          p.name,
          p.quantity.toString(),
          `Rs. ${p.revenue.toLocaleString()}`
        ]),
        theme: 'grid',
        headStyles: { fillColor: [99, 102, 241] },
        styles: { fontSize: 9 }
      });
    }

    // Orders Table
    if (report.orders.length > 0) {
      doc.addPage();
      doc.setFontSize(14);
      doc.text('Order Details', 14, 20);

      autoTable(doc, {
        startY: 25,
        head: [['Order ID', 'Customer', 'Amount', 'Payment', 'Status', 'Date']],
        body: report.orders.map(o => [
          o.orderId,
          o.customer,
          `Rs. ${o.totalAmount}`,
          o.paymentMethod.toUpperCase(),
          o.orderStatus,
          new Date(o.createdAt).toLocaleDateString()
        ]),
        theme: 'grid',
        headStyles: { fillColor: [99, 102, 241] },
        styles: { fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 30 },
          1: { cellWidth: 35 },
          2: { cellWidth: 25 },
          3: { cellWidth: 20 },
          4: { cellWidth: 25 },
          5: { cellWidth: 25 }
        }
      });
    }

    // Save
    doc.save(`Sales_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF downloaded successfully!');
  };

  if (loading) return <Loading />;

  return (
    <div className="admin-page">
      <div className="container">
        <div className="report-header">
          <div>
            <h1>Sales Report</h1>
            <p>View and analyze your sales data</p>
          </div>
          <button className="btn btn-primary" onClick={downloadPDF}>
            <FaDownload /> Download PDF
          </button>
        </div>

        {/* Filters */}
        <div className="report-filters">
          <div className="filter-group">
            <label>Start Date</label>
            <input
              type="date"
              className="form-control"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />
          </div>
          <div className="filter-group">
            <label>End Date</label>
            <input
              type="date"
              className="form-control"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />
          </div>
          <div className="filter-group">
            <label>Order Status</label>
            <select
              className="form-control"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleFilter}>
            Apply Filters
          </button>
        </div>

        {report && (
          <>
            {/* Summary Cards */}
            <div className="report-summary">
              <div className="summary-card">
                <div className="summary-icon blue">
                  <FaShoppingCart />
                </div>
                <div className="summary-content">
                  <h3>{report.summary.totalOrders}</h3>
                  <p>Total Orders</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon green">
                  <FaRupeeSign />
                </div>
                <div className="summary-content">
                  <h3>₹{report.summary.totalRevenue.toLocaleString()}</h3>
                  <p>Total Revenue</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon purple">
                  <FaCheckCircle />
                </div>
                <div className="summary-content">
                  <h3>{report.summary.completedOrders}</h3>
                  <p>Completed Orders</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon orange">
                  <FaChartLine />
                </div>
                <div className="summary-content">
                  <h3>₹{report.summary.averageOrderValue.toLocaleString()}</h3>
                  <p>Avg Order Value</p>
                </div>
              </div>
            </div>

            {/* Daily Sales & Top Products */}
            <div className="report-grid">
              <div className="report-card">
                <h3>Daily Sales</h3>
                <div className="table-responsive">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Orders</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.dailySales.length > 0 ? (
                        report.dailySales.map((day, index) => (
                          <tr key={index}>
                            <td>{new Date(day.date).toLocaleDateString()}</td>
                            <td>{day.orders}</td>
                            <td>₹{day.revenue.toLocaleString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3" className="no-data">No data available</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="report-card">
                <h3>Top Selling Products</h3>
                <div className="table-responsive">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.topProducts.length > 0 ? (
                        report.topProducts.map((product, index) => (
                          <tr key={index}>
                            <td>{product.name}</td>
                            <td>{product.quantity}</td>
                            <td>₹{product.revenue.toLocaleString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3" className="no-data">No data available</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Orders Table */}
            <div className="report-card full-width">
              <h3>Order Details</h3>
              <div className="table-responsive">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Items</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.orders.length > 0 ? (
                      report.orders.map((order, index) => (
                        <tr key={index}>
                          <td><strong>{order.orderId}</strong></td>
                          <td>{order.customer}</td>
                          <td>{order.phone}</td>
                          <td>{order.items}</td>
                          <td>₹{order.totalAmount}</td>
                          <td>{order.paymentMethod.toUpperCase()}</td>
                          <td>
                            <span className={`status-badge ${order.orderStatus}`}>
                              {order.orderStatus}
                            </span>
                          </td>
                          <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="no-data">No orders found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SalesReport;
