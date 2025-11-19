import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import conversionRoutes from './routes/conversion.js';
import compressionRoutes from './routes/compression.js';
import { getProgress, cancelJob } from './utils/progressTracker.js';
import { getOutputPath, fileExists } from './utils/fileHelper.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/convert', conversionRoutes);
app.use('/compress', compressionRoutes);

/**
 * GET /progress/:jobId
 * Server-Sent Events endpoint for real-time progress updates
 */
app.get('/progress/:jobId', (req, res) => {
  const { jobId } = req.params;

  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Send initial connection message
  res.write(`data: ${JSON.stringify({ progress: 0, message: 'Connected' })}\n\n`);

  // Poll progress every 500ms
  const interval = setInterval(() => {
    const progress = getProgress(jobId);
    
    res.write(`data: ${JSON.stringify({
      progress: progress.progress,
      message: progress.message,
      status: progress.status
    })}\n\n`);

    // Close connection if job is completed, errored, or cancelled
    if (progress.status === 'completed' || progress.status === 'error' || progress.status === 'cancelled') {
      clearInterval(interval);
      res.write(`data: ${JSON.stringify({
        progress: progress.progress,
        message: progress.message,
        status: progress.status
      })}\n\n`);
      res.end();
    }
  }, 500);

  // Handle client disconnect
  req.on('close', () => {
    clearInterval(interval);
    res.end();
  });
});

/**
 * GET /download/:filename
 * Download converted/compressed file
 */
app.get('/download/:filename', (req, res) => {
  const { filename } = req.params;
  const filePath = getOutputPath(filename);

  if (!fileExists(filePath)) {
    return res.status(404).json({
      success: false,
      error: 'File not found'
    });
  }

  // Set headers for file download
  res.download(filePath, filename, (err) => {
    if (err) {
      console.error('Download error:', err);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          error: 'Error downloading file'
        });
      }
    }
  });
});

/**
 * POST /cancel/:jobId
 * Cancel a conversion job
 */
app.post('/cancel/:jobId', (req, res) => {
  const { jobId } = req.params;
  const cancelled = cancelJob(jobId);
  
  if (cancelled) {
    res.json({
      success: true,
      message: 'Conversion cancelled successfully'
    });
  } else {
    res.status(404).json({
      success: false,
      error: 'Job not found or already completed'
    });
  }
});

/**
 * GET /health
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'MediaConvert Pro Backend is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 MediaConvert Pro Backend running on http://localhost:${PORT}`);
  console.log(`📁 Upload directory: ${path.join(__dirname, 'uploads')}`);
  console.log(`📁 Output directory: ${path.join(__dirname, 'outputs')}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  POST   /convert/video-to-audio`);
  console.log(`  POST   /convert/audio-to-audio`);
  console.log(`  POST   /compress/video`);
  console.log(`  POST   /compress/image`);
  console.log(`  GET    /download/:filename`);
  console.log(`  GET    /progress/:jobId`);
  console.log(`  POST   /cancel/:jobId`);
  console.log(`  GET    /health\n`);
});

