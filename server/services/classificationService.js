// const tf = require('@tensorflow/tfjs-node');
const sharp = require('sharp');
const fs = require('fs');

// Simple fallback classification without TensorFlow

class ClassificationService {
  constructor() {
    this.model = null;
    this.isModelLoaded = false;
  }

  // Simple rule-based classification as a starting point
  // In a real application, you would load a trained model
  async classifyImage(imagePath) {
    try {
      // Process image and get basic statistics
      const imageBuffer = await sharp(imagePath)
        .resize(224, 224)
        .raw()
        .toBuffer();

      // Simple heuristic-based classification using basic image analysis
      // In production, replace this with actual ML model inference
      const classification = await this.simpleClassification(imageBuffer);

      return classification;
    } catch (error) {
      console.error('Classification error:', error);
      throw new Error('Failed to classify image');
    }
  }

  // Simple heuristic classification - replace with actual ML model
  async simpleClassification(imageBuffer) {
    // Calculate average RGB values from raw buffer
    // Sharp returns RGBA by default (4 channels), so we need to handle that
    let totalRed = 0, totalGreen = 0, totalBlue = 0;
    const channels = 4; // RGBA
    const pixelCount = imageBuffer.length / channels;
    
    for (let i = 0; i < imageBuffer.length; i += channels) {
      totalRed += imageBuffer[i];
      totalGreen += imageBuffer[i + 1];
      totalBlue += imageBuffer[i + 2];
      // Skip alpha channel (imageBuffer[i + 3])
    }
    
    // Simple heuristics based on color properties
    // This is a placeholder - in production use a trained model
    const avgRed = totalRed / pixelCount / 255;
    const avgGreen = totalGreen / pixelCount / 255;
    const avgBlue = totalBlue / pixelCount / 255;

    // Calculate variance to detect complexity
    const variance = this.calculateVarianceFromBuffer(imageBuffer, avgRed * 255, avgGreen * 255, avgBlue * 255);

    let classification = 'non-living';
    let confidence = 0.5;

    // Simple rules (replace with actual ML model)
    if (avgGreen > avgRed && avgGreen > avgBlue && variance > 25) {
      // Likely vegetation/plants
      classification = 'living';
      confidence = 0.75;
    } else if (variance > 40) {
      // High complexity might indicate living things
      classification = 'living';
      confidence = 0.65;
    } else {
      // Low complexity, uniform colors -> likely non-living
      classification = 'non-living';
      confidence = 0.7;
    }

    return { classification, confidence };
  }

  calculateVarianceFromBuffer(imageBuffer, avgRed, avgGreen, avgBlue) {
    let variance = 0;
    const channels = 4; // RGBA
    const pixelCount = imageBuffer.length / channels;
    const overallAvg = (avgRed + avgGreen + avgBlue) / 3;
    
    for (let i = 0; i < imageBuffer.length; i += channels) {
      const pixelAvg = (imageBuffer[i] + imageBuffer[i + 1] + imageBuffer[i + 2]) / 3;
      variance += Math.pow(pixelAvg - overallAvg, 2);
    }
    
    return variance / pixelCount;
  }

  // Future method to load actual ML model
  async loadModel(modelPath) {
    try {
      // Note: TensorFlow.js is currently disabled due to compatibility issues
      // Uncomment when TensorFlow.js is working:
      // this.model = await tf.loadLayersModel(modelPath);
      // this.isModelLoaded = true;
      console.log('ML Model loading is currently disabled (TensorFlow.js compatibility issue)');
      this.isModelLoaded = false;
    } catch (error) {
      console.error('Failed to load ML model:', error);
      this.isModelLoaded = false;
    }
  }

  // Method to use actual trained model (placeholder for future implementation)
  async classifyWithModel(imageTensor) {
    throw new Error('TensorFlow.js model classification is currently disabled due to compatibility issues');
  }
}

module.exports = new ClassificationService();
