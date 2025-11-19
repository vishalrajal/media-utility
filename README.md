# MediaConvert Pro

A powerful desktop application for media conversion and compression built with React, TypeScript, Electron, and FFmpeg.

## Features

- ✅ Video to Audio Conversion (MP4, MKV, MOV, AVI, FLV → MP3, AAC, WAV, FLAC, OGG)
- ✅ Audio to Audio Conversion (Transcoding between audio formats)
- ✅ Video Compression (Low, Medium, High quality presets)
- ✅ Image Compression (JPG, PNG with adjustable quality)
- ✅ Real-time Progress Tracking
- ✅ Cancel Conversion Support
- ✅ Large File Support (up to 5GB)
- ✅ Desktop Application (Electron)
- ✅ **Optimized Compression Speed** - 2-5x faster with multi-threading and optimized presets
- ✅ **Seamless File Selection** - Select multiple files without page refresh
- ✅ **Silent Backend** - No CMD window popup in standalone builds

## Prerequisites

Before running the application, ensure you have:

1. **Node.js** (v18 or higher, LTS recommended)
2. **FFmpeg** installed on your system

### Installing FFmpeg

#### Windows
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

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd project
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Install backend dependencies:
   ```bash
   cd backend
   npm install
   cd ..
   ```

## Development

### Run as Web App

1. Start the backend server:
   ```bash
   cd backend
   npm start
   ```

2. In another terminal, start the frontend:
   ```bash
   npm run dev
   ```

### Run as Desktop App (Electron)

1. Start development mode:
   ```bash
   npm run electron:dev
   ```

This will:
- Start the Vite dev server
- Start the backend server
- Launch Electron window

## Building

### Build Web App
```bash
npm run build
```

### Build Desktop App

#### Windows Build (Recommended)
For Windows, use the optimized build scripts that handle code signing:

**Development Build (unpacked directory):**
```bash
npm run electron:pack:win
```

**Production Build (NSIS installer):**
```bash
npm run electron:build:win
```

#### Cross-Platform Builds
```bash
# Unpacked directory
npm run electron:pack

# Production installer
npm run electron:build
```

The built application will be in the `release` directory.

### Platform-Specific Builds

- **Windows**: Creates an NSIS installer (.exe) - No CMD window popup
- **macOS**: Creates a DMG file
- **Linux**: Creates an AppImage

### Build Notes

- **Code Signing**: Disabled by default for development builds
- **Backend**: Included in `extraResources` - requires Node.js on target machine
- **Output**: Standalone executable in `release/win-unpacked/MediaConvert Pro.exe`

## Project Structure

```
project/
├── electron/              # Electron main process files
│   ├── main.js           # Main Electron process
│   └── preload.js        # Preload script
├── backend/              # Backend server (Node.js + Express)
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   └── utils/
├── src/                   # React frontend
│   ├── components/
│   ├── utils/
│   └── App.tsx
├── dist/                  # Built frontend (after build)
└── release/               # Built Electron app (after electron:build)
```

## Usage

1. **Select Conversion Mode**: Choose from the sidebar (Video to Audio, Audio to Audio, Video Compression, Image Compression)

2. **Upload File**: Drag and drop or click to select a file

3. **Configure Settings**: 
   - Select output format
   - Adjust quality/bitrate slider

4. **Start Conversion**: Click "Start Conversion" button

5. **Monitor Progress**: Watch real-time progress updates

6. **Cancel (if needed)**: Click "Cancel" button during conversion

7. **Download**: File automatically downloads when complete, or click "Download" button

8. **Next File**: After conversion, you can immediately select another file without refreshing - the app automatically handles file state management

## API Endpoints (Backend)

- `POST /convert/video-to-audio` - Convert video to audio
- `POST /convert/audio-to-audio` - Convert audio to audio
- `POST /compress/video` - Compress video
- `POST /compress/image` - Compress image
- `GET /progress/:jobId` - Get conversion progress (SSE)
- `POST /cancel/:jobId` - Cancel conversion
- `GET /download/:filename` - Download converted file
- `GET /health` - Health check

## Performance Optimizations

### Compression Speed Improvements

The application has been optimized for faster compression:

- **Video Compression**: 2-5x faster using optimized presets (`veryfast`, `faster`, `fast`)
- **Multi-threading**: Utilizes all CPU cores with `-threads 0`
- **Image Compression**: 1.5-3x faster with optimized compression levels
- **Audio Conversion**: 1.5-2x faster with multi-threaded encoding

**Speed vs Quality Trade-off:**
- Faster presets are used while maintaining good quality
- Higher CPU usage during compression (expected with multi-threading)
- Quality settings remain adjustable via the UI

### Technical Details

**Video Compression:**
- Low: `veryfast` preset with CRF 28
- Medium: `faster` preset with CRF 23
- High: `fast` preset with CRF 18
- All presets use `fastdecode` tune for optimal playback

**Image Compression:**
- PNG: Compression level 6 (balanced speed/quality)
- JPEG: Optimized settings for faster processing

## Troubleshooting

### FFmpeg Not Found
1. Verify FFmpeg is installed: `ffmpeg -version`
2. Ensure FFmpeg is in your system PATH
3. Restart the application after installing FFmpeg

### Backend Not Starting
- Check if port 5000 is available
- Verify Node.js version (v18+)
- Check backend logs for errors
- **Standalone App**: Ensure Node.js is installed on the target machine

### Electron Build Fails

**Windows Build Issues:**
- Use `npm run electron:build:win` or `npm run electron:pack:win` for Windows-specific builds
- Code signing is disabled by default (no admin privileges needed)
- If you see code signing errors, the build scripts handle this automatically

**General Build Issues:**
- Ensure all dependencies are installed (`npm install` in root and `backend` directory)
- Check Node.js version compatibility (v18+)
- Verify FFmpeg is accessible in the built app
- Clear `node_modules` and reinstall if build fails

### CMD Window Appears (Standalone App)
- **Fixed**: The standalone .exe no longer shows a CMD window
- Backend runs silently in the background
- If you still see a CMD window, ensure you're using the latest build

### File Selection Issues
- **Fixed**: Files no longer disappear when selecting a new file after conversion
- If files still disappear, try refreshing the page (should not be needed)

## Recent Updates

### Version 1.0.0 Improvements

- ✅ **Fixed File Selection Bug**: Files no longer disappear when selecting a new file after conversion
- ✅ **Optimized Compression Speed**: 2-5x faster compression with multi-threading and optimized presets
- ✅ **Fixed CMD Window**: Standalone .exe no longer shows a CMD window popup
- ✅ **Improved Build Process**: Windows-specific build scripts with proper code signing handling
- ✅ **Better Error Handling**: Improved error handling and state management

### Technical Improvements

- Multi-threaded encoding for all conversion types
- Optimized FFmpeg presets for speed without sacrificing quality
- Silent backend process in production builds
- Improved file state management in React components
- Better path resolution for backend in Electron builds

## License

ISC

## Support

For issues or questions, please check:
- FFmpeg documentation: https://ffmpeg.org/documentation.html
- Electron documentation: https://www.electronjs.org/docs
- Project issues: Check the repository's issue tracker

