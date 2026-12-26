import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Package, MapPin, CreditCard, XCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { FALLBACK_IMAGE, formatDate, formatPrice, getStatusBadgeClass } from '../utils/format';
import './OrdersPage.css';

const STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export default function OrdersPage() {
  const location = useLocation();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const highlightId = location.state?.newOrderId;

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getMyOrders();
      setOrders(data.orders || []);
    } catch (err) {
      showToast(err.message || 'Could not load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancel = async (orderId) => {
    setCancellingId(orderId);
    try {
      await api.cancelOrder(orderId);
      showToast('Order cancelled', 'info');
      await fetchOrders();
    } catch (err) {
      showToast(err.message || 'Could not cancel order', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your order history..." />;

  if (orders.length === 0) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <div className="empty-state-icon">
            <Package size={28} />
          </div>
          <h3>No orders yet</h3>
          <p>Once you place an order, you can track every step of delivery right here.</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section orders-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Track &amp; Manage</span>
          <h1 className="section-title">Order History ({orders.length})</h1>
        </div>
        <Link to="/products" className="btn btn-outline btn-sm">
          Shop More
        </Link>
      </div>

      {highlightId && (
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          <CheckCircle2 size={18} />
          Your order has been confirmed! We&apos;ll start preparing it right away.
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => {
          const stepIndex = STEPS.indexOf(order.status);
          const isCancelled = order.status === 'Cancelled';
          const canCancel = ['Pending', 'Processing'].includes(order.status);

          return (
            <article
              key={order._id}
              className={`card order-card ${order._id === highlightId ? 'highlighted' : ''}`}
            >
              <div className="order-card-head">
                <div className="order-meta-group">
                  <div>
                    <span className="meta-label">Order ID</span>
                    <strong>{order.orderNumber}</strong>
                  </div>
                  <div>
                    <span className="meta-label">Placed on</span>
                    <strong>{formatDate(order.createdAt)}</strong>
                  </div>
                  <div>
                    <span className="meta-label">Total</span>
                    <strong className="price-num">{formatPrice(order.totalPrice)}</strong>
                  </div>
                </div>
                <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                  {order.status}
                </span>
              </div>

              {!isCancelled && (
                <div className="order-timeline">
                  {STEPS.map((step, idx) => (
                    <div
                      key={step}
                      className={`timeline-step ${idx <= stepIndex ? 'done' : ''}`}
                    >
                      <span className="timeline-dot" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              )}

              <ul className="order-items-list">
                {order.items.map((item, idx) => (
                  <li key={`${order._id}-${idx}`} className="order-item-row">
                    <img
                      src={item.image || FALLBACK_IMAGE}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div className="order-item-info">
                      <Link to={`/products/${item.product}`} className="order-item-name">
                        {item.name}
                      </Link>
                      <span>
                        Qty {item.quantity} × {formatPrice(item.price)}
                      </span>
                    </div>
                    <strong className="price-num">
                      {formatPrice(item.price * item.quantity)}
                    </strong>
                  </li>
                ))}
              </ul>

              <div className="order-card-foot">
                <div className="order-foot-details">
                  <span>
                    <MapPin size={14} /> {order.shippingAddress?.city}, {order.shippingAddress?.state} – {order.shippingAddress?.pincode}
                  </span>
                  <span>
                    <CreditCard size={14} /> {order.paymentMethod} •{' '}
                    <strong>{order.paymentStatus || 'Pending'}</strong>
                    {order.paymentReference ? ` (${order.paymentReference})` : ''}
                  </span>
                </div>
                {canCancel && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={cancellingId === order._id}
                    onClick={() => handleCancel(order._id)}
                  >
                    <XCircle size={14} />
                    <span>{cancellingId === order._id ? 'Cancelling...' : 'Cancel Order'}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
