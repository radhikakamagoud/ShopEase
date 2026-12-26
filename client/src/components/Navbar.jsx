import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  LogOut,
  Package,
  LayoutDashboard,
  Menu,
  X,
  ChevronDown,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { summary, setDrawerOpen } = useCart();
  const { count: wishlistCount } = useWishlist();

  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <span>Free shipping on orders above ₹999</span>
          <span className="dot">•</span>
          <span>
            Use code <strong>EASE10</strong> for 10% off your order
          </span>
        </div>
      </div>

      <div className="navbar-main">
        <div className="container navbar-inner">
          <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark">
              <ShoppingBag size={19} strokeWidth={2.3} />
            </span>
            <span className="brand-text">
              Shop<span>Ease</span>
            </span>
          </Link>

          <form className="navbar-search" onSubmit={handleSearchSubmit}>
            <Search size={17} className="search-icon" />
            <input
              type="search"
              placeholder="Search electronics, fashion, home essentials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
            />
            <button type="submit" className="search-submit">
              Search
            </button>
          </form>

          <div className="navbar-actions">
            <NavLink to="/wishlist" className="icon-action" title="Wishlist" aria-label="Wishlist">
              <Heart size={20} />
              {wishlistCount > 0 && <span className="icon-badge">{wishlistCount}</span>}
            </NavLink>

            <button
              type="button"
              className="icon-action"
              title="Shopping Cart"
              aria-label="Open Shopping Cart"
              onClick={() => setDrawerOpen(true)}
            >
              <ShoppingBag size={20} />
              {summary.itemCount > 0 && <span className="icon-badge">{summary.itemCount}</span>}
            </button>

            {isAuthenticated ? (
              <div className="user-menu-wrap" ref={menuRef}>
                <button
                  type="button"
                  className="user-trigger"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-expanded={userMenuOpen}
                >
                  <span className="user-avatar">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="user-name">{user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={15} />
                </button>

                {userMenuOpen && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-head">
                      <strong>{user?.name}</strong>
                      <span>{user?.email}</span>
                    </div>
                    <div className="user-dropdown-divider" />
                    <Link
                      to="/profile"
                      className="user-dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <UserCog size={16} />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to="/orders"
                      className="user-dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Package size={16} />
                      <span>Order History</span>
                    </Link>
                    <Link
                      to="/wishlist"
                      className="user-dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Heart size={16} />
                      <span>My Wishlist</span>
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="user-dropdown-item admin-link"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <LayoutDashboard size={16} />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <div className="user-dropdown-divider" />
                    <button type="button" className="user-dropdown-item danger" onClick={handleLogout}>
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="navbar-auth-btns">
                <Link to="/login" className="btn btn-outline btn-sm">
                  <User size={14} />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </div>
            )}

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      <nav className="navbar-categories" aria-label="Primary navigation">
        <div className="container category-nav-inner">
          <NavLink to="/" end className="cat-link">
            Home
          </NavLink>
          <NavLink to="/products" className="cat-link">
            Products
          </NavLink>
          <NavLink to="/categories" className="cat-link">
            Categories
          </NavLink>
          <NavLink to="/about" className="cat-link">
            About
          </NavLink>
          <NavLink to="/contact" className="cat-link">
            Contact
          </NavLink>
          {isAdmin ? (
            <Link to="/admin" className="cat-link cat-link-admin">
              Admin Dashboard
            </Link>
          ) : (
            <Link to="/admin/login" className="cat-link cat-link-muted">
              Admin Portal
            </Link>
          )}
        </div>
      </nav>

      {mobileOpen && (
        <div className="mobile-drawer">
          <form className="mobile-search" onSubmit={handleSearchSubmit}>
            <Search size={17} className="search-icon" />
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <div className="mobile-links">
            <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link to="/products" onClick={() => setMobileOpen(false)}>Products</Link>
            <Link to="/categories" onClick={() => setMobileOpen(false)}>Categories</Link>
            <Link to="/about" onClick={() => setMobileOpen(false)}>About Us</Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)}>Contact</Link>
            <Link to="/cart" onClick={() => setMobileOpen(false)}>Cart ({summary.itemCount})</Link>
            <Link to="/wishlist" onClick={() => setMobileOpen(false)}>Wishlist ({wishlistCount})</Link>
            {isAuthenticated ? (
              <>
                <Link to="/profile" onClick={() => setMobileOpen(false)}>My Profile</Link>
                <Link to="/orders" onClick={() => setMobileOpen(false)}>Order History</Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)}>Admin Dashboard</Link>
                )}
                <button type="button" onClick={handleLogout} className="mobile-logout">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="mobile-signin">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
