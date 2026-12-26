import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { FALLBACK_IMAGE, formatPrice } from '../utils/format';
import './WishlistPage.css';

export default function WishlistPage() {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (loading) return <LoadingSpinner label="Loading your wishlist..." />;

  const handleMoveToCart = async (productId) => {
    const added = await addToCart(productId, 1, false);
    if (added) {
      await removeFromWishlist(productId);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <div className="empty-state-icon">
            <Heart size={28} />
          </div>
          <h3>Your wishlist is empty</h3>
          <p>Tap the heart icon on any product to save it here for later.</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Discover Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section wishlist-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Saved Favorites</span>
          <h1 className="section-title">My Wishlist ({items.length})</h1>
        </div>
        <Link to="/products" className="btn btn-outline btn-sm">
          Continue Shopping
        </Link>
      </div>

      <div className="product-grid animate-fade-up">
        {items.map((product) => (
          <article key={product._id} className="product-card">
            <Link to={`/products/${product._id}`} className="product-card-media">
              <img
                src={product.images?.[0] || FALLBACK_IMAGE}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <button
                type="button"
                className="wishlist-fab active"
                onClick={(e) => {
                  e.preventDefault();
                  removeFromWishlist(product._id);
                }}
                aria-label="Remove from wishlist"
              >
                <Trash2 size={15} />
              </button>
            </Link>

            <div className="product-card-body">
              <span className="product-card-category">{product.category}</span>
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
                className="btn btn-primary btn-sm btn-block"
                disabled={product.stock <= 0}
                onClick={() => handleMoveToCart(product._id)}
              >
                <ShoppingBag size={15} />
                <span>{product.stock <= 0 ? 'Out of Stock' : 'Move to Cart'}</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
