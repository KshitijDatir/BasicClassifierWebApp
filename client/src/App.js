import React, { useState } from 'react';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [classification, setClassification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setClassification(null);
      setError(null);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp']
    },
    multiple: false
  });

  const handleClassify = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const response = await axios.post('http://localhost:5000/api/classify/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setClassification(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred during classification');
      console.error('Classification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetApp = () => {
    setSelectedFile(null);
    setPreview(null);
    setClassification(null);
    setError(null);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Living vs Non-Living Classifier</h1>
        <p>Upload an image to classify whether it contains living or non-living objects</p>
      </header>

      <main className="App-main">
        <div className="upload-section">
          <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
            <input {...getInputProps()} />
            {preview ? (
              <div className="preview-container">
                <img src={preview} alt="Preview" className="preview-image" />
                <p>Click to change image or drop a new one here</p>
              </div>
            ) : (
              <div className="upload-placeholder">
                <p>
                  {isDragActive
                    ? "Drop the image here..."
                    : "Drag 'n' drop an image here, or click to select"}
                </p>
              </div>
            )}
          </div>

          {selectedFile && (
            <div className="file-info">
              <p><strong>Selected file:</strong> {selectedFile.name}</p>
              <p><strong>Size:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          )}

          <div className="actions">
            {selectedFile && (
              <>
                <button
                  onClick={handleClassify}
                  disabled={loading}
                  className="classify-btn"
                >
                  {loading ? 'Classifying...' : 'Classify Image'}
                </button>
                <button onClick={resetApp} className="reset-btn">
                  Reset
                </button>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="error-message">
            <h3>Error</h3>
            <p>{error}</p>
          </div>
        )}

        {classification && (
          <div className="results-section">
            <h2>Classification Results</h2>
            <div className={`result-card ${classification.classification}`}>
              <h3>
                Classification: <span className="classification-text">
                  {classification.classification.toUpperCase()}
                </span>
              </h3>
              <p>
                Confidence: <span className="confidence-text">
                  {(classification.confidence * 100).toFixed(1)}%
                </span>
              </p>
              <p>
                Processing Time: <span className="time-text">
                  {classification.processingTime}ms
                </span>
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
