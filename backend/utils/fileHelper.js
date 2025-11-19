import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate a unique filename with extension
 */
export function generateUniqueFilename(originalName, extension) {
  const timestamp = Date.now();
  const randomId = uuidv4().substring(0, 8);
  const baseName = path.parse(originalName).name;
  return `${baseName}_${timestamp}_${randomId}${extension}`;
}

/**
 * Ensure directory exists, create if not
 */
export function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Get full path for upload directory
 */
export function getUploadPath(filename) {
  const uploadDir = path.join(__dirname, '..', 'uploads');
  ensureDirectoryExists(uploadDir);
  return path.join(uploadDir, filename);
}

/**
 * Get full path for output directory
 */
export function getOutputPath(filename) {
  const outputDir = path.join(__dirname, '..', 'outputs');
  ensureDirectoryExists(outputDir);
  return path.join(outputDir, filename);
}

/**
 * Delete a file safely
 */
export function deleteFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error deleting file ${filePath}:`, error.message);
    return false;
  }
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename) {
  return path.extname(filename).toLowerCase();
}

/**
 * Check if file exists
 */
export function fileExists(filePath) {
  return fs.existsSync(filePath);
}

/**
 * Get file size in bytes
 */
export function getFileSize(filePath) {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch (error) {
    return 0;
  }
}

