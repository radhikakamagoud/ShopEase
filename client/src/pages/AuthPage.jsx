import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './AuthPage.css';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const redirectTo = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }
        await register(name.trim(), email.trim(), password);
        showToast('Account created! Welcome to ShopEase.', 'success');
      } else {
        await login(email.trim(), password);
        showToast('Signed in successfully!', 'success');
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="container page-section auth-page">
      <div className="auth-shell card animate-fade-up">
        <div className="auth-aside">
          <div className="auth-aside-brand">
            <span className="brand-mark">
              <ShoppingBag size={20} />
            </span>
            <span className="auth-brand-text">
              Shop<span>Ease</span>
            </span>
          </div>
          <h2>{isRegister ? 'Join thousands of happy shoppers.' : 'Welcome back to ShopEase.'}</h2>
          <p>
            Save your wishlist, track live deliveries, unlock member-only promo codes, and breeze
            through checkout.
          </p>
          <ul className="auth-perks">
            <li>
              <Truck size={18} />
              <span>Free express shipping on ₹999+ orders</span>
            </li>
            <li>
              <ShieldCheck size={18} />
              <span>Secure authentication &amp; protected orders</span>
            </li>
            <li>
              <Sparkles size={18} />
              <span>Use code EASE10 for 10% instant savings</span>
            </li>
          </ul>
        </div>

        <div className="auth-form-panel">
          <h1>{isRegister ? 'Create your account' : 'Sign in'}</h1>
          <p className="auth-subtitle">
            {isRegister
              ? 'Enter your details below to start shopping.'
              : 'Access your cart, wishlist, and order history.'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="auth-name">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="form-input"
                  placeholder="Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="form-input"
                placeholder={isRegister ? 'Minimum 6 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              <span>{submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight size={17} />
            </button>
          </form>

          {!isRegister && (
            <div className="demo-box">
              <span className="demo-title">Quick Demo Accounts</span>
              <div className="demo-buttons">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fillDemo('customer@shopease.in', 'User@123')}
                >
                  Fill Customer
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => fillDemo('admin@shopease.in', 'Admin@123')}
                >
                  Fill Admin
                </button>
              </div>
            </div>
          )}

          <p className="auth-switch">
            {isRegister ? (
              <>
                Already have an account? <Link to="/login">Sign in</Link>
              </>
            ) : (
              <>
                New to ShopEase? <Link to="/register">Create an account</Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
