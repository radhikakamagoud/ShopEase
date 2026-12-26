import { useState } from 'react';
import { Mail, MapPin, Phone, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import './ContactPage.css';

export default function ContactPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.submitContact(form);
      setSubmitted(true);
      setForm({ name: user?.name || '', email: user?.email || '', subject: '', message: '' });
      showToast(res.message || 'Message sent!', 'success');
    } catch (err) {
      setError(err.message || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-section contact-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">We&apos;re Here to Help</span>
          <h1 className="section-title">Contact ShopEase</h1>
          <p className="section-subtitle">
            Have a question about an order, product, or partnership? Send us a message below.
          </p>
        </div>
      </div>

      <div className="contact-grid">
        <div className="contact-info-col">
          <div className="card contact-info-card">
            <h2>Reach our support team</h2>
            <p className="contact-desc">
              Every message is stored in our support queue and reviewed directly by our admin team.
            </p>
            <div className="contact-items">
              <div className="contact-item">
                <span className="contact-icon"><MapPin size={19} /></span>
                <div>
                  <strong>Head Office</strong>
                  <span>100 Feet Road, Indiranagar, Bengaluru, KA 560038</span>
                </div>
              </div>
              <div className="contact-item">
                <span className="contact-icon"><Mail size={19} /></span>
                <div>
                  <strong>Email Us</strong>
                  <span>support@shopease.in</span>
                </div>
              </div>
              <div className="contact-item">
                <span className="contact-icon"><Phone size={19} /></span>
                <div>
                  <strong>Phone Support</strong>
                  <span>+91 80 4567 8910</span>
                </div>
              </div>
              <div className="contact-item">
                <span className="contact-icon"><Clock size={19} /></span>
                <div>
                  <strong>Working Hours</strong>
                  <span>Monday – Sunday, 9:00 AM – 9:00 PM IST</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card contact-faq-card">
            <h3>Quick answers</h3>
            <details open>
              <summary>How long does delivery take?</summary>
              <p>Orders are dispatched within 24–48 hours and arrive in 3–5 business days across India.</p>
            </details>
            <details>
              <summary>Can I cancel or return my order?</summary>
              <p>Pending and Processing orders can be cancelled instantly from Order History. Returns are accepted for 14 days.</p>
            </details>
            <details>
              <summary>Do you offer Cash on Delivery?</summary>
              <p>Yes! Choose COD, sandbox UPI, or sandbox Card directly at checkout.</p>
            </details>
          </div>
        </div>

        <div className="card contact-form-card">
          <h2>Send us a message</h2>

          {submitted && (
            <div className="alert alert-success" style={{ marginBottom: 18 }}>
              <CheckCircle2 size={18} />
              <span>Your message has been received! Our team will get back to you within 24 hours.</span>
            </div>
          )}

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 18 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="ct-name">Full Name</label>
                <input
                  id="ct-name"
                  className="form-input"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ct-email">Email Address</label>
                <input
                  id="ct-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ct-subject">Subject</label>
              <input
                id="ct-subject"
                className="form-input"
                placeholder="Order inquiry, product question, feedback..."
                value={form.subject}
                onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ct-message">Message</label>
              <textarea
                id="ct-message"
                className="form-textarea"
                rows={5}
                placeholder="Tell us how we can help..."
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                required
                minLength={10}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <Send size={17} />
              <span>{submitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
