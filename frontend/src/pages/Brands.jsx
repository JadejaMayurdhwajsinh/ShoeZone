import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { brandAPI } from '../services/api';
import Loading from '../components/Loading';
import './Categories.css';

const Brands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await brandAPI.getAll({ isActive: true });
        setBrands(response.data.data);
      } catch (error) {
        console.error('Error fetching brands:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="brands-page">
      <div className="container">
        <h1>Our Brands</h1>
        <p className="page-subtitle">Discover premium footwear from top brands</p>

        {brands.length > 0 ? (
          <div className="grid grid-4">
            {brands.map((brand) => (
              <Link 
                key={brand._id} 
                to={`/products?brand=${brand._id}`}
                className="brand-card-large"
              >
                <div className="brand-logo">
                  {brand.logo ? (
                    <img 
                      src={`http://localhost:5000/${brand.logo}`} 
                      alt={brand.name} 
                    />
                  ) : (
                    <span>{brand.name[0]}</span>
                  )}
                </div>
                <h3>{brand.name}</h3>
                {brand.description && (
                  <p>{brand.description}</p>
                )}
                <span className="btn btn-outline btn-sm">View Products</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No brands available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Brands;
