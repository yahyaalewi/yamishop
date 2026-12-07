const express = require('express');
const router = express.Router();
const { translateBatch } = require('../utils/translator');

/**
 * POST /api/translate
 * Body: { texts: string[], target: 'fr' | 'ar' }
 * Returns: { translations: Record<string, string> }
 */
router.post('/', async (req, res) => {
  try {
    const { texts, target } = req.body || {};
    if (!Array.isArray(texts) || !['fr', 'ar'].includes(target)) {
      return res.status(400).json({ message: 'Paramètres invalides (texts[], target: fr|ar)' });
    }
    const translations = await translateBatch(texts, target);
    res.json({ translations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
