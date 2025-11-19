# Electron Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
cd backend
npm install
cd ..
```

### 2. Development Mode

Run the app in development mode (with hot reload):

```bash
npm run electron:dev
```

This will:
- Start the Vite dev server on port 5173
- Start the backend server on port 5000
- Launch Electron window

### 3. Build for Production

#### Create unpacked build (for testing):
```bash
npm run electron:pack
```

#### Create installer/package:
```bash
npm run electron:build
```

Output will be in the `release/` directory.

## Project Structure

```
project/
├── electron/
│   ├── main.js          # Main Electron process
│   └── preload.js       # Preload script (security)
├── backend/             # Backend server (bundled with app)
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   └── utils/
├── src/                 # React frontend
└── dist/                # Built frontend (created on build)
```

## How It Works

1. **Electron Main Process** (`electron/main.js`):
   - Creates the browser window
   - Starts the backend server automatically
   - Handles app lifecycle events

2. **Backend Server**:
   - Runs locally on `http://localhost:5000`
   - Handles all media conversion operations
   - Uses FFmpeg for conversions

3. **Frontend**:
   - React app running in Electron's renderer process
   - Communicates with backend via HTTP API
   - Uses Server-Sent Events for progress tracking

## Building for Different Platforms

### Windows
```bash
npm run electron:build
# Creates: release/MediaConvert Pro Setup x.x.x.exe
```

### macOS
```bash
npm run electron:build
# Creates: release/MediaConvert Pro-x.x.x.dmg
```

### Linux
```bash
npm run electron:build
# Creates: release/MediaConvert Pro-x.x.x.AppImage
```

## Important Notes

1. **FFmpeg Requirement**: Users must have FFmpeg installed on their system. The app doesn't bundle FFmpeg.

2. **Backend Bundling**: The backend is included in the Electron app, so users don't need to install Node.js separately.

3. **Port Conflicts**: If port 5000 is already in use, the backend will fail to start. Check the console for errors.

4. **File Permissions**: On macOS/Linux, you may need to grant file access permissions to the app.

## Troubleshooting

### Backend Not Starting
- Check console for errors
- Verify backend files are included in build
- Check if port 5000 is available

### FFmpeg Not Found
- Users must install FFmpeg separately
- Add FFmpeg to system PATH
- Restart app after installing FFmpeg

### Build Fails
- Ensure all dependencies are installed
- Check Node.js version (v18+)
- Clear `node_modules` and reinstall

## Development Tips

1. **Hot Reload**: Frontend changes reload automatically in dev mode
2. **DevTools**: Press `Ctrl+Shift+I` (Windows/Linux) or `Cmd+Option+I` (Mac) to open DevTools
3. **Backend Logs**: Check the terminal where you ran `electron:dev` for backend logs
4. **Restart Backend**: If backend changes, restart the Electron app

## Distribution

After building, you can distribute:
- **Windows**: The `.exe` installer
- **macOS**: The `.dmg` file
- **Linux**: The `.AppImage` file

Users need to:
1. Install FFmpeg on their system
2. Run the installer/package
3. Launch the app

The backend server starts automatically when the app launches.

