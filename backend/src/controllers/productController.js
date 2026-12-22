const Product = require('../models/Product');
const jwt = require('jsonwebtoken');
const { buildBilingualPair, translateText } = require('../utils/translator');

async function populateProductTranslations(data) {
  const [namePair, descPair] = await Promise.all([
    buildBilingualPair(data.name, data.nameFr, data.nameAr),
    buildBilingualPair(data.description, data.descriptionFr, data.descriptionAr),
  ]);

  data.nameFr = namePair.fr;
  data.nameAr = namePair.ar;
  data.descriptionFr = descPair.fr;
  data.descriptionAr = descPair.ar;

  if (Array.isArray(data.features) && data.features.length > 0) {
    const [featuresFr, featuresAr] = await Promise.all([
      Array.isArray(data.featuresFr) && data.featuresFr.length === data.features.length
        ? Promise.resolve(data.featuresFr)
        : Promise.all(data.features.map((f) => translateText(f, 'fr'))),
      Array.isArray(data.featuresAr) && data.featuresAr.length === data.features.length
        ? Promise.resolve(data.featuresAr)
        : Promise.all(data.features.map((f) => translateText(f, 'ar'))),
    ]);
    data.featuresFr = featuresFr;
    data.featuresAr = featuresAr;
  }
}

const getProducts = async (req, res) => {
  try {
    let filter = {};
    if (req.query.storeId) {
      filter.storeId = req.query.storeId;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const User = require('../models/User');
        const user = await User.findById(decoded.id);
        if (user && user.role === 'store_admin' && user.storeId) {
          filter.storeId = user.storeId;
        }
      } catch (e) {
        // ignore token error on public GET
      }
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ 
      message: "List of products", 
      data: products 
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ 
      message: "Product details",
      data: product 
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const productData = { ...req.body };
    if (req.user && req.user.role === 'store_admin') {
      if (req.user.storeId) {
        productData.storeId = req.user.storeId;
      }
      productData.isFeatured = false; // Only Super Admin can mark products as featured
      productData.rating = 0; // Store admins cannot set initial rating
      productData.numReviews = 0;
    }
    await populateProductTranslations(productData);
    const product = new Product(productData);
    const createdProduct = await product.save();
    res.status(201).json({ message: "Product created", data: createdProduct });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(400).json({ message: error.message, error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (req.user && req.user.role === 'store_admin') {
      if (product.storeId && product.storeId.toString() !== req.user.storeId.toString()) {
        return res.status(403).json({ message: "Non autorisé à modifier ce produit" });
      }
      delete req.body.isFeatured; // Only Super Admin can modify isFeatured
      delete req.body.rating; // Store admins cannot modify customer ratings
      delete req.body.numReviews;
    }

    const updateData = { ...req.body };
    if (updateData.name !== undefined || updateData.nameFr !== undefined || updateData.nameAr !== undefined) {
      const namePair = await buildBilingualPair(
        updateData.name ?? product.name,
        updateData.nameFr,
        updateData.nameAr
      );
      updateData.nameFr = namePair.fr;
      updateData.nameAr = namePair.ar;
    }
    if (updateData.description !== undefined || updateData.descriptionFr !== undefined || updateData.descriptionAr !== undefined) {
      const descPair = await buildBilingualPair(
        updateData.description ?? product.description,
        updateData.descriptionFr,
        updateData.descriptionAr
      );
      updateData.descriptionFr = descPair.fr;
      updateData.descriptionAr = descPair.ar;
    }
    if (Array.isArray(updateData.features)) {
      const [featuresFr, featuresAr] = await Promise.all([
        Array.isArray(updateData.featuresFr) && updateData.featuresFr.length === updateData.features.length
          ? Promise.resolve(updateData.featuresFr)
          : Promise.all(updateData.features.map((f) => translateText(f, 'fr'))),
        Array.isArray(updateData.featuresAr) && updateData.featuresAr.length === updateData.features.length
          ? Promise.resolve(updateData.featuresAr)
          : Promise.all(updateData.features.map((f) => translateText(f, 'ar'))),
      ]);
      updateData.featuresFr = featuresFr;
      updateData.featuresAr = featuresAr;
    }

    Object.assign(product, updateData);
    const updatedProduct = await product.save();
    res.status(200).json({ message: "Product updated", data: updatedProduct });
  } catch (error) {
    res.status(400).json({ message: error.message, error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (req.user && req.user.role === 'store_admin' && req.user.storeId) {
      if (product.storeId && product.storeId.toString() !== req.user.storeId.toString()) {
        return res.status(403).json({ message: "Non autorisé à supprimer ce produit" });
      }
    }

    await product.deleteOne();
    res.status(200).json({ message: "Product deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message, error: error.message });
  }
};



module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
