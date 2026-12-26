# ShopEase — Full-Stack E-Commerce Website

A complete, modern, responsive full-stack e-commerce web application built with **React.js (Vite)**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

## Project Structure

```
E-commerce website/
├── client/                  # React.js Frontend (Vite)
│   ├── src/
│   │   ├── components/      # Navbar, Footer, ProductCard, CartDrawer, ProtectedRoute, Toasts
│   │   ├── context/         # AuthContext, CartContext, WishlistContext, ToastContext
│   │   ├── pages/           # Home, Products, ProductDetails, Categories, About, Contact,
│   │   │                    # Login/Register, Profile, Cart, Wishlist, Checkout, Orders,
│   │   │                    # AdminLogin, AdminDashboard
│   │   ├── services/        # REST API client (api.js)
│   │   └── utils/           # Price/date formatters & constants
│   └── package.json
├── server/                  # Node.js + Express.js Backend
│   ├── config/              # MongoDB connection with embedded fallback (db.js)
│   ├── controllers/         # Auth, Product, Category, Cart, Wishlist, Order, Admin, Contact
│   ├── data/                # Auto-seed categories & 20 sample products
│   ├── middleware/          # JWT auth, Admin authorization & error handling
│   ├── models/              # User, Product, Category, Cart, Wishlist, Order, ContactMessage
│   ├── routes/              # REST API routes
│   ├── seed.js              # Database seeding script
│   ├── server.js            # Express entrypoint
│   ├── .env.example         # Environment configuration template
│   └── package.json
└── package.json             # Root convenience scripts
```

## Features Included
1. **Modern Storefront** — Home page (Hero, Categories, Featured Products, Special Offers, Discount Banners, Best-Selling Products), Products, Product Details, Categories, About, Contact, and Footer with social media links.
2. **User Authentication & Profile** — Registration, Login, Logout, `bcryptjs` password hashing, JWT auth, protected routes, profile editing, saved delivery address, and password change.
3. **Products & Filtering** — Search, category chips, price range filter, sorting (Newest, Best Sellers, Highest Rated, Price Low/High, Biggest Discounts), stock badges, discounts, and customer reviews.
4. **Shopping Cart (`Carts` collection)** — Add/remove/update quantities, slide-over Cart Drawer, free shipping indicator (`₹999+`), coupon `EASE10` (10% off on `₹1,500+`), persisted in MongoDB.
5. **Wishlist (`Wishlists` collection)** — Save/remove favorites and move straight to cart, persisted in MongoDB.
6. **Checkout & Orders (`Orders` collection)** — Delivery address, order summary, Cash on Delivery & **Sandbox Online Payment** (UPI / Card with reference ID), Order Confirmation screen, Order History, status tracking timeline, and order cancellation.
7. **Admin Dashboard** — Dedicated `/admin/login` portal, KPI overview (Total Sales, Orders, Products, Customers), full **Products CRUD** + inline stock stepper, **Categories CRUD**, **Orders** status management, **Customers** detail modal & role management, and **Support Messages** queue.

## Demo Accounts (Auto-Seeded)
- **Admin:** `admin@shopease.in` / `Admin@123` (Login at `/admin/login` or `/login`)
- **Customer:** `customer@shopease.in` / `User@123`

## Installation & Running

```bash
# 1. Install dependencies for both client and server
npm run install:all

# 2. Configure environment variables
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and a strong JWT_SECRET

# 3. Start Backend API (http://localhost:5000)
# Automatically seeds categories, 20 products, demo accounts, and 1 sample order
npm run dev:server

# 4. Start React Frontend (http://localhost:5173)
npm run dev:client

# Optional: Production build of React frontend
npm run build
```

> **Note:** On Windows PowerShell if `npm.ps1` is blocked by execution policy, use `npm.cmd` (e.g., `npm.cmd run dev:server`).

## MongoDB Configuration
Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/shopease
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
If no local or Atlas MongoDB instance is running at `MONGO_URI`, ShopEase automatically starts an embedded MongoDB server via `mongodb-memory-server` and seeds sample data so everything runs immediately out of the box.

## REST API Overview
| Prefix | Key Endpoints |
| --- | --- |
| `/api/auth` | `POST /register`, `POST /login`, `GET /profile`, `PUT /profile`, `PUT /password` |
| `/api/products` | `GET /`, `GET /categories`, `GET /:id`, `POST /:id/reviews`, Admin `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/categories` | `GET /`, `GET /:slug`, Admin `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/cart` | `GET /`, `POST /`, `PUT /:productId`, `DELETE /:productId`, `DELETE /` |
| `/api/wishlist` | `GET /`, `POST /:productId`, `DELETE /:productId` |
| `/api/orders` | `POST /`, `GET /my-orders`, `GET /:id`, `PUT /:id/cancel` |
| `/api/contact` | `POST /` |
| `/api/admin` | `GET /stats`, `GET /orders`, `PUT /orders/:id/status`, `GET /users`, `PUT /users/:id/role`, `GET /messages`, `PUT /messages/:id/status` |
