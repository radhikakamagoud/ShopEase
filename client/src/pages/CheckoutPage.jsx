import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Banknote,
  CheckCircle2,
  Tag,
  Lock,
  X,
  Package,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { FALLBACK_IMAGE, formatPrice } from '../utils/format';
import './CheckoutPage.css';

const PAYMENT_METHODS = [
  { id: 'COD', label: 'Cash on Delivery (Pay at doorstep)', icon: Banknote },
  { id: 'UPI', label: 'UPI Sandbox (GPay / PhonePe / Paytm)', icon: Smartphone },
  { id: 'Card', label: 'Card Sandbox (Credit / Debit Card)', icon: CreditCard },
];

export default function CheckoutPage() {
  const location = useLocation();
  const { user } = useAuth();
  const { items, summary, fetchCart } = useCart();
  const { showToast } = useToast();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [couponCode, setCouponCode] = useState(location.state?.coupon || '');
  const [appliedCoupon, setAppliedCoupon] = useState(location.state?.coupon || '');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  // Sandbox payment modal & Order confirmation view
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [upiId, setUpiId] = useState('shopper@upi');
  const [cardLast4, setCardLast4] = useState('4242');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (confirmedOrder) {
    return (
      <div className="container page-section checkout-page">
        <div className="card confirmation-card animate-fade-up">
          <span className="confirmation-icon">
            <CheckCircle2 size={44} />
          </span>
          <span className="badge badge-emerald">Order Confirmed</span>
          <h1>Thank you for shopping with ShopEase!</h1>
          <p className="muted">
            Your order <strong>{confirmedOrder.orderNumber}</strong> has been placed successfully.
          </p>

          <div className="confirmation-meta">
            <div>
              <span>Order Number</span>
              <strong>{confirmedOrder.orderNumber}</strong>
            </div>
            <div>
              <span>Payment</span>
              <strong>
                {confirmedOrder.paymentMethod} ({confirmedOrder.paymentStatus})
              </strong>
            </div>
            <div>
              <span>Total Paid</span>
              <strong className="price-num">{formatPrice(confirmedOrder.totalPrice)}</strong>
            </div>
            {confirmedOrder.paymentReference && (
              <div>
                <span>Sandbox Ref</span>
                <strong>{confirmedOrder.paymentReference}</strong>
              </div>
            )}
          </div>

          <div className="confirmation-actions">
            <Link
              to="/orders"
              state={{ newOrderId: confirmedOrder._id }}
              className="btn btn-primary btn-lg"
            >
              <Package size={17} /> Track Order <ArrowRight size={16} />
            </Link>
            <Link to="/products" className="btn btn-outline btn-lg">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <h3>Nothing to check out</h3>
          <p>Add products to your cart before proceeding to checkout.</p>
          <Link to="/products" className="btn btn-primary">
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  const discount =
    appliedCoupon === 'EASE10' && summary.subtotal >= 1500
      ? Math.round(summary.subtotal * 0.1)
      : 0;
  const total = Math.max(0, summary.subtotal - discount + summary.shipping + summary.tax);

  const handleField = (key, value) => {
    setShippingAddress((prev) => ({ ...prev, [key]: value }));
  };

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'EASE10' && summary.subtotal >= 1500) {
      setAppliedCoupon('EASE10');
      showToast('EASE10 applied — 10% saved!', 'success');
    } else if (code === 'EASE10') {
      showToast('Minimum subtotal of ₹1,500 required for EASE10.', 'info');
    } else {
      setAppliedCoupon('');
      showToast('Invalid promo code. Try EASE10.', 'error');
    }
  };

  const submitFinalOrder = async (sandboxConfirmed = false) => {
    setError('');
    setPlacing(true);
    try {
      const data = await api.createOrder({
        shippingAddress,
        paymentMethod,
        couponCode: appliedCoupon,
        sandboxConfirmed,
      });
      setSandboxOpen(false);
      await fetchCart();
      setConfirmedOrder(data.order);
      showToast(`Order ${data.order.orderNumber} placed successfully!`, 'success');
    } catch (err) {
      setError(err.message || 'Could not place your order. Please try again.');
      setSandboxOpen(false);
    } finally {
      setPlacing(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (paymentMethod === 'COD') {
      submitFinalOrder(false);
    } else {
      setSandboxOpen(true);
    }
  };

  return (
    <div className="container page-section checkout-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Secure Checkout</span>
          <h1 className="section-title">Complete your order</h1>
        </div>
        <span className="badge badge-emerald">
          <ShieldCheck size={14} /> SSL Protected
        </span>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

      <form onSubmit={handleSubmit} className="checkout-grid">
        <div className="checkout-form-col">
          <div className="card checkout-card">
            <h2>1. Delivery Address</h2>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="ck-name">Full Name</label>
                <input
                  id="ck-name"
                  className="form-input"
                  value={shippingAddress.fullName}
                  onChange={(e) => handleField('fullName', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ck-phone">Phone Number</label>
                <input
                  id="ck-phone"
                  className="form-input"
                  placeholder="9876543210"
                  value={shippingAddress.phone}
                  onChange={(e) => handleField('phone', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 14 }}>
              <label className="form-label" htmlFor="ck-street">Street Address / Flat / Landmark</label>
              <input
                id="ck-street"
                className="form-input"
                placeholder="42 Indiranagar 100 Feet Rd"
                value={shippingAddress.street}
                onChange={(e) => handleField('street', e.target.value)}
                required
              />
            </div>

            <div className="form-grid-2" style={{ marginTop: 14 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="ck-city">City</label>
                <input
                  id="ck-city"
                  className="form-input"
                  placeholder="Bengaluru"
                  value={shippingAddress.city}
                  onChange={(e) => handleField('city', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ck-state">State</label>
                <input
                  id="ck-state"
                  className="form-input"
                  placeholder="Karnataka"
                  value={shippingAddress.state}
                  onChange={(e) => handleField('state', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 14, maxWidth: 220 }}>
              <label className="form-label" htmlFor="ck-pin">PIN Code</label>
              <input
                id="ck-pin"
                className="form-input"
                placeholder="560038"
                maxLength={6}
                value={shippingAddress.pincode}
                onChange={(e) => handleField('pincode', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="card checkout-card">
            <h2>2. Payment Method</h2>
            <div className="payment-options">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                const active = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    className={`payment-option ${active ? 'active' : ''}`}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <Icon size={20} />
                    <span>{method.label}</span>
                    {active && <CheckCircle2 size={18} className="pay-check" />}
                  </button>
                );
              })}
            </div>
            <p className="payment-note">
              Online methods use a sandbox payment simulation — no real card or UPI charge will occur.
            </p>
          </div>
        </div>

        <aside className="card checkout-summary">
          <h2>Order Summary</h2>
          <ul className="checkout-items">
            {items.map((item) => (
              <li key={item.product?._id} className="checkout-item">
                <img
                  src={item.product?.images?.[0] || FALLBACK_IMAGE}
                  alt={item.product?.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
                <div className="checkout-item-info">
                  <strong>{item.product?.name}</strong>
                  <span>Qty {item.quantity}</span>
                </div>
                <span className="price-num">
                  {formatPrice((item.product?.price || 0) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="coupon-form" style={{ marginTop: 16 }}>
            <div className="coupon-input-wrap">
              <Tag size={15} color="#64748b" />
              <input
                type="text"
                placeholder="Promo code (EASE10)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={applyCoupon}>
              Apply
            </button>
          </div>

          <div className="summary-lines">
            <div className="summary-line">
              <span>Subtotal</span>
              <span className="price-num">{formatPrice(summary.subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-line discount-line">
                <span>Discount (EASE10)</span>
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
              <span>GST (18%)</span>
              <span className="price-num">{formatPrice(summary.tax)}</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-line total-line">
              <span>Amount Payable</span>
              <strong className="price-num">{formatPrice(total)}</strong>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={placing}>
            {placing
              ? 'Placing Order...'
              : paymentMethod === 'COD'
                ? `Place COD Order • ${formatPrice(total)}`
                : `Proceed to Sandbox Pay • ${formatPrice(total)}`}
          </button>
        </aside>
      </form>

      {/* Sandbox Payment Modal */}
      {sandboxOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card sandbox-modal">
            <div className="modal-head">
              <div>
                <span className="badge badge-amber">Sandbox Test Mode</span>
                <h3>Simulated {paymentMethod} Payment</h3>
              </div>
              <button
                type="button"
                className="icon-action"
                onClick={() => setSandboxOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="sandbox-body">
              <div className="sandbox-amount">
                <span>Amount to simulate</span>
                <strong className="price-num">{formatPrice(total)}</strong>
              </div>

              {paymentMethod === 'UPI' ? (
                <div className="form-group">
                  <label className="form-label" htmlFor="sbx-upi">Test UPI ID</label>
                  <input
                    id="sbx-upi"
                    className="form-input"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label" htmlFor="sbx-card">Test Card Last 4 Digits</label>
                  <input
                    id="sbx-card"
                    className="form-input"
                    maxLength={4}
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              )}

              <p className="sandbox-note">
                <Lock size={13} /> No real money is debited. Clicking below approves the sandbox
                transaction and saves the reference ID with your order.
              </p>

              <div className="sandbox-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSandboxOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={placing}
                  onClick={() => submitFinalOrder(true)}
                >
                  {placing ? 'Confirming...' : 'Authorize Sandbox Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
