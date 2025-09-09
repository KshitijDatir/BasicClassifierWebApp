const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const sharp = require('sharp');

class ClassificationService {
  constructor() {
    this.huggingFaceApiKey = process.env.HUGGING_FACE_API_KEY;
    this.modelEndpoint = 'https://api-inference.huggingface.co/models/microsoft/resnet-50';
    
    // Living vs Non-living categories mapping
    this.livingCategories = new Set([
      'person', 'bird', 'cat', 'dog', 'horse', 'sheep', 'cow', 'elephant', 
      'bear', 'zebra', 'giraffe', 'plant', 'tree', 'flower', 'fish',
      'snake', 'spider', 'butterfly', 'bee', 'tiger', 'lion', 'monkey',
      'rabbit', 'mouse', 'deer', 'fox', 'wolf', 'duck', 'chicken', 'pig'
    ]);
  }

  // Main classification method using ResNet-50 via Hugging Face
  async classifyImage(imagePath) {
    try {
      // First try with Hugging Face API if key is available
      if (this.huggingFaceApiKey) {
        return await this.classifyWithHuggingFace(imagePath);
      }
      
      // Fallback to local heuristic-based classification
      console.log('No Hugging Face API key found, using fallback classification');
      return await this.fallbackClassification(imagePath);
      
    } catch (error) {
      console.error('Classification error:', error);
      // If API fails, try fallback
      try {
        console.log('API classification failed, trying fallback method');
        return await this.fallbackClassification(imagePath);
      } catch (fallbackError) {
        throw new Error('Failed to classify image');
      }
    }
  }

  // Hugging Face API classification
  async classifyWithHuggingFace(imagePath) {
    try {
      const imageBuffer = fs.readFileSync(imagePath);
      
      const response = await axios.post(
        this.modelEndpoint,
        imageBuffer,
        {
          headers: {
            'Authorization': `Bearer ${this.huggingFaceApiKey}`,
            'Content-Type': 'application/octet-stream'
          },
          timeout: 30000
        }
      );

      const predictions = response.data;
      if (!predictions || predictions.length === 0) {
        throw new Error('No predictions returned from model');
      }

      // Find the highest confidence prediction
      const topPrediction = predictions.reduce((max, pred) => 
        pred.score > max.score ? pred : max
      );

      // Determine if it's living or non-living based on the predicted class
      const isLiving = this.isLivingCategory(topPrediction.label);
      
      return {
        classification: isLiving ? 'living' : 'non-living',
        confidence: topPrediction.score,
        details: {
          predicted_class: topPrediction.label,
          all_predictions: predictions.slice(0, 3) // Top 3 predictions
        }
      };
    } catch (error) {
      console.error('Hugging Face API error:', error.message);
      throw error;
    }
  }

  // Helper method to determine if a category represents living things
  isLivingCategory(label) {
    const lowerLabel = label.toLowerCase();
    
    // Check direct matches
    for (const livingCategory of this.livingCategories) {
      if (lowerLabel.includes(livingCategory)) {
        return true;
      }
    }
    
    // Additional keywords that indicate living things
    const livingKeywords = [
      'animal', 'mammal', 'reptile', 'insect', 'organism', 'creature',
      'wildlife', 'pet', 'livestock', 'fauna', 'flora'
    ];
    
    return livingKeywords.some(keyword => lowerLabel.includes(keyword));
  }

  // Fallback classification using basic image analysis
  async fallbackClassification(imagePath) {
    try {
      // Process image and get basic statistics
      const imageBuffer = await sharp(imagePath)
        .resize(224, 224)
        .raw()
        .toBuffer();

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
      const avgRed = totalRed / pixelCount / 255;
      const avgGreen = totalGreen / pixelCount / 255;
      const avgBlue = totalBlue / pixelCount / 255;

      // Calculate variance to detect complexity
      const variance = this.calculateVarianceFromBuffer(imageBuffer, avgRed * 255, avgGreen * 255, avgBlue * 255);

      let classification = 'non-living';
      let confidence = 0.6;

      // Simple rules - this is a fallback when ML API is not available
      if (avgGreen > avgRed && avgGreen > avgBlue && variance > 25) {
        // Likely vegetation/plants
        classification = 'living';
        confidence = 0.65;
      } else if (variance > 40) {
        // High complexity might indicate living things
        classification = 'living';
        confidence = 0.6;
      } else {
        // Low complexity, uniform colors -> likely non-living
        classification = 'non-living';
        confidence = 0.65;
      }

      return { 
        classification, 
        confidence,
        details: {
          predicted_class: 'fallback_heuristic',
          method: 'color_analysis'
        }
      };
    } catch (error) {
      throw new Error('Fallback classification failed: ' + error.message);
    }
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

  // Optional: Load model method for future TensorFlow.js integration
  async loadModel(modelPath) {
    console.log('Model loading not implemented - using Hugging Face API instead');
  }
}

module.exports = new ClassificationService();
