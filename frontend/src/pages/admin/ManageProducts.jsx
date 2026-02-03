import { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { productAPI, categoryAPI, brandAPI } from '../../services/api';
import Modal from '../../components/Modal';
import Loading from '../../components/Loading';
import './Admin.css';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    category: '',
    brand: '',
    color: '',
    material: '',
    gender: 'unisex',
    sizes: [{ size: '', stock: '' }],
    images: null,
    isFeatured: false
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;

      const response = await productAPI.getAll(params);
      setProducts(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Error fetching products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoriesAndBrands = async () => {
    try {
      const [catRes, brandRes] = await Promise.all([
        categoryAPI.getAll({ isActive: true }),
        brandAPI.getAll({ isActive: true })
      ]);
      setCategories(catRes.data.data);
      setBrands(brandRes.data.data);
    } catch (error) {
      console.error('Error fetching categories/brands:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategoriesAndBrands();
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        discountPrice: product.discountPrice || '',
        category: product.category?._id || '',
        brand: product.brand?._id || '',
        color: product.color || '',
        material: product.material || '',
        gender: product.gender || 'unisex',
        sizes: product.sizes?.length > 0 ? product.sizes : [{ size: '', stock: '' }],
        images: null,
        isFeatured: product.isFeatured || false
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        discountPrice: '',
        category: '',
        brand: '',
        color: '',
        material: '',
        gender: 'unisex',
        sizes: [{ size: '', stock: '' }],
        images: null,
        isFeatured: false
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'file') {
      setFormData({ ...formData, images: files });
    } else if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSizeChange = (index, field, value) => {
    const newSizes = [...formData.sizes];
    newSizes[index] = { ...newSizes[index], [field]: value };
    setFormData({ ...formData, sizes: newSizes });
  };

  const addSize = () => {
    setFormData({ ...formData, sizes: [...formData.sizes, { size: '', stock: '' }] });
  };

  const removeSize = (index) => {
    if (formData.sizes.length > 1) {
      const newSizes = formData.sizes.filter((_, i) => i !== index);
      setFormData({ ...formData, sizes: newSizes });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        sizes: formData.sizes.filter(s => s.size && s.stock).map(s => ({
          size: Number(s.size),
          stock: Number(s.stock)
        }))
      };

      if (editingProduct) {
        await productAPI.update(editingProduct._id, submitData);
        toast.success('Product updated successfully');
      } else {
        await productAPI.create(submitData);
        toast.success('Product created successfully');
      }
      closeModal();
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.delete(id);
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Delete failed');
      }
    }
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Manage Products</h1>
          <p>Add, edit, and manage products</p>
        </div>

        <div className="admin-content">
          <div className="admin-content-header">
            <h2>Products List</h2>
            <button className="btn btn-primary" onClick={() => openModal()}>
              <FaPlus /> Add Product
            </button>
          </div>

          <div className="admin-content-body">
            {/* Search */}
            <div className="admin-filters">
              <form onSubmit={handleSearch} className="flex gap-1">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  <FaSearch />
                </button>
              </form>
            </div>

            {/* Table */}
            {loading ? (
              <Loading />
            ) : (
              <>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Brand</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Featured</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.length > 0 ? (
                        products.map((product) => (
                          <tr key={product._id}>
                            <td>
                              {product.images?.[0] ? (
                                <img
                                  src={`http://localhost:5000/${product.images[0]}`}
                                  alt={product.name}
                                  style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 8 }}
                                />
                              ) : (
                                <div style={{ 
                                  width: 50, 
                                  height: 50, 
                                  background: 'var(--gray)', 
                                  borderRadius: 8,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: 12
                                }}>
                                  No img
                                </div>
                              )}
                            </td>
                            <td>{product.name}</td>
                            <td>{product.category?.name || '-'}</td>
                            <td>{product.brand?.name || '-'}</td>
                            <td>
                              {product.discountPrice ? (
                                <>
                                  <span style={{ textDecoration: 'line-through', color: 'var(--gray-dark)' }}>
                                    ₹{product.price}
                                  </span>
                                  <br />
                                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                                    ₹{product.discountPrice}
                                  </span>
                                </>
                              ) : (
                                `₹${product.price}`
                              )}
                            </td>
                            <td>{product.totalStock || 0}</td>
                            <td>
                              <span className={`badge badge-${product.isFeatured ? 'success' : 'secondary'}`}>
                                {product.isFeatured ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td>
                              <div className="actions-cell">
                                <button
                                  className="btn btn-icon btn-secondary"
                                  onClick={() => openModal(product)}
                                  title="Edit"
                                >
                                  <FaEdit />
                                </button>
                                <button
                                  className="btn btn-icon btn-danger"
                                  onClick={() => handleDelete(product._id)}
                                  title="Delete"
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="8" className="text-center">No products found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="pagination mt-3">
                    {Array.from({ length: pagination.pages }, (_, i) => (
                      <button
                        key={i + 1}
                        className={`pagination-btn ${page === i + 1 ? 'active' : ''}`}
                        onClick={() => setPage(i + 1)}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Product Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={closeModal}
          title={editingProduct ? 'Edit Product' : 'Add New Product'}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                name="description"
                className="form-control"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label>Price *</label>
                <input
                  type="number"
                  name="price"
                  className="form-control"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Discount Price</label>
                <input
                  type="number"
                  name="discountPrice"
                  className="form-control"
                  value={formData.discountPrice}
                  onChange={handleChange}
                  min="0"
                />
              </div>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label>Category *</label>
                <select
                  name="category"
                  className="form-control"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Brand *</label>
                <select
                  name="brand"
                  className="form-control"
                  value={formData.brand}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Brand</option>
                  {brands.map(brand => (
                    <option key={brand._id} value={brand._id}>{brand.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label>Color</label>
                <input
                  type="text"
                  name="color"
                  className="form-control"
                  value={formData.color}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Material</label>
                <input
                  type="text"
                  name="material"
                  className="form-control"
                  value={formData.material}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                className="form-control"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="unisex">Unisex</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="kids">Kids</option>
              </select>
            </div>

            <div className="form-group">
              <label>Sizes & Stock</label>
              {formData.sizes.map((sizeObj, index) => (
                <div key={index} className="flex gap-1 mb-1">
                  <input
                    type="number"
                    placeholder="Size"
                    className="form-control"
                    value={sizeObj.size}
                    onChange={(e) => handleSizeChange(index, 'size', e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    className="form-control"
                    value={sizeObj.stock}
                    onChange={(e) => handleSizeChange(index, 'stock', e.target.value)}
                  />
                  {formData.sizes.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeSize(index)}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="btn btn-outline btn-sm mt-1"
                onClick={addSize}
              >
                + Add Size
              </button>
            </div>

            <div className="form-group">
              <label>Images</label>
              <input
                type="file"
                name="images"
                className="form-control"
                accept="image/*"
                multiple
                onChange={handleChange}
              />
              {editingProduct?.images?.length > 0 && (
                <p className="mt-1" style={{ fontSize: 12, color: 'var(--secondary)' }}>
                  Current images will be replaced if you upload new ones
                </p>
              )}
            </div>

            <div className="form-group">
              <label className="flex gap-1" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                />
                Mark as Featured Product
              </label>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingProduct ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default ManageProducts;
