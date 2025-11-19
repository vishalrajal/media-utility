import sharp from 'sharp';
import { getUploadPath, getOutputPath, generateUniqueFilename, deleteFile, getFileExtension } from '../utils/fileHelper.js';
import { initProgress, completeJob, setError, updateProgress } from '../utils/progressTracker.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Controller for image compression
 */
export async function compressImageController(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided'
      });
    }

    const { quality = 80 } = req.body;
    const qualityNum = parseInt(quality);
    
    if (isNaN(qualityNum) || qualityNum < 1 || qualityNum > 100) {
      deleteFile(req.file.path);
      return res.status(400).json({
        success: false,
        error: 'Quality must be between 1 and 100'
      });
    }

    const inputExtension = getFileExtension(req.file.originalname);
    const supportedFormats = ['.jpg', '.jpeg', '.png'];
    
    if (!supportedFormats.includes(inputExtension.toLowerCase())) {
      deleteFile(req.file.path);
      return res.status(400).json({
        success: false,
        error: `Unsupported image format. Supported formats: ${supportedFormats.join(', ')}`
      });
    }

    // Generate job ID and output filename (same format as input)
    const jobId = uuidv4();
    const outputFilename = generateUniqueFilename(req.file.originalname, inputExtension);
    const outputPath = getOutputPath(outputFilename);

    // Initialize progress tracking
    initProgress(jobId);

    // Start compression asynchronously
    compressImageAsync(
      req.file.path,
      outputPath,
      inputExtension.toLowerCase(),
      qualityNum,
      jobId
    )
      .then(() => {
        completeJob(jobId, 'Image compression completed');
        // Clean up input file after successful compression
        deleteFile(req.file.path);
      })
      .catch((error) => {
        console.error('Compression error:', error);
        setError(jobId, error.message || 'Compression failed');
        // Clean up files on error
        deleteFile(req.file.path);
        deleteFile(outputPath);
      });

    // Return job ID immediately
    res.json({
      success: true,
      jobId,
      downloadUrl: `/download/${outputFilename}`,
      message: 'Image compression started'
    });

  } catch (error) {
    console.error('Controller error:', error);
    if (req.file) {
      deleteFile(req.file.path);
    }
    res.status(500).json({
      success: false,
      error: 'Internal server error: ' + error.message
    });
  }
}

/**
 * Async image compression using Sharp
 */
async function compressImageAsync(inputPath, outputPath, format, quality, jobId) {
  try {
    updateProgress(jobId, 10, 'Starting image compression...');
    
    let sharpInstance = sharp(inputPath);
    
    // Configure based on format - optimized for speed
    if (format === '.png') {
      sharpInstance = sharpInstance.png({ 
        quality: quality,
        compressionLevel: 6,  // Reduced from 9 to 6 for faster compression (still good quality)
        effort: 6              // Balance between speed and compression (1-10, lower is faster)
      });
    } else if (format === '.jpg' || format === '.jpeg') {
      sharpInstance = sharpInstance.jpeg({ 
        quality: quality,
        mozjpeg: false,        // Disable mozjpeg for faster processing (uses libjpeg-turbo)
        trellisQuantisation: false,  // Disable for speed
        overshootDeringing: false,   // Disable for speed
        optimizeScans: false         // Disable for speed
      });
    }
    
    updateProgress(jobId, 50, 'Compressing image...');
    
    await sharpInstance.toFile(outputPath);
    
    updateProgress(jobId, 100, 'Image compression completed');
    return outputPath;
  } catch (error) {
    throw new Error(`Image compression failed: ${error.message}`);
  }
}

