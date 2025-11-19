import { compressVideo } from '../utils/ffmpeg.js';
import { getUploadPath, getOutputPath, generateUniqueFilename, deleteFile } from '../utils/fileHelper.js';
import { initProgress, completeJob, setError } from '../utils/progressTracker.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Controller for video compression
 */
export async function compressVideoController(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No video file provided'
      });
    }

    const { preset = 'medium' } = req.body;
    const supportedPresets = ['low', 'medium', 'high'];
    
    if (!supportedPresets.includes(preset.toLowerCase())) {
      deleteFile(req.file.path);
      return res.status(400).json({
        success: false,
        error: `Unsupported preset. Supported presets: ${supportedPresets.join(', ')}`
      });
    }

    // Generate job ID and output filename
    const jobId = uuidv4();
    const outputExtension = '.mp4';
    const outputFilename = generateUniqueFilename(req.file.originalname, outputExtension);
    const outputPath = getOutputPath(outputFilename);

    // Initialize progress tracking
    initProgress(jobId);

    // Start compression asynchronously
    compressVideo(
      req.file.path,
      outputPath,
      preset.toLowerCase(),
      jobId
    )
      .then(() => {
        completeJob(jobId, 'Video compression completed');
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
      message: 'Video compression started'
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

