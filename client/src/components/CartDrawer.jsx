import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FALLBACK_IMAGE, formatPrice } from '../utils/format';
import './CartDrawer.css';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { items, drawerOpen, setDrawerOpen, summary, updateQuantity, removeFromCart } = useCart();

  if (!drawerOpen) return null;

  const freeShippingRemaining = Math.max(0, 999 - summary.subtotal);

  const goTo = (path) => {
    setDrawerOpen(false);
    navigate(path);
  };

  return (
    <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Shopping cart"
      >
        <div className="drawer-header">
          <div className="drawer-title">
            <ShoppingBag size={20} />
            <h3>Your Cart</h3>
            <span className="badge badge-primary">{summary.itemCount}</span>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart drawer"
          >
            <X size={20} />
          </button>
        </div>

        {items.length > 0 && (
          <div className="shipping-progress">
            {freeShippingRemaining > 0 ? (
              <span>
                Add <strong>{formatPrice(freeShippingRemaining)}</strong> more for free shipping!
              </span>
            ) : (
              <span className="unlocked">You unlocked free express shipping!</span>
            )}
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.min(100, (summary.subtotal / 999) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="drawer-empty">
              <ShoppingBag size={40} strokeWidth={1.5} />
              <h4>Your cart is empty</h4>
              <p>Explore our curated catalog and add your favorites.</p>
              <button type="button" className="btn btn-primary" onClick={() => goTo('/products')}>
                Browse Products
              </button>
            </div>
          ) : (
            <ul className="drawer-list">
              {items.map((item) => {
                const product = item.product;
                if (!product) return null;
                return (
                  <li key={product._id} className="drawer-item">
                    <Link
                      to={`/products/${product._id}`}
                      onClick={() => setDrawerOpen(false)}
                      className="drawer-item-img"
                    >
                      <img
                        src={product.images?.[0] || FALLBACK_IMAGE}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                    </Link>
                    <div className="drawer-item-info">
                      <Link
                        to={`/products/${product._id}`}
                        onClick={() => setDrawerOpen(false)}
                        className="drawer-item-name"
                      >
                        {product.name}
                      </Link>
                      <span className="drawer-item-price price-num">
                        {formatPrice(product.price)}
                      </span>
                      <div className="drawer-item-controls">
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
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product._id, item.quantity + 1)}
                            disabled={item.quantity >= product.stock}
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="drawer-remove"
                          onClick={() => removeFromCart(product._id)}
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="drawer-summary-row">
              <span>Subtotal</span>
              <strong className="price-num">{formatPrice(summary.subtotal)}</strong>
            </div>
            <p className="drawer-note">Shipping and GST calculated at checkout.</p>
            <div className="drawer-buttons">
              <button type="button" className="btn btn-primary btn-block" onClick={() => goTo('/checkout')}>
                Checkout <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-outline btn-block" onClick={() => goTo('/cart')}>
                View Full Cart
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
