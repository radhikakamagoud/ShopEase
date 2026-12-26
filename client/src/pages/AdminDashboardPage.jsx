import { useEffect, useState } from 'react';
import {
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  TrendingUp,
  Eye,
  Minus,
  Tag,
  MessageSquare,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  CATEGORIES,
  FALLBACK_IMAGE,
  ORDER_STATUSES,
  formatDate,
  formatPrice,
  getStatusBadgeClass,
} from '../utils/format';
import './AdminDashboardPage.css';

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: CATEGORIES[0],
  price: '',
  originalPrice: '',
  stock: 10,
  description: '',
  imageUrl: '',
  isFeatured: false,
};

const EMPTY_CAT_FORM = {
  name: '',
  description: '',
  image: '',
  icon: 'Tag',
  accent: '#e85d3f',
  bg: '#fef1ee',
  isActive: true,
};

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);

  // Product modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Category modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catForm, setCatForm] = useState(EMPTY_CAT_FORM);
  const [savingCat, setSavingCat] = useState(false);

  // Customer details modal
  const [selectedUser, setSelectedUser] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [statsRes, prodRes, catRes, orderRes, userRes, msgRes] = await Promise.all([
        api.getAdminStats(),
        api.getProducts({ limit: 100 }),
        api.getCategoryList(true),
        api.getAdminOrders(),
        api.getAdminUsers(),
        api.getContactMessages(),
      ]);
      setStats(statsRes);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
      setOrders(orderRes.orders || []);
      setUsers(userRes.users || []);
      setMessages(msgRes.messages || []);
    } catch (err) {
      showToast(err.message || 'Failed to load admin dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const categoryNames = categories.length ? categories.map((c) => c.name) : CATEGORIES;

  // Product CRUD
  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categoryNames[0] || CATEGORIES[0] });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || '',
      brand: product.brand || '',
      category: product.category || categoryNames[0],
      price: product.price ?? '',
      originalPrice: product.originalPrice ?? '',
      stock: product.stock ?? 0,
      description: product.description || '',
      imageUrl: product.images?.[0] || '',
      isFeatured: Boolean(product.isFeatured),
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : Number(form.price),
        stock: Number(form.stock),
        description: form.description.trim(),
        images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
        isFeatured: Boolean(form.isFeatured),
      };

      if (editingId) {
        await api.updateProduct(editingId, payload);
        showToast('Product updated successfully', 'success');
      } else {
        await api.createProduct(payload);
        showToast('Product created successfully', 'success');
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStock = async (product, delta) => {
    const nextStock = Math.max(0, Number(product.stock) + delta);
    try {
      await api.updateProduct(product._id, { stock: nextStock });
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, stock: nextStock } : p))
      );
      showToast(`Stock updated to ${nextStock}`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not update stock', 'error');
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the catalog?`)) return;
    try {
      await api.deleteProduct(id);
      showToast('Product deleted', 'info');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not delete product', 'error');
    }
  };

  // Category CRUD
  const openCreateCatModal = () => {
    setEditingCatId(null);
    setCatForm(EMPTY_CAT_FORM);
    setCatModalOpen(true);
  };

  const openEditCatModal = (cat) => {
    setEditingCatId(cat._id);
    setCatForm({
      name: cat.name || '',
      description: cat.description || '',
      image: cat.image || '',
      icon: cat.icon || 'Tag',
      accent: cat.accent || '#e85d3f',
      bg: cat.bg || '#fef1ee',
      isActive: Boolean(cat.isActive),
    });
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      if (editingCatId) {
        await api.updateCategory(editingCatId, catForm);
        showToast('Category updated', 'success');
      } else {
        await api.createCategory(catForm);
        showToast('Category created', 'success');
      }
      setCatModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not save category', 'error');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.deleteCategory(cat._id);
      showToast('Category deleted', 'info');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not delete category', 'error');
    }
  };

  // Order / User / Message handlers
  const handleStatusChange = async (orderId, status) => {
    try {
      await api.updateOrderStatus(orderId, status);
      showToast(`Order marked as ${status}`, 'success');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not update order status', 'error');
    }
  };

  const handleRoleToggle = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'customer' : 'admin';
    try {
      await api.updateUserRole(targetUser._id, nextRole);
      showToast(`${targetUser.name} is now ${nextRole}`, 'success');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Could not update user role', 'error');
    }
  };

  const handleMessageStatus = async (msgId, status) => {
    try {
      await api.updateContactStatus(msgId, status);
      setMessages((prev) => prev.map((m) => (m._id === msgId ? { ...m, status } : m)));
      showToast(`Message marked as ${status}`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not update message status', 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;

  return (
    <div className="container page-section admin-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Store Management</span>
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="section-subtitle">
            Manage products, stock, categories, customers, orders &amp; support messages.
          </p>
        </div>
        <div className="row-actions">
          <button type="button" className="btn btn-outline" onClick={openCreateCatModal}>
            <Tag size={16} /> Add Category
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={17} /> Add Product
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-icon kpi-emerald">
            <IndianRupee size={22} />
          </div>
          <div>
            <span className="kpi-label">Total Sales</span>
            <strong className="kpi-value price-num">
              {formatPrice(stats?.totalSales ?? stats?.totalRevenue ?? 0)}
            </strong>
          </div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-icon kpi-primary">
            <ShoppingCart size={22} />
          </div>
          <div>
            <span className="kpi-label">Total Orders</span>
            <strong className="kpi-value">{stats?.totalOrders || 0}</strong>
          </div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-icon kpi-info">
            <Package size={22} />
          </div>
          <div>
            <span className="kpi-label">Total Products</span>
            <strong className="kpi-value">{stats?.totalProducts || 0}</strong>
          </div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-icon kpi-amber">
            <Users size={22} />
          </div>
          <div>
            <span className="kpi-label">Total Customers</span>
            <strong className="kpi-value">{stats?.totalCustomers ?? stats?.totalUsers ?? 0}</strong>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'products', label: `Products (${products.length})` },
          { id: 'categories', label: `Categories (${categories.length})` },
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'users', label: `Customers (${users.length})` },
          { id: 'messages', label: `Messages (${messages.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={`admin-tab ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="admin-overview-grid">
          <div className="card admin-panel">
            <h3>
              <TrendingUp size={18} /> Recent Orders
            </h3>
            {orders.length === 0 ? (
              <p className="muted" style={{ marginTop: 12 }}>No orders placed yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 6).map((order) => (
                      <tr key={order._id}>
                        <td><strong>{order.orderNumber}</strong></td>
                        <td>{order.user?.name || 'Customer'}</td>
                        <td className="price-num">{formatPrice(order.totalPrice)}</td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card admin-panel">
            <h3>Low Stock Alerts</h3>
            {products.filter((p) => p.stock <= 10).length === 0 ? (
              <p className="muted" style={{ marginTop: 12 }}>All products are well stocked.</p>
            ) : (
              <ul className="low-stock-list">
                {products
                  .filter((p) => p.stock <= 10)
                  .slice(0, 6)
                  .map((product) => (
                    <li key={product._id}>
                      <span>{product.name}</span>
                      <span className={`badge ${product.stock === 0 ? 'badge-danger' : 'badge-amber'}`}>
                        {product.stock} left
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Products CRUD Tab */}
      {tab === 'products' && (
        <div className="card admin-panel">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock Control</th>
                  <th>Sold</th>
                  <th>Featured</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="table-product">
                        <img
                          src={product.images?.[0] || FALLBACK_IMAGE}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.brand || 'ShopEase'}</span>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td className="price-num"><strong>{formatPrice(product.price)}</strong></td>
                    <td>
                      <div className="stock-stepper">
                        <button
                          type="button"
                          onClick={() => handleQuickStock(product, -1)}
                          disabled={product.stock <= 0}
                          aria-label="Decrease stock"
                        >
                          <Minus size={12} />
                        </button>
                        <span className={`badge ${product.stock > 5 ? 'badge-emerald' : 'badge-danger'}`}>
                          {product.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickStock(product, 1)}
                          aria-label="Increase stock"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </td>
                    <td>{product.soldCount || 0}</td>
                    <td>{product.isFeatured ? 'Yes' : 'No'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(product)}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteProduct(product._id, product.name)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories CRUD Tab */}
      {tab === 'categories' && (
        <div className="card admin-panel">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Slug</th>
                  <th>Products</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat._id}>
                    <td>
                      <div className="table-product">
                        <img
                          src={cat.image || FALLBACK_IMAGE}
                          alt={cat.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                        <div>
                          <strong>{cat.name}</strong>
                          <span>{cat.description || 'No description'}</span>
                        </div>
                      </div>
                    </td>
                    <td><code>{cat.slug}</code></td>
                    <td>{cat.productCount ?? 0}</td>
                    <td>
                      <span className={`badge ${cat.isActive ? 'badge-emerald' : 'badge-danger'}`}>
                        {cat.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditCatModal(cat)}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteCategory(cat)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="card admin-panel">
          {orders.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Payment</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td><strong>{order.orderNumber}</strong></td>
                      <td>
                        <div>
                          <strong>{order.user?.name || 'Customer'}</strong>
                          <span className="sub-cell">{order.user?.email}</span>
                        </div>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>
                        <div>
                          <strong>{order.paymentMethod}</strong>
                          <span className="sub-cell">{order.paymentStatus || 'Pending'}</span>
                        </div>
                      </td>
                      <td className="price-num"><strong>{formatPrice(order.totalPrice)}</strong></td>
                      <td>
                        <select
                          className="form-select status-select"
                          value={order.status}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Users / Customers Tab */}
      {tab === 'users' && (
        <div className="card admin-panel">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Role</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.orderCount ?? 0}</td>
                    <td className="price-num">{formatPrice(u.totalSpent || 0)}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-emerald' : 'badge-info'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedUser(u)}
                        >
                          <Eye size={14} /> Details
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleRoleToggle(u)}
                        >
                          Make {u.role === 'admin' ? 'Customer' : 'Admin'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Contact Messages Tab */}
      {tab === 'messages' && (
        <div className="card admin-panel">
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--color-muted)' }}>
              <MessageSquare size={26} style={{ margin: '0 auto 8px' }} />
              <p>No customer messages yet.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>From</th>
                    <th>Subject &amp; Message</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((msg) => (
                    <tr key={msg._id}>
                      <td>
                        <div>
                          <strong>{msg.name}</strong>
                          <span className="sub-cell">{msg.email}</span>
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong>{msg.subject}</strong>
                          <span className="sub-cell">{msg.message}</span>
                        </div>
                      </td>
                      <td>{formatDate(msg.createdAt)}</td>
                      <td>
                        <select
                          className="form-select status-select"
                          value={msg.status}
                          onChange={(e) => handleMessageStatus(msg._id, e.target.value)}
                        >
                          <option value="New">New</option>
                          <option value="In Review">In Review</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button
                type="button"
                className="drawer-close"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="modal-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Product Name</label>
                  <input
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input
                    className="form-input"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {categoryNames.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Selling Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">MRP / Original Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://images.unsplash.com/..."
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <span>Feature this product on the Home page</span>
              </label>

              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Category Modal */}
      {catModalOpen && (
        <div className="modal-backdrop" onClick={() => setCatModalOpen(false)}>
          <div className="modal-card card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>{editingCatId ? 'Edit Category' : 'Add New Category'}</h2>
              <button
                type="button"
                className="drawer-close"
                onClick={() => setCatModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="modal-form">
              <div className="form-group">
                <label className="form-label">Category Name</label>
                <input
                  className="form-input"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Banner Image URL</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://images.unsplash.com/..."
                  value={catForm.image}
                  onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                />
              </div>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={catForm.isActive}
                  onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })}
                />
                <span>Visible on storefront</span>
              </label>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setCatModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingCat}>
                  {savingCat ? 'Saving...' : editingCatId ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      {selectedUser && (
        <div className="modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="modal-card card" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Customer Details</h2>
              <button
                type="button"
                className="drawer-close"
                onClick={() => setSelectedUser(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="customer-detail-body">
              <div>
                <h3 style={{ fontSize: '1.25rem' }}>{selectedUser.name}</h3>
                <span className={`badge ${selectedUser.role === 'admin' ? 'badge-emerald' : 'badge-info'}`}>
                  {selectedUser.role}
                </span>
              </div>
              <div className="customer-detail-row">
                <Mail size={15} /> <span>{selectedUser.email}</span>
              </div>
              <div className="customer-detail-row">
                <Phone size={15} /> <span>{selectedUser.phone || 'Not provided'}</span>
              </div>
              <div className="customer-detail-row">
                <MapPin size={15} />
                <span>
                  {selectedUser.address?.street
                    ? `${selectedUser.address.street}, ${selectedUser.address.city}, ${selectedUser.address.state} – ${selectedUser.address.pincode}`
                    : 'No saved delivery address'}
                </span>
              </div>
              <div className="customer-detail-stats">
                <div>
                  <span>Total Orders</span>
                  <strong>{selectedUser.orderCount ?? 0}</strong>
                </div>
                <div>
                  <span>Lifetime Spend</span>
                  <strong className="price-num">{formatPrice(selectedUser.totalSpent || 0)}</strong>
                </div>
                <div>
                  <span>Joined</span>
                  <strong>{formatDate(selectedUser.createdAt)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
