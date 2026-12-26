import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { FALLBACK_IMAGE, formatPrice, getDiscountPercent } from '../utils/format';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const saved = isInWishlist(product._id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product._id}` } });
      return;
    }
    await addToCart(product._id, 1, true);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product._id}` } });
      return;
    }
    await toggleWishlist(product._id);
  };

  return (
    <article className="product-card">
      <Link to={`/products/${product._id}`} className="product-card-media">
        <img
          src={product.images?.[0] || FALLBACK_IMAGE}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        <div className="product-card-badges">
          {discount > 0 && <span className="badge badge-primary">-{discount}%</span>}
          {product.isFeatured && discount === 0 && (
            <span className="badge badge-dark">Featured</span>
          )}
          {outOfStock && <span className="badge badge-danger">Out of Stock</span>}
        </div>
        <button
          type="button"
          className={`wishlist-fab ${saved ? 'active' : ''}`}
          onClick={handleWishlist}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          title={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </Link>

      <div className="product-card-body">
        <div className="product-card-meta">
          <span className="product-card-category">{product.category}</span>
          <span className="product-card-rating">
            <Star size={13} fill="#f59e0b" color="#f59e0b" />
            <span>{Number(product.rating || 4.5).toFixed(1)}</span>
            <span className="rating-count">({product.numReviews || 0})</span>
          </span>
        </div>

        <Link to={`/products/${product._id}`} className="product-card-title">
          {product.name}
        </Link>

        <div className="product-card-price-row">
          <span className="product-price price-num">{formatPrice(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="product-original-price price-num">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          className={`btn btn-sm btn-block product-card-btn ${outOfStock ? 'btn-outline' : 'btn-dark'}`}
          disabled={outOfStock}
          onClick={handleAdd}
        >
          <ShoppingBag size={15} />
          <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
        </button>
      </div>
    </article>
  );
}
