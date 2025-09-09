const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const classificationService = require('../services/classificationService');
const Classification = require('../models/Classification');
const fs = require('fs');
const path = require('path');

// POST /api/classify/upload - Upload and classify image
router.post('/upload', upload.single('image'), async (req, res) => {
  const startTime = Date.now();

  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    const imagePath = req.file.path;

    // Classify the image
    const classificationResult = await classificationService.classifyImage(imagePath);

    // Save classification result to database
    const classificationDoc = new Classification({
      filename: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      classification: classificationResult.classification,
      confidence: classificationResult.confidence,
      fileSize: req.file.size,
      mimeType: req.file.mimetype
    });

    await classificationDoc.save();

    const processingTime = Date.now() - startTime;

    res.json({
      id: classificationDoc._id,
      classification: classificationResult.classification,
      confidence: classificationResult.confidence,
      processingTime,
      filename: req.file.filename,
      originalName: req.file.originalname,
      imageUrl: `/uploads/${req.file.filename}`,
      details: classificationResult.details || {}
    });

  } catch (error) {
    console.error('Classification error:', error);

    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({ 
      message: 'Failed to classify image',
      error: error.message
    });
  }
});

// GET /api/classify/history - Get classification history
router.get('/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    const classifications = await Classification.find()
      .sort({ timestamp: -1 })
      .limit(limit)
      .skip(skip)
      .select('-filePath'); // Don't expose file paths

    const total = await Classification.countDocuments();

    res.json({
      classifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ 
      message: 'Failed to fetch classification history',
      error: error.message
    });
  }
});

// GET /api/classify/:id - Get specific classification result
router.get('/:id', async (req, res) => {
  try {
    const classification = await Classification.findById(req.params.id)
      .select('-filePath'); // Don't expose file paths

    if (!classification) {
      return res.status(404).json({ message: 'Classification not found' });
    }

    res.json(classification);
  } catch (error) {
    console.error('Error fetching classification:', error);
    res.status(500).json({ 
      message: 'Failed to fetch classification',
      error: error.message
    });
  }
});

// DELETE /api/classify/:id - Delete classification result
router.delete('/:id', async (req, res) => {
  try {
    const classification = await Classification.findById(req.params.id);

    if (!classification) {
      return res.status(404).json({ message: 'Classification not found' });
    }

    // Delete associated file
    const filePath = path.join(__dirname, '../uploads', classification.filename);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
    }

    // Delete from database
    await Classification.findByIdAndDelete(req.params.id);

    res.json({ message: 'Classification deleted successfully' });
  } catch (error) {
    console.error('Error deleting classification:', error);
    res.status(500).json({ 
      message: 'Failed to delete classification',
      error: error.message
    });
  }
});

module.exports = router;
