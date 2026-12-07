const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameFr: { type: String, default: '' },
  nameAr: { type: String, default: '' },
  description: { type: String, default: '' },
  descriptionFr: { type: String, default: '' },
  descriptionAr: { type: String, default: '' },
  price: { type: Number, required: true },
  oldPrice: { type: Number },
  imageUrl: { type: String, required: true },
  images: [{ type: String }],
  category: { type: String, required: true },
  features: [{ type: String }],
  featuresFr: [{ type: String }],
  featuresAr: [{ type: String }],
  colors: [{ type: String }],
  sizes: [{ type: String }],
  stock: { type: Number, required: true, default: 0 },
  gender: { type: String, enum: ['homme', 'femme', 'unisexe'], default: 'unisexe' },
  isFeatured: { type: Boolean, default: false },
  shippingPrice: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', default: null },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
