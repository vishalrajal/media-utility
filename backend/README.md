# MediaConvert Pro Backend

A powerful Node.js backend server for media conversion and compression using FFmpeg and Sharp.

## Features

- ✅ Video to Audio Conversion (MP4, MKV, MOV, AVI, FLV → MP3, AAC, WAV, FLAC, OGG)
- ✅ Audio to Audio Conversion (Transcoding between audio formats)
- ✅ Video Compression (Low, Medium, High quality presets)
- ✅ Image Compression (JPG, PNG with adjustable quality)
- ✅ Real-time Progress Tracking (Server-Sent Events)
- ✅ Large File Support (up to 5GB)
- ✅ Automatic File Cleanup

## Prerequisites

Before running the backend, ensure you have:

1. **Node.js** (v18 or higher, LTS recommended)
2. **FFmpeg** installed on your system

### Installing FFmpeg

#### Windows
1. Download FFmpeg from [https://ffmpeg.org/download.html](https://ffmpeg.org/download.html)
2. Extract and add to PATH, or use:
   ```powershell
   choco install ffmpeg
   ```
   or
   ```powershell
   winget install ffmpeg
   ```

#### macOS
```bash
brew install ffmpeg
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install ffmpeg
```

### Verify FFmpeg Installation
```bash
ffmpeg -version
```

## Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. The server will automatically create `uploads/` and `outputs/` directories on first run.

## Configuration

Edit `.env` file to configure:

```env
PORT=5000
NODE_ENV=development
UPLOAD_DIR=./uploads
OUTPUT_DIR=./outputs
```

## Running the Server

```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### 1. Video to Audio Conversion

**POST** `/convert/video-to-audio`

Convert video files to audio format.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: Video file (MP4, MKV, MOV, AVI, FLV)
  - `format`: Output format (`mp3`, `aac`, `wav`, `flac`, `ogg`)
  - `bitrate`: Audio bitrate in kbps (32-320, default: 192)

**Response:**
```json
{
  "success": true,
  "jobId": "uuid-here",
  "downloadUrl": "/download/filename.mp3",
  "message": "Conversion started"
}
```

**Example (cURL):**
```bash
curl -X POST http://localhost:5000/convert/video-to-audio \
  -F "file=@video.mp4" \
  -F "format=mp3" \
  -F "bitrate=192"
```

### 2. Audio to Audio Conversion

**POST** `/convert/audio-to-audio`

Convert audio files to another audio format.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: Audio file (MP3, WAV, AAC, FLAC, OGG)
  - `format`: Output format (`mp3`, `aac`, `wav`, `flac`, `ogg`)
  - `bitrate`: Audio bitrate in kbps (32-320, default: 192)

**Response:**
```json
{
  "success": true,
  "jobId": "uuid-here",
  "downloadUrl": "/download/filename.mp3",
  "message": "Audio conversion started"
}
```

### 3. Video Compression

**POST** `/compress/video`

Compress video files with quality presets.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: Video file
  - `preset`: Compression preset (`low`, `medium`, `high`)

**Response:**
```json
{
  "success": true,
  "jobId": "uuid-here",
  "downloadUrl": "/download/filename.mp4",
  "message": "Video compression started"
}
```

**Preset Details:**
- `low`: Small file size, lower quality (CRF 28, fast encoding)
- `medium`: Balanced size and quality (CRF 23, medium encoding)
- `high`: Better quality, larger file (CRF 18, slow encoding)

### 4. Image Compression

**POST** `/compress/image`

Compress image files with adjustable quality.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: Image file (JPG, JPEG, PNG)
  - `quality`: Quality percentage (1-100, default: 80)

**Response:**
```json
{
  "success": true,
  "jobId": "uuid-here",
  "downloadUrl": "/download/filename.jpg",
  "message": "Image compression started"
}
```

### 5. Progress Tracking

**GET** `/progress/:jobId`

Get real-time progress updates using Server-Sent Events (SSE).

**Request:**
- Method: `GET`
- URL: `/progress/{jobId}` (from conversion/compression response)

**Response (SSE Stream):**
```
data: {"progress": 45, "message": "Converting audio...", "status": "processing"}

data: {"progress": 100, "message": "Conversion completed", "status": "completed"}
```

**Example (JavaScript):**
```javascript
const eventSource = new EventSource(`http://localhost:5000/progress/${jobId}`);
eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log(`Progress: ${data.progress}% - ${data.message}`);
  
  if (data.status === 'completed' || data.status === 'error') {
    eventSource.close();
  }
};
```

### 6. Download File

**GET** `/download/:filename`

Download converted/compressed file.

**Request:**
- Method: `GET`
- URL: `/download/{filename}` (from conversion/compression response)

**Response:**
- File download

### 7. Health Check

**GET** `/health`

Check if server is running.

**Response:**
```json
{
  "success": true,
  "message": "MediaConvert Pro Backend is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Error Handling

All endpoints return errors in the following format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

**Common Error Codes:**
- `400`: Bad Request (invalid format, missing file, invalid parameters)
- `404`: Not Found (file not found, route not found)
- `500`: Internal Server Error (FFmpeg failure, server error)

## Project Structure

```
backend/
├── server.js                 # Main server file
├── package.json              # Dependencies
├── .env                      # Environment variables
├── routes/
│   ├── conversion.js        # Conversion routes
│   └── compression.js       # Compression routes
├── controllers/
│   ├── videoToAudio.js      # Video to audio controller
│   ├── audioToAudio.js      # Audio to audio controller
│   ├── compressVideo.js     # Video compression controller
│   └── compressImage.js     # Image compression controller
├── utils/
│   ├── ffmpeg.js            # FFmpeg wrapper functions
│   ├── fileHelper.js        # File management utilities
│   └── progressTracker.js   # Progress tracking system
├── uploads/                 # Temporary upload directory (auto-created)
└── outputs/                 # Output files directory (auto-created)
```

## Testing

### Test Video to Audio Conversion

```bash
curl -X POST http://localhost:5000/convert/video-to-audio \
  -F "file=@test-video.mp4" \
  -F "format=mp3" \
  -F "bitrate=192"
```

### Test Progress Tracking

1. Start a conversion and get `jobId`
2. Open browser console and run:
   ```javascript
   const es = new EventSource('http://localhost:5000/progress/YOUR_JOB_ID');
   es.onmessage = e => console.log(JSON.parse(e.data));
   ```

## Troubleshooting

### FFmpeg Not Found

If you get "FFmpeg not found" errors:

1. Verify FFmpeg is installed: `ffmpeg -version`
2. If FFmpeg is in a custom location, edit `backend/utils/ffmpeg.js`:
   ```javascript
   ffmpeg.setFfmpegPath('/path/to/ffmpeg');
   ffmpeg.setFfprobePath('/path/to/ffprobe');
   ```

### Port Already in Use

If port 5000 is already in use:

1. Change `PORT` in `.env` file
2. Or kill the process using port 5000:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # macOS/Linux
   lsof -ti:5000 | xargs kill
   ```

### Large File Upload Issues

- Default limit is 5GB
- Adjust in `routes/conversion.js` and `routes/compression.js`:
  ```javascript
  limits: {
    fileSize: 10 * 1024 * 1024 * 1024 // 10GB
  }
  ```

## Dependencies

- **express**: Web framework
- **fluent-ffmpeg**: FFmpeg wrapper for Node.js
- **multer**: File upload middleware
- **sharp**: Image processing library
- **cors**: Cross-Origin Resource Sharing
- **dotenv**: Environment variable management
- **uuid**: Unique ID generation

## License

ISC

## Support

For issues or questions, please check:
- FFmpeg documentation: https://ffmpeg.org/documentation.html
- Sharp documentation: https://sharp.pixelplumbing.com/

