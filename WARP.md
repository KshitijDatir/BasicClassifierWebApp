# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a full-stack web application that classifies images as containing living or non-living objects using machine learning. The current implementation uses a heuristic-based classification system as a starting point, with infrastructure in place for proper ML model integration.

## Architecture

### Backend (Node.js/Express)
- **Entry Point**: `server/index.js` - Main Express server with MongoDB connection
- **Routes**: `server/routes/classify.js` - REST API endpoints for image classification
- **Services**: `server/services/classificationService.js` - Core ML classification logic (currently heuristic-based)
- **Models**: `server/models/Classification.js` - Mongoose schema for storing classification results
- **Middleware**: `server/middleware/upload.js` - Multer configuration for image uploads
- **File Storage**: `server/uploads/` - Directory for uploaded images

### Frontend (React)
- **Entry Point**: `client/src/App.js` - Main React component with drag-and-drop upload interface
- **Styling**: `client/src/App.css` - Application styles
- Uses react-dropzone for file uploads and axios for API communication

### Database
- **MongoDB** with Mongoose ODM
- Stores classification results with metadata (filename, confidence, timestamps, etc.)

## Development Commands

### Initial Setup
```bash
# Install root dependencies
npm install

# Install client dependencies  
cd client && npm install && cd ..

# Copy environment template
copy .env.example .env
```

### Development Workflow
```bash
# Start both frontend and backend concurrently
npm run dev

# Start backend only (runs on port 5000)
npm run server

# Start frontend only (runs on port 3000)
npm run client

# Build production frontend
npm run build
```

### Environment Configuration
Configure `.env` file with:
- `PORT` - Backend server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `CLIENT_URL` - Frontend URL for CORS (default: http://localhost:3000)
- `MAX_FILE_SIZE` - Upload limit in bytes (default: 10MB)

## Key API Endpoints

- `POST /api/classify/upload` - Upload and classify image
- `GET /api/classify/history` - Get classification history with pagination
- `GET /api/classify/:id` - Get specific classification result
- `DELETE /api/classify/:id` - Delete classification and associated file

## Machine Learning Architecture

### Current Implementation
The application currently uses a **heuristic-based classification** in `classificationService.js`:
- Analyzes RGB color properties and image variance
- Simple rules for determining living vs non-living classification
- Returns confidence scores between 0.5-0.75

### ML Model Infrastructure (Ready for Implementation)
The codebase is structured to support proper ML models:
- TensorFlow.js integration already configured
- Image preprocessing pipeline with Sharp (resize to 224x224, normalize)
- Tensor memory management with proper disposal
- `loadModel()` and `classifyWithModel()` methods prepared for trained models

### Upgrading to Real ML Model
To implement actual ML classification:
1. Train a CNN model (e.g., using TensorFlow/Keras)
2. Convert to TensorFlow.js format
3. Replace heuristic logic in `simpleClassification()` with `classifyWithModel()`
4. Load model in service constructor using `loadModel()`

## File Processing Pipeline

1. **Upload** → Multer middleware validates and stores images
2. **Preprocessing** → Sharp resizes to 224x224 and converts to RGB
3. **Tensor Creation** → Convert to TensorFlow.js tensor and normalize
4. **Classification** → Process through classification logic
5. **Storage** → Save results to MongoDB with metadata
6. **Cleanup** → Dispose tensors and handle file cleanup on errors

## Testing

Currently no tests implemented. Run:
```bash
npm test  # Shows "no test specified" message
```

## Dependencies of Note

### Backend
- `@tensorflow/tfjs-node` - ML inference engine
- `sharp` - High-performance image processing
- `multer` - File upload handling
- `mongoose` - MongoDB ODM
- `nodemon` - Development server auto-restart

### Frontend
- `react-dropzone` - Drag-and-drop file uploads
- `axios` - HTTP client for API calls

## Development Notes

- The application expects MongoDB to be running locally or configured via `MONGODB_URI`
- Images are stored in `server/uploads/` directory
- File uploads are limited to 10MB by default
- Frontend hardcoded to connect to `http://localhost:5000` API
- Classification results include processing time metrics
- File cleanup is handled automatically on errors and deletions
