# MediaConvert Pro - Quick Start Guide

## ✅ Fixed Issues

1. **File Upload Reset**: Fixed - You can now upload multiple files without refreshing the page
2. **Desktop App**: Converted to Electron desktop application

## 🚀 Getting Started

### Prerequisites
- Node.js v18+ installed
- FFmpeg installed on your system

### Installation

1. **Install all dependencies:**
   ```bash
   npm install
   cd backend
   npm install
   cd ..
   ```

### Development

#### Option 1: Web App (Browser)
```bash
# Terminal 1: Start backend
cd backend
npm start

# Terminal 2: Start frontend
npm run dev
```
Open http://localhost:5173

#### Option 2: Desktop App (Electron)
```bash
npm run electron:dev
```
This automatically:
- Starts the Vite dev server
- Starts the backend server
- Launches Electron window

### Building Desktop App

```bash
# Create installer/package
npm run electron:build

# Or create unpacked build (for testing)
npm run electron:pack
```

Output will be in `release/` directory.

## 📝 Usage

1. **Select a file** - Drag & drop or click to browse
2. **Choose format & quality** - Configure your conversion settings
3. **Start conversion** - Click "Start Conversion"
4. **Monitor progress** - Watch real-time updates
5. **Cancel if needed** - Click "Cancel" button during conversion
6. **Download** - File downloads automatically when complete
7. **Next file** - File clears automatically, ready for next upload!

## 🎯 Key Features

- ✅ Multiple file uploads without page refresh
- ✅ Cancel conversion anytime
- ✅ Auto-clear file after conversion
- ✅ Real-time progress tracking
- ✅ Desktop application support
- ✅ Works offline (once backend is running)

## 🔧 Troubleshooting

### File upload not working after conversion?
- ✅ **FIXED**: File input now resets properly

### Backend not starting?
- Check if port 5000 is available
- Verify Node.js is installed
- Check backend logs in console

### FFmpeg errors?
- Ensure FFmpeg is installed: `ffmpeg -version`
- Add FFmpeg to system PATH
- Restart the app

## 📦 Distribution

After building with `npm run electron:build`:
- **Windows**: `release/MediaConvert Pro Setup x.x.x.exe`
- **macOS**: `release/MediaConvert Pro-x.x.x.dmg`
- **Linux**: `release/MediaConvert Pro-x.x.x.AppImage`

Users need:
1. Node.js installed (for backend)
2. FFmpeg installed
3. Run the installer

## 🎉 You're All Set!

The app is now a fully functional desktop application with:
- ✅ Fixed file upload issue
- ✅ Electron desktop support
- ✅ All conversion features working
- ✅ Cancel functionality
- ✅ Auto file clearing

Enjoy converting your media files! 🚀

