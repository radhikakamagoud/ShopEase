import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Laptop,
  Shirt,
  Home,
  Sparkle,
  Dumbbell,
  Tag,
  Package,
} from 'lucide-react';
import { api } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { FALLBACK_IMAGE } from '../utils/format';
import './CategoriesPage.css';

const ICON_MAP = {
  Laptop,
  Shirt,
  Home,
  Sparkle,
  Dumbbell,
  Tag,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.getCategoryList();
        if (active) setCategories(res.categories || []);
      } catch (err) {
        if (active) setError(err.message || 'Could not load categories.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner label="Loading categories..." />;

  return (
    <div className="container page-section categories-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Curated Departments</span>
          <h1 className="section-title">Explore all categories</h1>
          <p className="section-subtitle">
            Browse our full collection organized by lifestyle, home, tech, and daily essentials.
          </p>
        </div>
        <Link to="/products" className="btn btn-outline">
          View All Products <ArrowRight size={16} />
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

      <div className="categories-showcase-grid">
        {categories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || Tag;
          return (
            <Link
              key={cat._id || cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="cat-showcase-card card"
            >
              <div className="cat-showcase-media">
                <img
                  src={cat.image || FALLBACK_IMAGE}
                  alt={cat.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
                <span
                  className="cat-showcase-icon"
                  style={{ backgroundColor: cat.bg || '#fef1ee', color: cat.accent || '#e85d3f' }}
                >
                  <Icon size={20} />
                </span>
              </div>
              <div className="cat-showcase-body">
                <div className="cat-showcase-head">
                  <h2>{cat.name}</h2>
                  <span className="badge badge-primary">
                    <Package size={12} /> {cat.productCount ?? 0} items
                  </span>
                </div>
                <p>
                  {cat.description || `Explore curated ${cat.name.toLowerCase()} picks from ShopEase.`}
                </p>
                <span className="cat-showcase-link">
                  Shop {cat.name} <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
