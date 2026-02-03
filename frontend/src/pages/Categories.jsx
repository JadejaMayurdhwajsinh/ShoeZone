import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { categoryAPI } from '../services/api';
import Loading from '../components/Loading';
import './Categories.css';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryAPI.getAll({ isActive: true });
        setCategories(response.data.data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="categories-page">
      <div className="container">
        <h1>Shop by Category</h1>
        <p className="page-subtitle">Find the perfect shoes for every occasion</p>

        {categories.length > 0 ? (
          <div className="grid grid-3">
            {categories.map((category) => (
              <Link 
                key={category._id} 
                to={`/products?category=${category._id}`}
                className="category-card-large"
              >
                <div className="category-image-large">
                  {category.image ? (
                    <img 
                      src={`http://localhost:5000/${category.image}`} 
                      alt={category.name} 
                    />
                  ) : (
                    <div className="placeholder-image">{category.name[0]}</div>
                  )}
                  <div className="category-overlay">
                    <h3>{category.name}</h3>
                    {category.description && (
                      <p>{category.description}</p>
                    )}
                    <span className="shop-now">Shop Now →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No categories available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;
