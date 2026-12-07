const Product = require('../models/Product');
const Category = require('../models/Category');
const { buildBilingualPair, translateText } = require('./translator');

/**
 * Backfills nameFr/nameAr/descriptionFr/descriptionAr/featuresFr/featuresAr
 * for all existing categories and products in MongoDB that don't have them yet.
 * Runs in small batches so it never blocks server startup or overwhelms translation APIs.
 */
async function backfillExistingTranslations() {
  try {
    // 1. Backfill Categories (missing OR nameFr still contains Arabic)
    const categories = await Category.find({
      $or: [
        { nameFr: { $exists: false } },
        { nameFr: '' },
        { nameFr: { $regex: /[\u0600-\u06FF]/ } },
        { nameAr: { $exists: false } },
        { nameAr: '' },
      ],
    });

    if (categories.length > 0) {
      let updatedCats = 0;
      for (const cat of categories) {
        const pair = await buildBilingualPair(cat.name);
        cat.nameFr = pair.fr;
        cat.nameAr = pair.ar;
        await cat.save();
        updatedCats++;
      }
      console.log(`✅ Migration: Backfilled translations for ${updatedCats} categories`);
    }

    // 2. Backfill Products (missing OR nameFr/descriptionFr still contains Arabic)
    const products = await Product.find({
      $or: [
        { nameFr: { $exists: false } },
        { nameFr: '' },
        { nameFr: { $regex: /[\u0600-\u06FF]/ } },
        { descriptionFr: { $regex: /[\u0600-\u06FF]/ } },
        { nameAr: { $exists: false } },
        { nameAr: '' },
      ],
    });

    if (products.length > 0) {
      const BATCH_SIZE = 5;
      let updatedProducts = 0;

      for (let i = 0; i < products.length; i += BATCH_SIZE) {
        const batch = products.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (prod) => {
            try {
              const [namePair, descPair] = await Promise.all([
                buildBilingualPair(prod.name),
                buildBilingualPair(prod.description),
              ]);

              prod.nameFr = namePair.fr;
              prod.nameAr = namePair.ar;
              prod.descriptionFr = descPair.fr;
              prod.descriptionAr = descPair.ar;

              if (Array.isArray(prod.features) && prod.features.length > 0) {
                const [fFr, fAr] = await Promise.all([
                  Promise.all(prod.features.map((f) => translateText(f, 'fr'))),
                  Promise.all(prod.features.map((f) => translateText(f, 'ar'))),
                ]);
                prod.featuresFr = fFr;
                prod.featuresAr = fAr;
              }

              await prod.save();
              updatedProducts++;
            } catch (err) {
              console.warn(`⚠️ Translation backfill skipped for product ${prod._id}:`, err.message);
            }
          })
        );
      }

      console.log(`✅ Migration: Backfilled translations for ${updatedProducts} existing products`);
    } else {
      console.log('✅ Migration: All existing products already have bilingual translations');
    }
  } catch (err) {
    console.error('⚠️ Translation backfill error:', err.message);
  }
}

module.exports = { backfillExistingTranslations };
