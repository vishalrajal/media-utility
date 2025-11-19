import express from 'express';
import multer from 'multer';
import { convertVideoToAudioController } from '../controllers/videoToAudio.js';
import { convertVideoToVideoController } from '../controllers/videoToVideo.js';
import { convertAudioToAudioController } from '../controllers/audioToAudio.js';
import { getUploadPath } from '../utils/fileHelper.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = getUploadPath('');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Keep original filename, multer will handle it
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 * 1024 // 5GB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept all files, validation happens in controllers
    cb(null, true);
  }
});

/**
 * POST /convert/video-to-audio
 * Convert video file to audio format
 * Body: { format: 'mp3'|'aac'|'wav'|'flac'|'ogg', bitrate: 32-320 }
 * File: video file (mp4, mkv, mov, avi, flv)
 */
router.post('/video-to-audio', upload.single('file'), convertVideoToAudioController);

/**
 * POST /convert/video-to-video
 * Convert video file to another video format
 * Body: { format: 'mp4'|'mkv'|'avi'|'mov'|'webm', quality: 1-100 }
 * File: video file (mp4, mkv, mov, avi, flv, webm)
 */
router.post('/video-to-video', upload.single('file'), convertVideoToVideoController);

/**
 * POST /convert/audio-to-audio
 * Convert audio file to another audio format
 * Body: { format: 'mp3'|'aac'|'wav'|'flac'|'ogg', bitrate: 32-320 }
 * File: audio file (mp3, wav, aac, flac, ogg)
 */
router.post('/audio-to-audio', upload.single('file'), convertAudioToAudioController);

export default router;

