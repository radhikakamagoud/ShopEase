const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatPrice(amount) {
  const numeric = Number(amount || 0);
  return inrFormatter.format(Math.round(numeric));
}

export function getDiscountPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'Delivered':
      return 'badge-emerald';
    case 'Shipped':
      return 'badge-info';
    case 'Processing':
      return 'badge-amber';
    case 'Cancelled':
      return 'badge-danger';
    default:
      return 'badge-primary';
  }
}

export const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home & Living',
  'Beauty',
  'Sports & Fitness',
];

export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Crect width='600' height='600' fill='%23f3efe9'/%3E%3Cg fill='none' stroke='%2394a3b8' stroke-width='10' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='190' y='190' width='220' height='220' rx='24'/%3E%3Ccircle cx='260' cy='260' r='22'/%3E%3Cpath d='M195 360l65-65 55 55 40-40 50 50'/%3E%3C/g%3E%3Ctext x='300' y='468' text-anchor='middle' font-family='sans-serif' font-size='22' fill='%2364748b'%3EShopEase Product%3C/text%3E%3C/svg%3E";
