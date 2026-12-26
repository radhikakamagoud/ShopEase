import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  MapPin,
  Lock,
  Package,
  Heart,
  ShieldCheck,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { formatDate } from '../utils/format';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPass, setSavingPass] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        pincode: user.address?.pincode || '',
      });
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.updateProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        address: {
          street: profileForm.street.trim(),
          city: profileForm.city.trim(),
          state: profileForm.state.trim(),
          pincode: profileForm.pincode.trim(),
        },
      });
      await refreshProfile();
      showToast('Profile updated successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPassError('New passwords do not match.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }

    setSavingPass(true);
    try {
      await api.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPassSuccess('Password updated securely.');
      showToast('Password changed successfully', 'success');
    } catch (err) {
      setPassError(err.message || 'Could not update password.');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="container page-section profile-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Account Settings</span>
          <h1 className="section-title">My Profile</h1>
          <p className="section-subtitle">
            Manage your personal details, saved delivery address, and security settings.
          </p>
        </div>
      </div>

      <div className="profile-grid">
        <aside className="card profile-sidebar">
          <div className="profile-avatar-lg">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h2>{user?.name}</h2>
          <p className="profile-email">{user?.email}</p>
          <span className={`badge ${user?.role === 'admin' ? 'badge-emerald' : 'badge-primary'}`}>
            <ShieldCheck size={12} /> {user?.role === 'admin' ? 'Administrator' : 'Customer'}
          </span>
          <p className="profile-joined">Member since {formatDate(user?.createdAt)}</p>

          <div className="profile-quick-links">
            <Link to="/orders" className="profile-quick-link">
              <Package size={16} /> Order History
            </Link>
            <Link to="/wishlist" className="profile-quick-link">
              <Heart size={16} /> My Wishlist
            </Link>
          </div>
        </aside>

        <div className="profile-forms-col">
          <form onSubmit={handleSaveProfile} className="card profile-card">
            <h3>
              <User size={18} /> Personal Details &amp; Delivery Address
            </h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="pf-name">Full Name</label>
                <input
                  id="pf-name"
                  className="form-input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pf-phone">Phone Number</label>
                <input
                  id="pf-phone"
                  className="form-input"
                  placeholder="9876543210"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>

            <div className="profile-subhead">
              <MapPin size={15} /> Default Delivery Address
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pf-street">Street Address</label>
              <input
                id="pf-street"
                className="form-input"
                placeholder="House / Flat / Road / Landmark"
                value={profileForm.street}
                onChange={(e) => setProfileForm((p) => ({ ...p, street: e.target.value }))}
              />
            </div>

            <div className="form-grid-2" style={{ marginTop: 14 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="pf-city">City</label>
                <input
                  id="pf-city"
                  className="form-input"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pf-state">State</label>
                <input
                  id="pf-state"
                  className="form-input"
                  value={profileForm.state}
                  onChange={(e) => setProfileForm((p) => ({ ...p, state: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 14, maxWidth: 220 }}>
              <label className="form-label" htmlFor="pf-pin">PIN Code</label>
              <input
                id="pf-pin"
                className="form-input"
                maxLength={6}
                value={profileForm.pincode}
                onChange={(e) => setProfileForm((p) => ({ ...p, pincode: e.target.value }))}
              />
            </div>

            <div style={{ marginTop: 20 }}>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                <Save size={16} />
                <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>

          <form onSubmit={handlePasswordChange} className="card profile-card">
            <h3>
              <Lock size={18} /> Change Password
            </h3>
            {passError && <div className="alert alert-error" style={{ marginBottom: 14 }}>{passError}</div>}
            {passSuccess && (
              <div className="alert alert-success" style={{ marginBottom: 14 }}>
                <CheckCircle2 size={16} /> {passSuccess}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="pf-cur">Current Password</label>
              <input
                id="pf-cur"
                type="password"
                className="form-input"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                }
                required
              />
            </div>

            <div className="form-grid-2" style={{ marginTop: 14 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="pf-new">New Password</label>
                <input
                  id="pf-new"
                  type="password"
                  className="form-input"
                  minLength={6}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pf-cnf">Confirm New Password</label>
                <input
                  id="pf-cnf"
                  type="password"
                  className="form-input"
                  minLength={6}
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <button type="submit" className="btn btn-dark" disabled={savingPass}>
                <Lock size={15} />
                <span>{savingPass ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
