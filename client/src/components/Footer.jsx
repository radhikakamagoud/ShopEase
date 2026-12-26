import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  RefreshCcw,
  Headphones,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
} from 'lucide-react';
import { CATEGORIES } from '../utils/format';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-trust">
        <div className="container trust-grid">
          <div className="trust-item">
            <Truck size={22} />
            <div>
              <strong>Free Express Delivery</strong>
              <span>On orders above ₹999</span>
            </div>
          </div>
          <div className="trust-item">
            <RefreshCcw size={22} />
            <div>
              <strong>Easy 14-Day Returns</strong>
              <span>Hassle-free doorstep pickup</span>
            </div>
          </div>
          <div className="trust-item">
            <ShieldCheck size={22} />
            <div>
              <strong>100% Secure Checkout</strong>
              <span>Sandbox payments & COD</span>
            </div>
          </div>
          <div className="trust-item">
            <Headphones size={22} />
            <div>
              <strong>24×7 Support</strong>
              <span>Friendly help anytime</span>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-main">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand-logo">
              <span className="brand-mark">
                <ShoppingBag size={18} strokeWidth={2.3} />
              </span>
              <span className="brand-text footer-brand-text">
                Shop<span>Ease</span>
              </span>
            </Link>
            <p>
              Thoughtfully curated electronics, everyday apparel, home goods, beauty, and
              fitness essentials delivered swiftly across India.
            </p>
            <div className="footer-socials" aria-label="Social media links">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={17} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <Facebook size={17} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
              >
                <Twitter size={17} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <Youtube size={17} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop Categories</h4>
            <ul>
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link to={`/products?category=${encodeURIComponent(category)}`}>
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/categories">All Categories</Link></li>
              <li><Link to="/products?sort=bestsellers">Best Sellers</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
              <li><Link to="/admin/login">Admin Portal</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              <li><Link to="/profile">My Profile</Link></li>
              <li><Link to="/orders">Order History</Link></li>
              <li><Link to="/wishlist">My Wishlist</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/login">Login / Register</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© {new Date().getFullYear()} ShopEase Retail Pvt. Ltd. All rights reserved.</span>
          <span>support@shopease.in • Bengaluru, India</span>
        </div>
      </div>
    </footer>
  );
}
