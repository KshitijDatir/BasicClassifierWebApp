# Living vs Non-Living Classifier

A full-stack web application that uses machine learning to classify images as containing living or non-living objects. Built with React, Node.js, Express, MongoDB, and TensorFlow.js.

## Features

- **Image Upload**: Drag and drop or click to upload images
- **Real-time Classification**: Classify images as living or non-living using ML algorithms
- **Results Display**: View classification results with confidence scores
- **Classification History**: Store and retrieve past classification results
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Frontend
- **React** - User interface framework
- **Axios** - HTTP client for API calls
- **React Dropzone** - File upload component
- **CSS3** - Styling and animations

### Backend
- **Node.js** - Runtime environment
- **Express** - Web application framework
- **MongoDB** - Database for storing classification results
- **Mongoose** - MongoDB object modeling
- **Multer** - File upload middleware
- **TensorFlow.js** - Machine learning library
- **Sharp** - Image processing

## Project Structure

```
living-classifier-app/
├── client/                 # React frontend
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Application styles
│   │   └── ...
│   └── package.json
├── server/                 # Express backend
│   ├── index.js           # Main server file
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── middleware/        # Custom middleware
│   └── uploads/           # Uploaded images storage
├── .env                   # Environment variables
├── .env.example           # Environment template
├── package.json           # Main package.json
└── README.md             # This file
```

## Installation & Setup

### Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (local installation or MongoDB Atlas)
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone <repository-url>
cd living-classifier-app
```

### 2. Install Dependencies

Install main dependencies:
```bash
npm install
```

Install frontend dependencies:
```bash
cd client
npm install
cd ..
```

### 3. Environment Configuration

Copy the example environment file and configure it:
```bash
copy .env.example .env
```

Edit `.env` file with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/living-classifier
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./server/uploads
CLIENT_URL=http://localhost:3000
```

### 4. Setup MongoDB

Ensure MongoDB is running on your system:
- **Local MongoDB**: Start MongoDB service
- **MongoDB Atlas**: Use your connection string in MONGODB_URI

### 5. Start the Application

For development, you can run both frontend and backend:

Start the backend server:
```bash
npm run server
```

In another terminal, start the frontend:
```bash
npm run client
```

Or run both concurrently:
```bash
npm run dev
```

## Available Scripts

In the project directory, you can run:

- `npm run server` - Starts the backend server
- `npm run client` - Starts the React development server
- `npm run dev` - Runs both frontend and backend concurrently
- `npm test` - Runs tests
- `npm run build` - Builds the React app for production

## API Endpoints

### Classification Routes

- **POST** `/api/classify/upload` - Upload and classify an image
- **GET** `/api/classify/history` - Get classification history
- **GET** `/api/classify/:id` - Get specific classification result
- **DELETE** `/api/classify/:id` - Delete classification result

### Example API Usage

Upload and classify an image:
```bash
curl -X POST http://localhost:5000/api/classify/upload \\
  -F \"image=@path/to/your/image.jpg\"
```

## Machine Learning Model

The current implementation uses a simple heuristic-based classification system as a starting point. For production use, you should:

1. **Train a proper ML model** using datasets like CIFAR-10, ImageNet, or custom datasets
2. **Replace the heuristic logic** in `server/services/classificationService.js`
3. **Load a pre-trained model** using TensorFlow.js model loading capabilities

### Improving the Model

To implement a real ML model:

1. Collect and label training data (living vs non-living images)
2. Train a CNN model using TensorFlow/Keras
3. Convert the model to TensorFlow.js format
4. Load the model in the classification service
5. Update the classification logic to use the trained model

## Usage

1. **Open the application** in your browser at `http://localhost:3000`
2. **Upload an image** by dragging and dropping or clicking the upload area
3. **Click \"Classify Image\"** to process the image
4. **View the results** showing classification and confidence score
5. **Upload more images** or reset to start over

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- TensorFlow.js team for the ML framework
- React team for the frontend framework
- MongoDB team for the database solution
- Open source community for various packages used

## Roadmap

- [ ] Implement actual ML model training
- [ ] Add batch image processing
- [ ] Implement user authentication
- [ ] Add more detailed classification categories
- [ ] Deploy to cloud platforms
- [ ] Add image preprocessing options
- [ ] Implement model versioning
- [ ] Add API rate limiting
- [ ] Implement caching for faster responses

## Support

If you encounter any issues or have questions, please:

1. Check the existing issues on GitHub
2. Create a new issue with detailed description
3. Include error logs and system information

---

**Happy Classifying! 🤖📸**
