import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { FALLBACK_IMAGE, formatPrice } from '../utils/format';
import './CartPage.css';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, loading, summary, updateQuantity, removeFromCart, clearCart } = useCart();
  const { showToast } = useToast();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');

  if (loading) return <LoadingSpinner label="Loading your cart..." />;

  const discount = appliedCoupon === 'EASE10' ? Math.round(summary.subtotal * 0.1) : 0;
  const finalTotal = Math.max(0, summary.subtotal - discount + summary.shipping + summary.tax);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === 'EASE10') {
      if (summary.subtotal < 1500) {
        showToast('Add items worth ₹1,500+ to apply EASE10.', 'info');
        return;
      }
      setAppliedCoupon('EASE10');
      showToast('Coupon EASE10 applied! You saved 10%.', 'success');
    } else {
      setAppliedCoupon('');
      showToast('Invalid coupon code. Try EASE10.', 'error');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <div className="empty-state-icon">
            <ShoppingBag size={28} />
          </div>
          <h3>Your shopping cart is empty</h3>
          <p>Looks like you haven&apos;t added anything to your cart yet.</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Explore Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section cart-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Shopping Bag</span>
          <h1 className="section-title">Your Cart ({summary.itemCount})</h1>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={clearCart}>
          <Trash2 size={15} /> Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items-col card">
          {items.map((item) => {
            const product = item.product;
            if (!product) return null;
            return (
              <div key={product._id} className="cart-row">
                <Link to={`/products/${product._id}`} className="cart-row-img">
                  <img
                    src={product.images?.[0] || FALLBACK_IMAGE}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </Link>

                <div className="cart-row-details">
                  <span className="product-card-category">{product.category}</span>
                  <Link to={`/products/${product._id}`} className="cart-row-title">
                    {product.name}
                  </Link>
                  <span className="cart-row-unit price-num">
                    {formatPrice(product.price)} each
                  </span>
                </div>

                <div className="qty-stepper">
                  <button
                    type="button"
                    onClick={() =>
                      item.quantity > 1
                        ? updateQuantity(product._id, item.quantity - 1)
                        : removeFromCart(product._id)
                    }
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(product._id, item.quantity + 1)}
                    disabled={item.quantity >= product.stock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="cart-row-total price-num">
                  {formatPrice(product.price * item.quantity)}
                </div>

                <button
                  type="button"
                  className="drawer-remove"
                  onClick={() => removeFromCart(product._id)}
                  aria-label="Remove item"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            );
          })}
        </div>

        <aside className="cart-summary card">
          <h2>Order Summary</h2>

          <form onSubmit={handleApplyCoupon} className="coupon-form">
            <div className="coupon-input-wrap">
              <Tag size={15} color="#64748b" />
              <input
                type="text"
                placeholder="Promo code (EASE10)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-outline btn-sm">
              Apply
            </button>
          </form>

          <div className="summary-lines">
            <div className="summary-line">
              <span>Subtotal ({summary.itemCount} items)</span>
              <span className="price-num">{formatPrice(summary.subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-line discount-line">
                <span>Coupon (EASE10)</span>
                <span className="price-num">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="summary-line">
              <span>Shipping</span>
              <span className="price-num">
                {summary.shipping === 0 ? 'Free' : formatPrice(summary.shipping)}
              </span>
            </div>
            <div className="summary-line">
              <span>Estimated GST (18%)</span>
              <span className="price-num">{formatPrice(summary.tax)}</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-line total-line">
              <span>Total</span>
              <strong className="price-num">{formatPrice(finalTotal)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={() => navigate('/checkout', { state: { coupon: appliedCoupon } })}
          >
            Proceed to Checkout <ArrowRight size={17} />
          </button>

          <Link to="/products" className="btn btn-ghost btn-block btn-sm" style={{ marginTop: 8 }}>
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
