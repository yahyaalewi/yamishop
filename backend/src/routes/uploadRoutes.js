const express = require('express');
const router = express.Router();
const multer = require('multer');
const { storage, hasCloudinaryConfig } = require('../config/cloudinary');
const { protect, adminOrStoreAdmin } = require('../middleware/auth');

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 } // 15 MB max
});

router.post('/', protect, adminOrStoreAdmin, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      const message =
        err.message ||
        err?.error?.message ||
        (typeof err === 'string' ? err : null) ||
        'Erreur lors du téléchargement de l\'image';
      return res.status(400).json({ message });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier reçu' });
    }

    const url = hasCloudinaryConfig
      ? req.file.path
      : `/uploads/${req.file.filename}`;

    res.json({
      message: 'Image uploaded successfully',
      url
    });
  });
});

module.exports = router;
