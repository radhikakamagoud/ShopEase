import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Laptop,
  Shirt,
  Home,
  Sparkle,
  Dumbbell,
  Truck,
  ShieldCheck,
  Tag,
  Star,
  Flame,
  Percent,
} from 'lucide-react';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/LoadingSpinner';
import './HomePage.css';

const ICON_MAP = {
  Laptop,
  Shirt,
  Home,
  Sparkle,
  Dumbbell,
  Tag,
};

const FALLBACK_CATEGORY_CARDS = [
  { name: 'Electronics', description: 'Audio, smartwatches & tech', icon: 'Laptop', accent: '#2563eb', bg: '#eff6ff' },
  { name: 'Fashion', description: 'Everyday modern apparel', icon: 'Shirt', accent: '#e85d3f', bg: '#fef1ee' },
  { name: 'Home & Living', description: 'Warm spaces & kitchenware', icon: 'Home', accent: '#0f766e', bg: '#e6f5f3' },
  { name: 'Beauty', description: 'Skincare & daily glow', icon: 'Sparkle', accent: '#be185d', bg: '#fdf2f8' },
  { name: 'Sports & Fitness', description: 'Train smarter every day', icon: 'Dumbbell', accent: '#d97706', bg: '#fef6e7' },
];

export default function HomePage() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORY_CARDS);
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [catRes, featuredRes, bestRes] = await Promise.all([
          api.getCategoryList(),
          api.getProducts({ featured: 'true', limit: 4 }),
          api.getProducts({ sort: 'bestsellers', limit: 8 }),
        ]);
        if (!active) return;
        if (catRes.categories?.length) setCategories(catRes.categories.slice(0, 5));
        setFeatured(featuredRes.products || []);
        setBestsellers(bestRes.products || []);
      } catch {
        if (!active) return;
        setFeatured([]);
        setBestsellers([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid animate-fade-up">
          <div className="hero-content">
            <span className="hero-pill">
              <Sparkles size={14} /> Season Collection 2026
            </span>
            <h1 className="hero-title">
              Curated essentials for <span>effortless</span> living.
            </h1>
            <p className="hero-subtitle">
              Discover handpicked electronics, timeless fashion, calm homeware, skincare, and
              fitness gear — with fast doorstep delivery across India and honest INR pricing.
            </p>
            <div className="hero-cta">
              <Link to="/products" className="btn btn-primary btn-lg">
                Shop Collection <ArrowRight size={18} />
              </Link>
              <Link to="/products?sort=discount" className="btn btn-outline btn-lg">
                Explore Deals
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <strong>20+</strong>
                <span>Curated Picks</span>
              </div>
              <div>
                <strong>4.8★</strong>
                <span>Customer Rating</span>
              </div>
              <div>
                <strong>48h</strong>
                <span>Express Dispatch</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-main">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80"
                alt="Minimal wireless headphones featured on ShopEase"
              />
              <div className="hero-floating-card hero-card-top">
                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                <div>
                  <strong>Top Rated</strong>
                  <span>12,400+ happy shoppers</span>
                </div>
              </div>
              <div className="hero-floating-card hero-card-bottom">
                <Tag size={16} color="#e85d3f" />
                <div>
                  <strong>Code: EASE10</strong>
                  <span>Flat 10% off at checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container home-block">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Browse by Category</span>
            <h2 className="section-title">Shop what you love</h2>
          </div>
          <Link to="/categories" className="btn btn-ghost">
            All categories <ArrowRight size={16} />
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Tag;
            return (
              <Link
                key={cat._id || cat.name}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="category-card"
              >
                <span
                  className="category-icon"
                  style={{ backgroundColor: cat.bg || '#fef1ee', color: cat.accent || '#e85d3f' }}
                >
                  <Icon size={24} />
                </span>
                <h3>{cat.name}</h3>
                <p>{cat.description || `Explore ${cat.name}`}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container home-block">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Editor&apos;s Picks</span>
            <h2 className="section-title">Featured products</h2>
            <p className="section-subtitle">
              Our highest-rated arrivals crafted for style and durability.
            </p>
          </div>
          <Link to="/products?featured=true" className="btn btn-outline btn-sm">
            See featured <ArrowRight size={15} />
          </Link>
        </div>
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Special Offers & Discount Banners */}
      <section className="container home-block">
        <div className="offers-grid">
          <div className="offer-card offer-card-warm">
            <span className="badge badge-primary">
              <Percent size={12} /> Mega Sale
            </span>
            <h3>Up to 40% off Electronics &amp; Audio</h3>
            <p>Upgrade your desk, commute, and weekend workouts with verified brand warranty.</p>
            <Link to="/products?category=Electronics&sort=discount" className="btn btn-dark btn-sm">
              Shop Tech Deals <ArrowRight size={14} />
            </Link>
          </div>
          <div className="offer-card offer-card-teal">
            <span className="badge badge-emerald">
              <Tag size={12} /> Member Perk
            </span>
            <h3>Extra 10% off with EASE10</h3>
            <p>Use promo code EASE10 at checkout on orders above ₹1,500 + free express shipping.</p>
            <Link to="/products?sort=discount" className="btn btn-primary btn-sm">
              Claim Offer <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Promotional Split Banner */}
      <section className="container home-block">
        <div className="promo-banner">
          <div className="promo-content">
            <span className="badge badge-dark">Limited Time Offer</span>
            <h2>Upgrade your everyday kit &amp; save an extra 10%</h2>
            <p>
              Apply promo code <strong>EASE10</strong> during checkout on orders above ₹1,500.
              Free express shipping kicks in automatically above ₹999.
            </p>
            <div className="promo-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                Start Shopping <ArrowRight size={18} />
              </Link>
            </div>
          </div>
          <div className="promo-perks">
            <div className="promo-perk">
              <Truck size={20} />
              <div>
                <strong>Free Shipping</strong>
                <span>All orders ₹999+</span>
              </div>
            </div>
            <div className="promo-perk">
              <ShieldCheck size={20} />
              <div>
                <strong>Warranty Covered</strong>
                <span>Authentic brand stock</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best-Selling Products */}
      <section className="container home-block last-block">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <Flame size={13} /> Most Popular
            </span>
            <h2 className="section-title">Best-selling products</h2>
            <p className="section-subtitle">Customer favorites loved and reordered every week.</p>
          </div>
          <Link to="/products?sort=bestsellers" className="btn btn-ghost">
            View all best sellers <ArrowRight size={16} />
          </Link>
        </div>
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <div className="product-grid">
            {bestsellers.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
