import { useState, useEffect } from 'react';
import { FaDownload, FaBoxes, FaExclamationTriangle, FaTimesCircle, FaRupeeSign } from 'react-icons/fa';
import { reportAPI } from '../../services/api';
import Loading from '../../components/Loading';
import { toast } from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Reports.css';

const ProductReport = () => {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    brand: '',
    stockStatus: 'all'
  });

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await reportAPI.getProductReport(filters);
      setReport(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch product report');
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

  const getStockStatusClass = (status) => {
    switch (status) {
      case 'in-stock': return 'stock-in';
      case 'low-stock': return 'stock-low';
      case 'out-of-stock': return 'stock-out';
      default: return '';
    }
  };

  const downloadPDF = () => {
    if (!report) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(20);
    doc.setTextColor(99, 102, 241);
    doc.text('Product Inventory Report', pageWidth / 2, 20, { align: 'center' });

    // Date
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, 28, { align: 'center' });

    // Summary Section
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Inventory Summary', 14, 42);

    const summaryData = [
      ['Total Products', report.summary.totalProducts.toString()],
      ['In Stock Products', report.summary.inStockProducts.toString()],
      ['Low Stock Products', report.summary.lowStockProducts.toString()],
      ['Out of Stock Products', report.summary.outOfStockProducts.toString()],
      ['Total Inventory Value', `Rs. ${report.summary.totalInventoryValue.toLocaleString()}`]
    ];

    autoTable(doc, {
      startY: 46,
      head: [['Metric', 'Value']],
      body: summaryData,
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241] },
      styles: { fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold' } }
    });

    // Category Breakdown
    let yPos = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.text('Category Breakdown', 14, yPos);

    autoTable(doc, {
      startY: yPos + 5,
      head: [['Category', 'Products', 'Total Stock']],
      body: report.categoryBreakdown.map(c => [
        c.name,
        c.count.toString(),
        c.stock.toString()
      ]),
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241] },
      styles: { fontSize: 10 }
    });

    // Brand Breakdown
    yPos = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.text('Brand Breakdown', 14, yPos);

    autoTable(doc, {
      startY: yPos + 5,
      head: [['Brand', 'Products', 'Total Stock']],
      body: report.brandBreakdown.map(b => [
        b.name,
        b.count.toString(),
        b.stock.toString()
      ]),
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241] },
      styles: { fontSize: 10 }
    });

    // Products Table
    doc.addPage();
    doc.setFontSize(14);
    doc.text('Product Details', 14, 20);

    autoTable(doc, {
      startY: 25,
      head: [['Name', 'Category', 'Brand', 'Price', 'Stock', 'Status']],
      body: report.products.map(p => [
        p.name.substring(0, 25) + (p.name.length > 25 ? '...' : ''),
        p.category,
        p.brand,
        `Rs. ${p.discountPrice || p.price}`,
        p.totalStock.toString(),
        p.stockStatus.replace('-', ' ').toUpperCase()
      ]),
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241] },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 30 },
        2: { cellWidth: 30 },
        3: { cellWidth: 25 },
        4: { cellWidth: 20 },
        5: { cellWidth: 25 }
      }
    });

    // Low Stock Alert
    const lowStockProducts = report.products.filter(p => p.stockStatus !== 'in-stock');
    if (lowStockProducts.length > 0) {
      doc.addPage();
      doc.setFontSize(14);
      doc.setTextColor(239, 68, 68);
      doc.text('Stock Alert - Low/Out of Stock Products', 14, 20);
      doc.setTextColor(0);

      autoTable(doc, {
        startY: 25,
        head: [['Name', 'Category', 'Brand', 'Stock', 'Status']],
        body: lowStockProducts.map(p => [
          p.name.substring(0, 30) + (p.name.length > 30 ? '...' : ''),
          p.category,
          p.brand,
          p.totalStock.toString(),
          p.stockStatus.replace('-', ' ').toUpperCase()
        ]),
        theme: 'grid',
        headStyles: { fillColor: [239, 68, 68] },
        styles: { fontSize: 9 }
      });
    }

    // Save
    doc.save(`Product_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF downloaded successfully!');
  };

  if (loading) return <Loading />;

  return (
    <div className="admin-page">
      <div className="container">
        <div className="report-header">
          <div>
            <h1>Product Report</h1>
            <p>View and analyze your product inventory</p>
          </div>
          <button className="btn btn-primary" onClick={downloadPDF}>
            <FaDownload /> Download PDF
          </button>
        </div>

        {/* Filters */}
        <div className="report-filters">
          <div className="filter-group">
            <label>Category</label>
            <select
              className="form-control"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">All Categories</option>
              {report?.filters?.categories?.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Brand</label>
            <select
              className="form-control"
              value={filters.brand}
              onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
            >
              <option value="">All Brands</option>
              {report?.filters?.brands?.map(brand => (
                <option key={brand._id} value={brand._id}>{brand.name}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Stock Status</label>
            <select
              className="form-control"
              value={filters.stockStatus}
              onChange={(e) => setFilters({ ...filters, stockStatus: e.target.value })}
            >
              <option value="all">All Status</option>
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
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
                  <FaBoxes />
                </div>
                <div className="summary-content">
                  <h3>{report.summary.totalProducts}</h3>
                  <p>Total Products</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon green">
                  <FaBoxes />
                </div>
                <div className="summary-content">
                  <h3>{report.summary.inStockProducts}</h3>
                  <p>In Stock</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon orange">
                  <FaExclamationTriangle />
                </div>
                <div className="summary-content">
                  <h3>{report.summary.lowStockProducts}</h3>
                  <p>Low Stock</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon red">
                  <FaTimesCircle />
                </div>
                <div className="summary-content">
                  <h3>{report.summary.outOfStockProducts}</h3>
                  <p>Out of Stock</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-icon purple">
                  <FaRupeeSign />
                </div>
                <div className="summary-content">
                  <h3>₹{report.summary.totalInventoryValue.toLocaleString()}</h3>
                  <p>Inventory Value</p>
                </div>
              </div>
            </div>

            {/* Category & Brand Breakdown */}
            <div className="report-grid">
              <div className="report-card">
                <h3>Category Breakdown</h3>
                <div className="table-responsive">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Products</th>
                        <th>Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.categoryBreakdown.length > 0 ? (
                        report.categoryBreakdown.map((cat, index) => (
                          <tr key={index}>
                            <td>{cat.name}</td>
                            <td>{cat.count}</td>
                            <td>{cat.stock}</td>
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
                <h3>Brand Breakdown</h3>
                <div className="table-responsive">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Brand</th>
                        <th>Products</th>
                        <th>Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.brandBreakdown.length > 0 ? (
                        report.brandBreakdown.map((brand, index) => (
                          <tr key={index}>
                            <td>{brand.name}</td>
                            <td>{brand.count}</td>
                            <td>{brand.stock}</td>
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

            {/* Products Table */}
            <div className="report-card full-width">
              <h3>Product Details</h3>
              <div className="table-responsive">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Category</th>
                      <th>Brand</th>
                      <th>Price</th>
                      <th>Discount</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Gender</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.products.length > 0 ? (
                      report.products.map((product) => (
                        <tr key={product._id}>
                          <td><strong>{product.name}</strong></td>
                          <td>{product.category}</td>
                          <td>{product.brand}</td>
                          <td>₹{product.price}</td>
                          <td>{product.discountPrice ? `₹${product.discountPrice}` : '-'}</td>
                          <td>{product.totalStock}</td>
                          <td>
                            <span className={`stock-badge ${getStockStatusClass(product.stockStatus)}`}>
                              {product.stockStatus.replace('-', ' ')}
                            </span>
                          </td>
                          <td className="capitalize">{product.gender}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="no-data">No products found</td>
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

export default ProductReport;
