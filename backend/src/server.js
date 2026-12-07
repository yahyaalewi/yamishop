require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const { backfillExistingTranslations } = require('./utils/migrateTranslations');

const APP_PORT = process.env.APP_PORT || process.env.PORT || 5000;

async function runMigrations() {
  // Add default gender to all existing products that don't have the field, or have null/empty
  const result = await Product.updateMany(
    { $or: [{ gender: { $exists: false } }, { gender: null }, { gender: '' }] },
    { $set: { gender: 'unisexe' } }
  );
  if (result.modifiedCount > 0) {
    console.log(`✅ Migration: Added gender field to ${result.modifiedCount} existing products`);
  } else {
    console.log('✅ Migration: All products already have gender field');
  }
}

connectDB().then(async () => {
  await runMigrations();
  app.listen(APP_PORT, () => {
    console.log(`Server running on port ${APP_PORT}`);
    // Run translation backfill in background so server starts immediately
    backfillExistingTranslations();
  });
}).catch(err => {
  console.error("Failed to connect to DB", err);
  process.exit(1);
});
