import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { productAPI, categoryAPI, brandAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import './Home.css';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes, brandsRes] = await Promise.all([
          productAPI.getFeatured(8),
          categoryAPI.getAll({ isActive: true }),
          brandAPI.getAll({ isActive: true })
        ]);

        setFeaturedProducts(productsRes.data.data);
        setCategories(categoriesRes.data.data.slice(0, 6));
        setBrands(brandsRes.data.data.slice(0, 6));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Step Into Style</h1>
            <p>Discover the perfect pair of shoes for every occasion. From casual comfort to elegant designs.</p>
            <Link to="/products" className="btn btn-primary btn-lg">
              Shop Now <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Shop by Category</h2>
            <Link to="/categories" className="view-all">
              View All <FaArrowRight />
            </Link>
          </div>
          <div className="grid grid-3">
            {categories.map((category) => (
              <Link 
                key={category._id} 
                to={`/products?category=${category._id}`}
                className="category-card"
              >
                <div className="category-image">
                  {category.image ? (
                    <img 
                      src={`http://localhost:5000/${category.image}`} 
                      alt={category.name} 
                    />
                  ) : (
                    <div className="placeholder-image">{category.name[0]}</div>
                  )}
                </div>
                <h3>{category.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Products</h2>
            <Link to="/products" className="view-all">
              View All <FaArrowRight />
            </Link>
          </div>
          {featuredProducts.length > 0 ? (
            <div className="grid grid-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-center">No featured products available.</p>
          )}
        </div>
      </section>

      {/* Brands Section */}
      <section className="section brands-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular Brands</h2>
            <Link to="/brands" className="view-all">
              View All <FaArrowRight />
            </Link>
          </div>
          <div className="brands-grid">
            {brands.map((brand) => (
              <Link 
                key={brand._id} 
                to={`/products?brand=${brand._id}`}
                className="brand-card"
              >
                {brand.logo ? (
                  <img 
                    src={`http://localhost:5000/${brand.logo}`} 
                    alt={brand.name} 
                  />
                ) : (
                  <span>{brand.name}</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
