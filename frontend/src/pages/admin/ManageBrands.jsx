import { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { brandAPI } from '../../services/api';
import Modal from '../../components/Modal';
import Loading from '../../components/Loading';
import './Admin.css';

const ManageBrands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    logo: null
  });

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;

      const response = await brandAPI.getAll(params);
      setBrands(response.data.data);
    } catch (error) {
      toast.error('Error fetching brands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBrands();
  };

  const openModal = (brand = null) => {
    if (brand) {
      setEditingBrand(brand);
      setFormData({
        name: brand.name,
        description: brand.description || '',
        logo: null
      });
    } else {
      setEditingBrand(null);
      setFormData({
        name: '',
        description: '',
        logo: null
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBrand(null);
  };

  const handleChange = (e) => {
    if (e.target.name === 'logo') {
      setFormData({ ...formData, logo: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBrand) {
        await brandAPI.update(editingBrand._id, formData);
        toast.success('Brand updated successfully');
      } else {
        await brandAPI.create(formData);
        toast.success('Brand created successfully');
      }
      closeModal();
      fetchBrands();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this brand?')) {
      try {
        await brandAPI.delete(id);
        toast.success('Brand deleted successfully');
        fetchBrands();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Delete failed');
      }
    }
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Manage Brands</h1>
          <p>Add, edit, and manage product brands</p>
        </div>

        <div className="admin-content">
          <div className="admin-content-header">
            <h2>Brands List</h2>
            <button className="btn btn-primary" onClick={() => openModal()}>
              <FaPlus /> Add Brand
            </button>
          </div>

          <div className="admin-content-body">
            {/* Search */}
            <div className="admin-filters">
              <form onSubmit={handleSearch} className="flex gap-1">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search brands..."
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
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Logo</th>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brands.length > 0 ? (
                      brands.map((brand) => (
                        <tr key={brand._id}>
                          <td>
                            {brand.logo ? (
                              <img
                                src={`http://localhost:5000/${brand.logo}`}
                                alt={brand.name}
                                style={{ width: 50, height: 50, objectFit: 'contain', borderRadius: 8 }}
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
                                fontWeight: 'bold'
                              }}>
                                {brand.name[0]}
                              </div>
                            )}
                          </td>
                          <td>{brand.name}</td>
                          <td>{brand.description || '-'}</td>
                          <td>
                            <span className={`badge badge-${brand.isActive ? 'success' : 'danger'}`}>
                              {brand.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            <div className="actions-cell">
                              <button
                                className="btn btn-icon btn-secondary"
                                onClick={() => openModal(brand)}
                                title="Edit"
                              >
                                <FaEdit />
                              </button>
                              <button
                                className="btn btn-icon btn-danger"
                                onClick={() => handleDelete(brand._id)}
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
                        <td colSpan="5" className="text-center">No brands found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Brand Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={closeModal}
          title={editingBrand ? 'Edit Brand' : 'Add New Brand'}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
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
              <label>Description</label>
              <textarea
                name="description"
                className="form-control"
                rows="3"
                value={formData.description}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Logo</label>
              <input
                type="file"
                name="logo"
                className="form-control"
                accept="image/*"
                onChange={handleChange}
              />
              {editingBrand?.logo && (
                <p className="mt-1" style={{ fontSize: 12, color: 'var(--secondary)' }}>
                  Current logo will be replaced if you upload a new one
                </p>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingBrand ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default ManageBrands;
