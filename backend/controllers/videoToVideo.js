import { convertVideoToVideo } from '../utils/ffmpeg.js';
import { getUploadPath, getOutputPath, generateUniqueFilename, deleteFile } from '../utils/fileHelper.js';
import { initProgress, completeJob, setError } from '../utils/progressTracker.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Controller for video to video conversion
 */
export async function convertVideoToVideoController(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No video file provided'
      });
    }

    const { format = 'mp4', quality = 75 } = req.body;
    const supportedFormats = ['mp4', 'mkv', 'avi', 'mov', 'webm'];
    
    if (!supportedFormats.includes(format.toLowerCase())) {
      deleteFile(req.file.path);
      return res.status(400).json({
        success: false,
        error: `Unsupported output format. Supported formats: ${supportedFormats.join(', ')}`
      });
    }

    // Validate quality (1-100)
    const qualityNum = parseInt(quality);
    if (isNaN(qualityNum) || qualityNum < 1 || qualityNum > 100) {
      deleteFile(req.file.path);
      return res.status(400).json({
        success: false,
        error: 'Quality must be between 1 and 100'
      });
    }

    // Generate job ID and output filename
    const jobId = uuidv4();
    const outputExtension = `.${format}`;
    const outputFilename = generateUniqueFilename(req.file.originalname, outputExtension);
    const outputPath = getOutputPath(outputFilename);

    // Initialize progress tracking
    initProgress(jobId);

    // Start conversion asynchronously
    convertVideoToVideo(
      req.file.path,
      outputPath,
      format.toLowerCase(),
      qualityNum,
      jobId
    )
      .then(() => {
        completeJob(jobId, 'Video to video conversion completed');
        // Clean up input file after successful conversion
        deleteFile(req.file.path);
      })
      .catch((error) => {
        console.error('Conversion error:', error);
        setError(jobId, error.message || 'Conversion failed');
        // Clean up files on error
        deleteFile(req.file.path);
        deleteFile(outputPath);
      });

    // Return job ID immediately
    res.json({
      success: true,
      jobId,
      downloadUrl: `/download/${outputFilename}`,
      message: 'Video conversion started'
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

