import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch, FaFilter } from 'react-icons/fa';
import { productAPI, categoryAPI, brandAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import './Products.css';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    gender: searchParams.get('gender') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt',
    order: searchParams.get('order') || 'desc',
    page: parseInt(searchParams.get('page')) || 1
  });

  useEffect(() => {
    const fetchFiltersData = async () => {
      try {
        const [categoriesRes, brandsRes] = await Promise.all([
          categoryAPI.getAll({ isActive: true }),
          brandAPI.getAll({ isActive: true })
        ]);
        setCategories(categoriesRes.data.data);
        setBrands(brandsRes.data.data);
      } catch (error) {
        console.error('Error fetching filter data:', error);
      }
    };
    fetchFiltersData();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { ...filters, isActive: true };
        Object.keys(params).forEach(key => {
          if (!params[key]) delete params[key];
        });

        const response = await productAPI.getAll(params);
        setProducts(response.data.data);
        setPagination(response.data.pagination);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();

    // Update URL params
    const params = {};
    Object.keys(filters).forEach(key => {
      if (filters[key] && filters[key] !== 'createdAt' && filters[key] !== 'desc' && filters[key] !== 1) {
        params[key] = filters[key];
      }
    });
    setSearchParams(params);
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      brand: '',
      gender: '',
      minPrice: '',
      maxPrice: '',
      sortBy: 'createdAt',
      order: 'desc',
      page: 1
    });
  };

  return (
    <div className="products-page">
      <div className="container">
        <div className="products-header">
          <h1>All Products</h1>
          <button 
            className="btn btn-outline filter-toggle"
            onClick={() => setShowFilters(!showFilters)}
          >
            <FaFilter /> Filters
          </button>
        </div>

        <div className="products-layout">
          {/* Filters Sidebar */}
          <aside className={`filters-sidebar ${showFilters ? 'show' : ''}`}>
            <div className="filter-section">
              <h4>Search</h4>
              <form onSubmit={handleSearch}>
                <div className="search-input">
                  <input
                    type="text"
                    name="search"
                    placeholder="Search products..."
                    value={filters.search}
                    onChange={handleFilterChange}
                    className="form-control"
                  />
                  <button type="submit" className="search-btn">
                    <FaSearch />
                  </button>
                </div>
              </form>
            </div>

            <div className="filter-section">
              <h4>Category</h4>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="form-control"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-section">
              <h4>Brand</h4>
              <select
                name="brand"
                value={filters.brand}
                onChange={handleFilterChange}
                className="form-control"
              >
                <option value="">All Brands</option>
                {brands.map(brand => (
                  <option key={brand._id} value={brand._id}>{brand.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-section">
              <h4>Gender</h4>
              <select
                name="gender"
                value={filters.gender}
                onChange={handleFilterChange}
                className="form-control"
              >
                <option value="">All</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="kids">Kids</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            <div className="filter-section">
              <h4>Price Range</h4>
              <div className="price-inputs">
                <input
                  type="number"
                  name="minPrice"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={handleFilterChange}
                  className="form-control"
                />
                <span>-</span>
                <input
                  type="number"
                  name="maxPrice"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                  className="form-control"
                />
              </div>
            </div>

            <div className="filter-section">
              <h4>Sort By</h4>
              <select
                name="sortBy"
                value={filters.sortBy}
                onChange={handleFilterChange}
                className="form-control"
              >
                <option value="createdAt">Newest</option>
                <option value="price">Price</option>
                <option value="name">Name</option>
              </select>
              <select
                name="order"
                value={filters.order}
                onChange={handleFilterChange}
                className="form-control mt-1"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>

            <button onClick={clearFilters} className="btn btn-secondary btn-block">
              Clear Filters
            </button>
          </aside>

          {/* Products Grid */}
          <div className="products-content">
            {loading ? (
              <Loading />
            ) : products.length > 0 ? (
              <>
                <p className="results-count">
                  Showing {products.length} of {pagination.total} products
                </p>
                <div className="grid grid-3">
                  {products.map(product => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="pagination">
                    {Array.from({ length: pagination.pages }, (_, i) => (
                      <button
                        key={i + 1}
                        className={`pagination-btn ${filters.page === i + 1 ? 'active' : ''}`}
                        onClick={() => setFilters(prev => ({ ...prev, page: i + 1 }))}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">
                <p>No products found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
