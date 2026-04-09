const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    image: String,
    price: Number,
    quantity: Number
  }],
  shippingAddress: {
    name: String,
    email: String,
    street: String,
    city: String,
    state: String,
    zip: String,
    country: String
  },
  paymentMethod: { type: String, default: 'Card' },
  paymentStatus: { type: String, default: 'pending', enum: ['pending', 'paid', 'failed'] },
  orderStatus: { type: String, default: 'processing', enum: ['processing', 'shipped', 'delivered', 'cancelled'] },
  subtotal: Number,
  shippingCost: Number,
  tax: Number,
  total: Number,
  paidAt: Date,
  deliveredAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
