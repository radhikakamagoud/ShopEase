const sampleProducts = [
  // Electronics (4)
  {
    name: 'AeroSound Pro Wireless Headphones',
    brand: 'AeroSound',
    category: 'Electronics',
    price: 4999,
    originalPrice: 7499,
    stock: 24,
    isFeatured: true,
    rating: 4.8,
    numReviews: 128,
    description:
      'Active noise-cancelling over-ear Bluetooth headphones with 40-hour battery life, memory foam ear cushions, and crisp studio-tuned audio.',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Chronos Fit AMOLED Smartwatch',
    brand: 'Chronos',
    category: 'Electronics',
    price: 3299,
    originalPrice: 4999,
    stock: 18,
    isFeatured: true,
    rating: 4.6,
    numReviews: 94,
    description:
      'Sleek 1.43-inch AMOLED display smartwatch with Bluetooth calling, SpO2 monitoring, 100+ sports modes, and 7-day battery backup.',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'PulseMini Portable Bluetooth Speaker',
    brand: 'AeroSound',
    category: 'Electronics',
    price: 1899,
    originalPrice: 2999,
    stock: 32,
    isFeatured: false,
    rating: 4.5,
    numReviews: 67,
    description:
      'Compact IPX7 waterproof speaker with 360-degree punchy bass, built-in microphone, and 14 hours of continuous playtime.',
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'KeyCraft Mechanical Wireless Keyboard',
    brand: 'KeyCraft',
    category: 'Electronics',
    price: 4299,
    originalPrice: 5499,
    stock: 8,
    isFeatured: false,
    rating: 4.9,
    numReviews: 53,
    description:
      'Hot-swappable 75% compact mechanical keyboard featuring tactile switches, warm white backlight, and tri-mode wireless connectivity.',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    ],
  },

  // Fashion (4)
  {
    name: 'Essential Organic Cotton Crew Tee',
    brand: 'Loom & Co.',
    category: 'Fashion',
    price: 799,
    originalPrice: 1299,
    stock: 45,
    isFeatured: false,
    rating: 4.5,
    numReviews: 210,
    description:
      'Breathable 220 GSM combed organic cotton t-shirt with a relaxed everyday drape and pre-shrunk finish built for Indian summers.',
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Strider Canvas Low-Top Sneakers',
    brand: 'UrbanStride',
    category: 'Fashion',
    price: 2499,
    originalPrice: 3699,
    stock: 21,
    isFeatured: true,
    rating: 4.7,
    numReviews: 142,
    description:
      'Minimal everyday sneakers crafted with breathable canvas uppers, cushioned OrthoLite insoles, and flexible vulcanized rubber soles.',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Nomad Commuter Roll-Top Backpack',
    brand: 'NomadGear',
    category: 'Fashion',
    price: 2199,
    originalPrice: 3299,
    stock: 15,
    isFeatured: false,
    rating: 4.6,
    numReviews: 88,
    description:
      'Water-resistant 26L laptop backpack with a padded 16-inch sleeve, hidden passport pocket, and ergonomic breathable shoulder straps.',
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Solstice Polarized Aviator Sunglasses',
    brand: 'Solstice',
    category: 'Fashion',
    price: 1299,
    originalPrice: 2199,
    stock: 6,
    isFeatured: false,
    rating: 4.4,
    numReviews: 61,
    description:
      'Lightweight stainless-steel frame sunglasses with UV400 polarized lenses for glare-free driving and bright outdoor comfort.',
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
    ],
  },

  // Home & Living (4)
  {
    name: 'Ceramic Pour-Over Coffee Maker Set',
    brand: 'Hearthstone',
    category: 'Home & Living',
    price: 1599,
    originalPrice: 2299,
    stock: 19,
    isFeatured: true,
    rating: 4.9,
    numReviews: 76,
    description:
      'Hand-glazed stoneware dripper paired with a 500 ml borosilicate glass carafe — crafted for rich, clean morning filter brews.',
    images: [
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Nordic Warm LED Desk Lamp',
    brand: 'LumaHome',
    category: 'Home & Living',
    price: 1999,
    originalPrice: 2899,
    stock: 12,
    isFeatured: false,
    rating: 4.7,
    numReviews: 49,
    description:
      'Matte-finish metal table lamp with stepless touch dimming, warm-to-neutral color temperature modes, and eye-care diffuser.',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Handwoven Cotton Throw Blanket',
    brand: 'Loom & Co.',
    category: 'Home & Living',
    price: 1499,
    originalPrice: 2199,
    stock: 27,
    isFeatured: false,
    rating: 4.6,
    numReviews: 83,
    description:
      'Soft textured jacquard throw woven from natural cotton yarns with delicate tassel edges — ideal for sofas, beds, and reading nooks.',
    images: [
      'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Minimalist Ceramic Planter Duo',
    brand: 'TerraCraft',
    category: 'Home & Living',
    price: 949,
    originalPrice: 1499,
    stock: 34,
    isFeatured: false,
    rating: 4.5,
    numReviews: 41,
    description:
      'Set of two matte ceramic indoor pots with drainage holes and bamboo saucers — perfect for succulents, pothos, or desk greenery.',
    images: [
      'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=80',
    ],
  },

  // Beauty (4)
  {
    name: 'Botanical Glow Vitamin C Serum',
    brand: 'Verda Skin',
    category: 'Beauty',
    price: 899,
    originalPrice: 1299,
    stock: 40,
    isFeatured: false,
    rating: 4.8,
    numReviews: 164,
    description:
      'Lightweight 15% Vitamin C + hyaluronic acid serum formulated to brighten dull skin, fade marks, and boost daily hydration.',
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Velvet Cedar Eau de Parfum (50ml)',
    brand: 'Maison Nila',
    category: 'Beauty',
    price: 2299,
    originalPrice: 2999,
    stock: 14,
    isFeatured: false,
    rating: 4.7,
    numReviews: 58,
    description:
      'Long-lasting unisex fragrance blending crisp bergamot, warm cardamom, velvety cedarwood, and subtle amber musk.',
    images: [
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Daily Barrier Hydra Moisturizer',
    brand: 'Verda Skin',
    category: 'Beauty',
    price: 699,
    originalPrice: 999,
    stock: 36,
    isFeatured: false,
    rating: 4.6,
    numReviews: 119,
    description:
      'Non-greasy ceramide & niacinamide gel cream that strengthens the skin barrier and keeps skin calm all day long.',
    images: [
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Rosewood Soy Wax Scented Candle',
    brand: 'Maison Nila',
    category: 'Beauty',
    price: 649,
    originalPrice: 899,
    stock: 9,
    isFeatured: false,
    rating: 4.8,
    numReviews: 72,
    description:
      'Hand-poured 100% natural soy wax candle with cotton wick offering 45 hours of soothing sandalwood and rosewood aroma.',
    images: [
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
    ],
  },

  // Sports & Fitness (4)
  {
    name: 'GripFlow Natural Cork Yoga Mat',
    brand: 'ZenFlex',
    category: 'Sports & Fitness',
    price: 1799,
    originalPrice: 2599,
    stock: 22,
    isFeatured: false,
    rating: 4.8,
    numReviews: 91,
    description:
      '6mm high-density eco-friendly yoga mat featuring sweat-activated cork grip and alignment markings for home or studio practice.',
    images: [
      'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'HydroSteel Insulated Bottle (750ml)',
    brand: 'ActivePeak',
    category: 'Sports & Fitness',
    price: 849,
    originalPrice: 1299,
    stock: 50,
    isFeatured: false,
    rating: 4.7,
    numReviews: 178,
    description:
      'Double-wall vacuum insulated stainless-steel flask that keeps water ice cold for 24 hours and beverages hot for 12 hours.',
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'FlexSet Rubber Resistance Bands (5-Pack)',
    brand: 'ActivePeak',
    category: 'Sports & Fitness',
    price: 599,
    originalPrice: 999,
    stock: 38,
    isFeatured: false,
    rating: 4.5,
    numReviews: 105,
    description:
      'Color-coded natural latex loop bands ranging from extra-light to extra-heavy resistance, complete with a breathable carry pouch.',
    images: [
      'https://images.unsplash.com/photo-1598289431512-b97b0917affc?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    name: 'Velocity Pro Running Shoes',
    brand: 'UrbanStride',
    category: 'Sports & Fitness',
    price: 3499,
    originalPrice: 4999,
    stock: 11,
    isFeatured: false,
    rating: 4.8,
    numReviews: 84,
    description:
      'Featherlight engineered-mesh runners with responsive nitrogen-foam cushioning and high-traction rubber outsole.',
    images: [
      'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=80',
    ],
  },
];

module.exports = sampleProducts;
