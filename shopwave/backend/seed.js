const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const products = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Premium over-ear headphones with 30-hour battery life, active noise cancellation, and studio-quality sound. Perfect for work, travel, and everyday listening.',
    price: 299.99,
    originalPrice: 399.99,
    category: 'Electronics',
    brand: 'SoundMax',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80'],
    stock: 50,
    rating: 4.8,
    numReviews: 124,
    featured: true,
    badge: 'Sale',
    tags: ['headphones', 'wireless', 'audio', 'noise-cancelling']
  },
  {
    name: 'Smart Watch Pro X',
    description: 'Advanced smartwatch with health monitoring, GPS tracking, 7-day battery, and seamless smartphone integration. Water-resistant up to 50 meters.',
    price: 349.99,
    originalPrice: null,
    category: 'Electronics',
    brand: 'TechWear',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'],
    stock: 35,
    rating: 4.6,
    numReviews: 89,
    featured: true,
    badge: 'Hot',
    tags: ['smartwatch', 'fitness', 'wearable']
  },
  {
    name: 'Minimalist Leather Wallet',
    description: 'Slim RFID-blocking bifold wallet crafted from full-grain Italian leather. Holds up to 8 cards plus cash. Fits perfectly in any pocket.',
    price: 79.99,
    originalPrice: null,
    category: 'Accessories',
    brand: 'LeatherCraft',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80'],
    stock: 100,
    rating: 4.9,
    numReviews: 213,
    featured: false,
    badge: 'New',
    tags: ['wallet', 'leather', 'accessories']
  },
  {
    name: 'Ultra-Wide 4K Monitor',
    description: '34-inch curved ultrawide monitor with 4K resolution, 144Hz refresh rate, and HDR support. Ideal for gaming and professional creative work.',
    price: 899.99,
    originalPrice: 1099.99,
    category: 'Electronics',
    brand: 'ViewPro',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80'],
    stock: 20,
    rating: 4.7,
    numReviews: 56,
    featured: true,
    badge: 'Sale',
    tags: ['monitor', '4k', 'gaming', 'ultrawide']
  },
  {
    name: 'Ergonomic Office Chair',
    description: 'Premium mesh ergonomic chair with lumbar support, adjustable armrests, headrest, and 5-year warranty. Built for all-day comfort.',
    price: 449.99,
    originalPrice: null,
    category: 'Furniture',
    brand: 'ComfortPlus',
    image: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=80'],
    stock: 15,
    rating: 4.5,
    numReviews: 78,
    featured: false,
    badge: null,
    tags: ['chair', 'office', 'ergonomic', 'furniture']
  },
  {
    name: 'Mechanical Keyboard TKL',
    description: 'Tenkeyless mechanical keyboard with Cherry MX switches, RGB backlighting, PBT keycaps, and aluminum frame. Perfect for typing and gaming.',
    price: 149.99,
    originalPrice: 179.99,
    category: 'Electronics',
    brand: 'TypeMaster',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80'],
    stock: 60,
    rating: 4.7,
    numReviews: 167,
    featured: false,
    badge: 'Sale',
    tags: ['keyboard', 'mechanical', 'gaming', 'typing']
  },
  {
    name: 'Portable Bluetooth Speaker',
    description: '360° surround sound speaker with 20-hour playtime, IPX7 waterproof rating, and dual-driver technology. Great for outdoors and travel.',
    price: 129.99,
    originalPrice: null,
    category: 'Electronics',
    brand: 'SoundMax',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80'],
    stock: 80,
    rating: 4.4,
    numReviews: 92,
    featured: false,
    badge: 'New',
    tags: ['speaker', 'bluetooth', 'portable', 'waterproof']
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Double-wall vacuum insulated 32oz bottle keeps drinks cold 24h or hot 12h. BPA-free, leak-proof lid, durable powder coat finish.',
    price: 39.99,
    originalPrice: null,
    category: 'Lifestyle',
    brand: 'HydroLife',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80'],
    stock: 200,
    rating: 4.8,
    numReviews: 345,
    featured: false,
    badge: null,
    tags: ['bottle', 'hydration', 'lifestyle', 'eco']
  },
  {
    name: 'Wireless Charging Pad',
    description: 'Qi-certified 15W fast wireless charger compatible with all Qi devices. Slim design, LED indicator, and anti-slip surface.',
    price: 34.99,
    originalPrice: 49.99,
    category: 'Electronics',
    brand: 'TechWear',
    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'],
    stock: 150,
    rating: 4.3,
    numReviews: 201,
    featured: false,
    badge: 'Sale',
    tags: ['charger', 'wireless', 'qi', 'accessories']
  },
  {
    name: 'Linen Throw Blanket',
    description: 'Luxuriously soft 100% organic cotton waffle-weave throw. Machine washable, pre-washed for extra softness. 50"x60" size fits any sofa.',
    price: 59.99,
    originalPrice: null,
    category: 'Home',
    brand: 'CozyHome',
    image: 'https://images.unsplash.com/photo-1592789705501-f9ae4287c4cf?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1592789705501-f9ae4287c4cf?w=600&q=80'],
    stock: 75,
    rating: 4.9,
    numReviews: 188,
    featured: false,
    badge: null,
    tags: ['blanket', 'home', 'cozy', 'organic']
  },
  {
    name: 'Running Shoes AeroX',
    description: 'Lightweight responsive running shoes with carbon-fiber plate, breathable mesh upper, and 10mm drop. Ideal for long-distance performance.',
    price: 189.99,
    originalPrice: 229.99,
    category: 'Footwear',
    brand: 'SpeedRun',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'],
    stock: 45,
    rating: 4.6,
    numReviews: 130,
    featured: true,
    badge: 'Hot',
    tags: ['shoes', 'running', 'fitness', 'footwear']
  },
  {
    name: 'Scented Soy Candle Set',
    description: 'Set of 3 hand-poured soy wax candles with wooden wicks. Scents: Cedarwood & Amber, Lavender & Vanilla, Sea Salt & Driftwood. 40h burn time each.',
    price: 49.99,
    originalPrice: null,
    category: 'Home',
    brand: 'CozyHome',
    image: 'https://images.unsplash.com/photo-1602028915047-37269d369887?w=600&q=80',
    images: ['https://images.unsplash.com/photo-1602028915047-37269d369887?w=600&q=80'],
    stock: 90,
    rating: 4.8,
    numReviews: 267,
    featured: false,
    badge: 'New',
    tags: ['candle', 'home', 'scent', 'gift']
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    await Product.deleteMany({});
    await User.deleteMany({});
    await Order.deleteMany({});
    console.log('🗑️  Cleared existing data');

    await Product.insertMany(products);
    console.log(`✅ Seeded ${products.length} products`);

    const adminPassword = await bcrypt.hash('admin123', 12);
    await User.create({
      name: 'Admin User',
      email: 'admin@shopwave.com',
      password: adminPassword,
      isAdmin: true
    });

    const userPassword = await bcrypt.hash('user123', 12);
    await User.create({
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: userPassword,
      isAdmin: false
    });

    console.log('✅ Seeded users:');
    console.log('   Admin → admin@shopwave.com / admin123');
    console.log('   User  → jane@example.com / user123');
    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
