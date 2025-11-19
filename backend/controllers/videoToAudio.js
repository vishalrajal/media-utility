import { convertVideoToAudio } from '../utils/ffmpeg.js';
import { getUploadPath, getOutputPath, generateUniqueFilename, deleteFile } from '../utils/fileHelper.js';
import { initProgress, completeJob, setError } from '../utils/progressTracker.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Controller for video to audio conversion
 */
export async function convertVideoToAudioController(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No video file provided'
      });
    }

    const { format = 'mp3', bitrate = 192 } = req.body;
    const supportedFormats = ['mp3', 'aac', 'wav', 'flac', 'ogg'];
    
    if (!supportedFormats.includes(format.toLowerCase())) {
      deleteFile(req.file.path);
      return res.status(400).json({
        success: false,
        error: `Unsupported output format. Supported formats: ${supportedFormats.join(', ')}`
      });
    }

    // Validate bitrate
    const bitrateNum = parseInt(bitrate);
    if (isNaN(bitrateNum) || bitrateNum < 32 || bitrateNum > 320) {
      deleteFile(req.file.path);
      return res.status(400).json({
        success: false,
        error: 'Bitrate must be between 32 and 320 kbps'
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
    convertVideoToAudio(
      req.file.path,
      outputPath,
      format.toLowerCase(),
      bitrateNum,
      jobId
    )
      .then(() => {
        completeJob(jobId, 'Video to audio conversion completed');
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
      message: 'Conversion started'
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

