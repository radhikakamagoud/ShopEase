import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
} from 'lucide-react';
import './AboutPage.css';

const VALUES = [
  {
    icon: Award,
    title: 'Curated Quality',
    description:
      'Every product on ShopEase is vetted for build quality, practical design, and fair pricing.',
    accent: '#e85d3f',
    bg: '#fef1ee',
  },
  {
    icon: Truck,
    title: 'Fast Doorstep Delivery',
    description:
      'Dispatched from regional hubs within 48 hours with transparent tracking from checkout to home.',
    accent: '#0f766e',
    bg: '#e6f5f3',
  },
  {
    icon: ShieldCheck,
    title: 'Honest & Secure Checkout',
    description:
      'Server-side price validation, encrypted sessions, easy returns, and Cash on Delivery options.',
    accent: '#2563eb',
    bg: '#eff6ff',
  },
  {
    icon: HeartHandshake,
    title: 'Human Support Always',
    description:
      'Questions about sizing, orders, or warranty? Our Bengaluru team replies swiftly every day.',
    accent: '#d97706',
    bg: '#fef6e7',
  },
];

export default function AboutPage() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container about-hero-grid animate-fade-up">
          <div>
            <span className="section-eyebrow">
              <Sparkles size={14} /> Our Story
            </span>
            <h1 className="about-title">
              Making everyday shopping <span>calm, joyful, and reliable</span>.
            </h1>
            <p className="about-lead">
              Founded in Bengaluru, ShopEase was built to cut through endless clutter. We bring
              together dependable electronics, timeless wardrobe staples, warm home goods, clean
              skincare, and fitness essentials under one thoughtful storefront.
            </p>
            <div className="about-cta">
              <Link to="/products" className="btn btn-primary btn-lg">
                Explore Store <ArrowRight size={18} />
              </Link>
              <Link to="/contact" className="btn btn-outline btn-lg">
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="about-visual">
            <img
              src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80"
              alt="ShopEase fulfillment and modern retail experience"
            />
          </div>
        </div>
      </section>

      <section className="container page-section">
        <div className="about-stats card">
          <div>
            <strong>50,000+</strong>
            <span>Orders delivered across India</span>
          </div>
          <div>
            <strong>4.8 / 5</strong>
            <span>Average verified shopper rating</span>
          </div>
          <div>
            <strong>14 Days</strong>
            <span>No-hassle return guarantee</span>
          </div>
          <div>
            <strong>24×7</strong>
            <span>Dedicated customer care</span>
          </div>
        </div>

        <div className="section-header" style={{ marginTop: 56 }}>
          <div>
            <span className="section-eyebrow">What Drives Us</span>
            <h2 className="section-title">The ShopEase promise</h2>
          </div>
        </div>

        <div className="about-values-grid">
          {VALUES.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="card about-value-card">
                <span
                  className="about-value-icon"
                  style={{ backgroundColor: item.bg, color: item.accent }}
                >
                  <Icon size={22} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            );
          })}
        </div>

        <div className="about-cta-band card">
          <div>
            <span className="badge badge-emerald">
              <Users size={13} /> Join Our Community
            </span>
            <h2>Ready to discover your next everyday favorite?</h2>
            <p>Sign up in seconds to unlock saved wishlists, fast checkout, and order tracking.</p>
          </div>
          <div className="about-cta">
            <Link to="/register" className="btn btn-primary btn-lg">
              Create Free Account
            </Link>
            <Link to="/categories" className="btn btn-outline btn-lg">
              Browse Categories
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
