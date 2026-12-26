import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './AuthPage.css';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role !== 'admin') {
        logout();
        setError('This account does not have administrator privileges.');
        return;
      }
      showToast('Welcome back, Admin!', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-section auth-page">
      <div className="auth-card card" style={{ maxWidth: 460, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span
            className="brand-mark"
            style={{
              width: 52,
              height: 52,
              background: 'linear-gradient(135deg, #0f766e, #14b8a6)',
              marginBottom: 14,
            }}
          >
            <ShieldCheck size={24} />
          </span>
          <h1 style={{ fontSize: '1.6rem' }}>Admin Portal</h1>
          <p className="muted" style={{ fontSize: '0.9rem', marginTop: 6 }}>
            Authorized administrators only. Manage products, categories, orders &amp; customers.
          </p>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="adm-email">Admin Email</label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                color="#64748b"
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="adm-email"
                type="email"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="admin@shopease.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="adm-password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                color="#64748b"
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="adm-password"
                type="password"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-dark btn-lg btn-block" disabled={submitting}>
            {submitting ? 'Verifying...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            padding: 12,
            borderRadius: 10,
            background: '#f3efe9',
            fontSize: '0.82rem',
            textAlign: 'center',
          }}
        >
          Demo Admin: <strong>admin@shopease.in</strong> / <strong>Admin@123</strong>
        </div>

        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <Link to="/" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
