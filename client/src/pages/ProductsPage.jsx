import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/LoadingSpinner';
import { CATEGORIES } from '../utils/format';
import './ProductsPage.css';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const featured = searchParams.get('featured') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const [localSearch, setLocalSearch] = useState(search);
  const [categoryList, setCategoryList] = useState(CATEGORIES);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    let active = true;
    api
      .getCategoryList()
      .then((res) => {
        if (active && res.categories?.length) {
          setCategoryList(res.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await api.getProducts({
          search,
          category,
          sort,
          featured,
          minPrice,
          maxPrice,
          limit: 60,
        });
        if (!active) return;
        setProducts(res.products || []);
        setTotal(res.total || 0);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load products.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [search, category, sort, featured, minPrice, maxPrice]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams({});
    setLocalSearch('');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('search', localSearch.trim());
  };

  const hasFilters = Boolean(search || category || featured || minPrice || maxPrice);

  return (
    <div className="container page-section products-page">
      <div className="products-header">
        <div>
          <span className="section-eyebrow">ShopEase Catalog</span>
          <h1 className="section-title">
            {category ||
              (featured === 'true'
                ? 'Featured Picks'
                : sort === 'bestsellers'
                  ? 'Best Sellers'
                  : 'All Products')}
          </h1>
          <p className="section-subtitle">
            {loading ? 'Loading catalog...' : `${total} product${total === 1 ? '' : 's'} found`}
            {search ? ` for “${search}”` : ''}
          </p>
        </div>

        <form className="products-search-form" onSubmit={handleSearchSubmit}>
          <Search size={17} color="#64748b" />
          <input
            type="search"
            placeholder="Filter by keyword..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-dark btn-sm">
            Go
          </button>
        </form>
      </div>

      {/* Category Chips */}
      <div className="category-chips">
        <button
          type="button"
          className={`chip ${!category ? 'active' : ''}`}
          onClick={() => updateFilter('category', '')}
        >
          All
        </button>
        {categoryList.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip ${category === cat ? 'active' : ''}`}
            onClick={() => updateFilter('category', cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="filter-toolbar card">
        <div className="filter-left">
          <span className="filter-label">
            <SlidersHorizontal size={15} /> Filters
          </span>
          <div className="price-inputs">
            <input
              type="number"
              min="0"
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => updateFilter('minPrice', e.target.value)}
              className="form-input price-field"
              aria-label="Minimum price"
            />
            <span>–</span>
            <input
              type="number"
              min="0"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => updateFilter('maxPrice', e.target.value)}
              className="form-input price-field"
              aria-label="Maximum price"
            />
          </div>
          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <X size={14} /> Clear all
            </button>
          )}
        </div>

        <div className="filter-right">
          <label htmlFor="sort-select" className="filter-label">
            Sort by:
          </label>
          <select
            id="sort-select"
            className="form-select sort-select"
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
          >
            <option value="newest">Newest Arrivals</option>
            <option value="bestsellers">Best Sellers</option>
            <option value="popular">Highest Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Biggest Discounts</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <PackageSearch size={28} />
          </div>
          <h3>No matching products</h3>
          <p>Try adjusting your search keywords, category, or price range.</p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid animate-fade-up">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
