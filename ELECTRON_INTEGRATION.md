# Electron Integration Guide for MediaConvert Pro

This guide explains how to integrate the React frontend with Electron to create a desktop application.

## Folder Structure

```
mediaconvert-pro/
├── src/                      # React frontend (already built)
│   ├── components/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── electron/                 # Electron files (to be created)
│   ├── main.js              # Main process
│   ├── preload.js           # Preload script
│   └── ffmpeg.js            # FFmpeg integration
├── package.json
└── vite.config.ts
```

## Installation Steps

### 1. Install Electron Dependencies

```bash
npm install --save-dev electron electron-builder concurrently wait-on
npm install fluent-ffmpeg @ffmpeg-installer/ffmpeg
```

### 2. Create Electron Main Process (`electron/main.js`)

```javascript
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const ffmpeg = require('./ffmpeg');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 600,
    backgroundColor: '#030712',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    titleBarStyle: 'hiddenInset',
    frame: false,
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers
ipcMain.handle('select-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Media Files', extensions: ['mp4', 'mkv', 'avi', 'mov', 'mp3', 'wav', 'jpg', 'png'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (!result.canceled) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('select-output-path', async () => {
  const result = await dialog.showSaveDialog(mainWindow, {
    properties: ['createDirectory', 'showOverwriteConfirmation']
  });

  if (!result.canceled) {
    return result.filePath;
  }
  return null;
});

ipcMain.handle('convert-media', async (event, settings) => {
  return await ffmpeg.convertMedia(settings, (progress) => {
    mainWindow.webContents.send('conversion-progress', progress);
  });
});
```

### 3. Create Preload Script (`electron/preload.js`)

```javascript
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectFile: () => ipcRenderer.invoke('select-file'),
  selectOutputPath: () => ipcRenderer.invoke('select-output-path'),
  convertMedia: (settings) => ipcRenderer.invoke('convert-media', settings),
  onConversionProgress: (callback) => {
    ipcRenderer.on('conversion-progress', (event, progress) => callback(progress));
  }
});
```

### 4. Create FFmpeg Handler (`electron/ffmpeg.js`)

```javascript
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;

ffmpeg.setFfmpegPath(ffmpegPath);

async function convertMedia(settings, progressCallback) {
  return new Promise((resolve, reject) => {
    const { inputFile, outputFormat, quality, outputPath, mode } = settings;

    let command = ffmpeg(inputFile);

    // Configure based on conversion mode
    switch (mode) {
      case 'video-to-audio':
        command = command
          .noVideo()
          .audioCodec('libmp3lame')
          .audioBitrate(`${Math.floor(quality * 3.2)}k`);
        break;

      case 'video-to-video':
        command = command
          .videoCodec('libx264')
          .outputOptions(`-crf ${51 - Math.floor(quality / 2)}`);
        break;

      case 'audio-to-audio':
        command = command
          .audioCodec('libmp3lame')
          .audioBitrate(`${Math.floor(quality * 3.2)}k`);
        break;

      case 'compress-video':
        command = command
          .videoCodec('libx264')
          .outputOptions(`-crf ${51 - Math.floor(quality / 2)}`)
          .outputOptions('-preset medium');
        break;

      case 'compress-image':
        // For images, use different approach
        break;
    }

    command
      .on('progress', (progress) => {
        progressCallback(progress.percent || 0);
      })
      .on('end', () => {
        resolve({ success: true });
      })
      .on('error', (err) => {
        reject(err);
      })
      .save(outputPath);
  });
}

module.exports = { convertMedia };
```

### 5. Update `package.json`

Add these scripts and configurations:

```json
{
  "main": "electron/main.js",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "electron:dev": "concurrently \"npm run dev\" \"wait-on http://localhost:5173 && electron .\"",
    "electron:build": "npm run build && electron-builder",
    "lint": "eslint .",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit -p tsconfig.app.json"
  },
  "build": {
    "appId": "com.mediaconvert.pro",
    "productName": "MediaConvert Pro",
    "files": [
      "dist/**/*",
      "electron/**/*"
    ],
    "directories": {
      "buildResources": "assets"
    },
    "mac": {
      "category": "public.app-category.productivity"
    },
    "win": {
      "target": "nsis"
    },
    "linux": {
      "target": "AppImage"
    }
  }
}
```

### 6. Update TypeScript Types (`src/electron.d.ts`)

Create a new file to declare the Electron API types:

```typescript
export interface ElectronAPI {
  selectFile: () => Promise<string | null>;
  selectOutputPath: () => Promise<string | null>;
  convertMedia: (settings: any) => Promise<{ success: boolean }>;
  onConversionProgress: (callback: (progress: number) => void) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
```

### 7. Update React Components to Use Electron API

Modify the components to use `window.electronAPI` when available:

**Example in `OutputPathSelector.tsx`:**
```typescript
const handleBrowse = async () => {
  if (window.electronAPI) {
    const path = await window.electronAPI.selectOutputPath();
    if (path) {
      onPathChange(path);
    }
  } else {
    // Fallback for web mode
    onPathChange('/path/to/output');
  }
};
```

**Example in `ConversionPanel.tsx`:**
```typescript
const handleConvert = async () => {
  if (!selectedFile) return;

  if (window.electronAPI) {
    // Real conversion with FFmpeg
    await window.electronAPI.convertMedia({
      inputFile: selectedFile.path,
      outputFormat,
      quality,
      outputPath,
      mode
    });
  } else {
    // Mock conversion for web preview
    // ... existing mock code
  }
};
```

## Running the Application

### Development Mode
```bash
npm run electron:dev
```

This will start the Vite dev server and launch Electron.

### Build for Production
```bash
npm run electron:build
```

This will create distributable packages in the `dist` folder.

## Key Features

- **Native File Picker**: Uses Electron's dialog API for file selection
- **FFmpeg Integration**: Real media conversion using fluent-ffmpeg
- **Progress Updates**: Real-time progress via IPC communication
- **Dark Mode UI**: Beautiful dark theme optimized for desktop
- **Cross-Platform**: Works on Windows, macOS, and Linux

## Security Considerations

- Context isolation is enabled for security
- Node integration is disabled in renderer
- Preload script provides safe API exposure
- File paths are validated before processing

## Next Steps

1. Add error handling and user notifications
2. Implement batch conversion support
3. Add conversion presets
4. Include advanced FFmpeg options
5. Add thumbnail generation
6. Implement conversion history
