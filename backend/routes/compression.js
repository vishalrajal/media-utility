import express from 'express';
import multer from 'multer';
import { compressVideoController } from '../controllers/compressVideo.js';
import { compressImageController } from '../controllers/compressImage.js';
import { getUploadPath } from '../utils/fileHelper.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = getUploadPath('');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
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
    cb(null, true);
  }
});

/**
 * POST /compress/video
 * Compress video file
 * Body: { preset: 'low'|'medium'|'high' }
 * File: video file
 */
router.post('/video', upload.single('file'), compressVideoController);

/**
 * POST /compress/image
 * Compress image file
 * Body: { quality: 1-100 }
 * File: image file (jpg, jpeg, png)
 */
router.post('/image', upload.single('file'), compressImageController);

export default router;

