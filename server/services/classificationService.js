const tf = require('@tensorflow/tfjs-node');
const sharp = require('sharp');
const fs = require('fs');

class ClassificationService {
  constructor() {
    this.model = null;
    this.isModelLoaded = false;
  }

  // Simple rule-based classification as a starting point
  // In a real application, you would load a trained model
  async classifyImage(imagePath) {
    try {
      // Process image
      const imageBuffer = await sharp(imagePath)
        .resize(224, 224)
        .rgb()
        .raw()
        .toBuffer();

      // Convert to tensor
      const imageTensor = tf.tensor3d(new Uint8Array(imageBuffer), [224, 224, 3]);
      const normalizedImage = imageTensor.div(255.0);

      // Simple heuristic-based classification
      // In production, replace this with actual ML model inference
      const classification = await this.simpleClassification(normalizedImage);

      // Clean up tensors
      imageTensor.dispose();
      normalizedImage.dispose();

      return classification;
    } catch (error) {
      console.error('Classification error:', error);
      throw new Error('Failed to classify image');
    }
  }

  // Simple heuristic classification - replace with actual ML model
  async simpleClassification(imageTensor) {
    // Calculate average RGB values
    const meanRGB = await imageTensor.mean([0, 1]).data();
    
    // Simple heuristics based on color properties
    // This is a placeholder - in production use a trained model
    const avgRed = meanRGB[0];
    const avgGreen = meanRGB[1];
    const avgBlue = meanRGB[2];

    // Calculate variance to detect complexity
    const variance = await this.calculateVariance(imageTensor);

    let classification = 'non-living';
    let confidence = 0.5;

    // Simple rules (replace with actual ML model)
    if (avgGreen > avgRed && avgGreen > avgBlue && variance > 0.1) {
      // Likely vegetation/plants
      classification = 'living';
      confidence = 0.75;
    } else if (variance > 0.15) {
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

  async calculateVariance(imageTensor) {
    const mean = await imageTensor.mean();
    const meanValue = await mean.data();
    const squaredDiff = imageTensor.sub(meanValue[0]).square();
    const variance = await squaredDiff.mean().data();
    
    mean.dispose();
    squaredDiff.dispose();
    
    return variance[0];
  }

  // Future method to load actual ML model
  async loadModel(modelPath) {
    try {
      this.model = await tf.loadLayersModel(modelPath);
      this.isModelLoaded = true;
      console.log('ML Model loaded successfully');
    } catch (error) {
      console.error('Failed to load ML model:', error);
      this.isModelLoaded = false;
    }
  }

  // Method to use actual trained model (placeholder for future implementation)
  async classifyWithModel(imageTensor) {
    if (!this.isModelLoaded || !this.model) {
      throw new Error('Model not loaded');
    }

    const prediction = this.model.predict(imageTensor.expandDims(0));
    const probabilities = await prediction.data();
    
    const livingProb = probabilities[1]; // Assuming index 1 is 'living'
    const classification = livingProb > 0.5 ? 'living' : 'non-living';
    const confidence = Math.max(livingProb, 1 - livingProb);

    prediction.dispose();

    return { classification, confidence };
  }
}

module.exports = new ClassificationService();
