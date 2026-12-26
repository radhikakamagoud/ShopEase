import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  RefreshCcw,
  Plus,
  Minus,
  Check,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import { FALLBACK_IMAGE, formatDate, formatPrice, getDiscountPercent } from '../utils/format';
import './ProductDetailsPage.css';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getProductById(id);
      setProduct(data.product);
      setSelectedImage(0);
      setQuantity(1);
      if (data.product?.category) {
        const rel = await api.getProducts({ category: data.product.category, limit: 5 });
        setRelated((rel.products || []).filter((p) => p._id !== data.product._id).slice(0, 4));
      }
    } catch (err) {
      setError(err.message || 'Product not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading product details..." />;
  if (error || !product) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <h3>Product not found</h3>
          <p>{error || 'The item you are looking for may have been removed.'}</p>
          <Link to="/products" className="btn btn-primary">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [FALLBACK_IMAGE];
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const saved = isInWishlist(product._id);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product._id}` } });
      return;
    }
    await addToCart(product._id, quantity, true);
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product._id}` } });
      return;
    }
    const ok = await addToCart(product._id, quantity, false);
    if (ok) navigate('/checkout');
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product._id}` } });
      return;
    }
    await toggleWishlist(product._id);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('Please write a short review comment.', 'info');
      return;
    }
    setSubmittingReview(true);
    try {
      const data = await api.addReview(product._id, { rating, comment: comment.trim() });
      setProduct(data.product);
      setComment('');
      setRating(5);
      showToast('Thank you! Your review was submitted.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container page-section product-details-page">
      <div className="breadcrumb-row">
        <Link to="/products" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back to Products
        </Link>
        <span className="breadcrumb-sep">/</span>
        <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
          {product.category}
        </Link>
      </div>

      <div className="details-grid card">
        {/* Gallery */}
        <div className="details-gallery">
          <div className="details-main-img">
            <img
              src={images[selectedImage] || FALLBACK_IMAGE}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
            {discount > 0 && <span className="badge badge-primary details-badge">-{discount}%</span>}
          </div>
          {images.length > 1 && (
            <div className="details-thumbs">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`thumb-btn ${idx === selectedImage ? 'active' : ''}`}
                  onClick={() => setSelectedImage(idx)}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="details-info">
          <div className="details-top-meta">
            <span className="badge badge-emerald">{product.category}</span>
            {product.brand && <span className="details-brand">by {product.brand}</span>}
          </div>

          <h1 className="details-title">{product.name}</h1>

          <div className="details-rating-row">
            <div className="stars-inline">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={16}
                  fill={n <= Math.round(product.rating || 0) ? '#f59e0b' : 'none'}
                  color="#f59e0b"
                />
              ))}
            </div>
            <strong>{Number(product.rating || 0).toFixed(1)}</strong>
            <span className="muted">({product.numReviews || 0} reviews)</span>
          </div>

          <div className="details-price-box">
            <span className="details-price price-num">{formatPrice(product.price)}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="details-original-price price-num">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="badge badge-primary">
                  Save {formatPrice(product.originalPrice - product.price)}
                </span>
              </>
            )}
          </div>
          <p className="tax-note">Inclusive of all applicable taxes (GST invoice provided).</p>

          <p className="details-description">{product.description}</p>

          <div className="stock-status">
            {outOfStock ? (
              <span className="badge badge-danger">Out of Stock</span>
            ) : (
              <span className="stock-ok">
                <Check size={15} /> In stock — {product.stock} unit{product.stock === 1 ? '' : 's'} ready to ship
              </span>
            )}
          </div>

          <div className="details-actions">
            <div className="qty-box">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                disabled={outOfStock || quantity >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg flex-1"
              disabled={outOfStock}
              onClick={handleAddToCart}
            >
              <ShoppingBag size={18} /> Add to Cart
            </button>

            <button
              type="button"
              className={`btn btn-outline wishlist-square ${saved ? 'active' : ''}`}
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
            >
              <Heart size={20} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          {!outOfStock && (
            <button type="button" className="btn btn-dark btn-block btn-lg" onClick={handleBuyNow}>
              Buy Now
            </button>
          )}

          <div className="details-perks">
            <div>
              <Truck size={18} />
              <span>Free express delivery above ₹999</span>
            </div>
            <div>
              <RefreshCcw size={18} />
              <span>14-day hassle-free returns</span>
            </div>
            <div>
              <ShieldCheck size={18} />
              <span>100% genuine quality guarantee</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="reviews-section">
        <div className="reviews-grid">
          <div className="card reviews-list-card">
            <h2>Customer Reviews ({product.reviews?.length || 0})</h2>
            {!product.reviews || product.reviews.length === 0 ? (
              <p className="muted" style={{ marginTop: 12 }}>
                No reviews yet. Be the first to share your thoughts!
              </p>
            ) : (
              <ul className="reviews-list">
                {product.reviews.map((rev, idx) => (
                  <li key={rev._id || idx} className="review-item">
                    <div className="review-top">
                      <div>
                        <strong>{rev.name}</strong>
                        <span className="review-date">{formatDate(rev.createdAt)}</span>
                      </div>
                      <div className="stars-inline">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={13}
                            fill={n <= rev.rating ? '#f59e0b' : 'none'}
                            color="#f59e0b"
                          />
                        ))}
                      </div>
                    </div>
                    <p>{rev.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card review-form-card">
            <h3>Write a Review</h3>
            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="review-form">
                <div className="form-group">
                  <label className="form-label" htmlFor="review-rating">
                    Rating
                  </label>
                  <select
                    id="review-rating"
                    className="form-select"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    <option value={5}>5 — Excellent</option>
                    <option value={4}>4 — Very Good</option>
                    <option value={3}>3 — Good</option>
                    <option value={2}>2 — Fair</option>
                    <option value={1}>1 — Poor</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="review-comment">
                    Your Experience
                  </label>
                  <textarea
                    id="review-comment"
                    className="form-textarea"
                    placeholder="What did you like about this product?"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <div className="review-signin-prompt">
                <p className="muted">Sign in to share a review for this product.</p>
                <Link to="/login" state={{ from: `/products/${product._id}` }} className="btn btn-dark btn-sm">
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section style={{ marginTop: 56 }}>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">You Might Also Like</span>
              <h2 className="section-title">Similar in {product.category}</h2>
            </div>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
