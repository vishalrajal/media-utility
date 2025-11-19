import { app, BrowserWindow, ipcMain } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { spawn } from 'child_process';
import { existsSync } from 'fs';
import { platform } from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Determine if we're in development or production
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

// Keep a global reference of the window object
let mainWindow;
let backendProcess = null;

// Backend server path - adjust based on dev/prod
// In production, backend is in extraResources
function getBackendPath() {
  if (isDev) {
    return {
      path: join(__dirname, '..', 'backend', 'server.js'),
      dir: join(__dirname, '..', 'backend')
    };
  } else {
    // In production, extraResources are in resources folder
    const resourcesPath = process.resourcesPath || join(app.getAppPath(), '..', '..', 'resources');
    return {
      path: join(resourcesPath, 'backend', 'server.js'),
      dir: join(resourcesPath, 'backend')
    };
  }
}

function createWindow() {
  const iconPath = join(__dirname, '..', 'assets', 'icon.png');
  const windowOptions = {
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, 'preload.js'),
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
  };
  
  // Only set icon if it exists
  if (existsSync(iconPath)) {
    windowOptions.icon = iconPath;
  }
  
  mainWindow = new BrowserWindow(windowOptions);

  // Only enable DevTools in development
  // In production, DevTools are disabled for a cleaner experience
  // To enable DevTools in production for debugging, uncomment the line below:
  // if (!isDev) mainWindow.webContents.openDevTools();

  // Handle page load errors (only log in dev mode)
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    if (isDev) {
      console.error('Page failed to load:', {
        errorCode,
        errorDescription,
        validatedURL
      });
    }
  });

  // Start backend server
  startBackendServer();

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // In production, files are packaged in app.asar
    // app.getAppPath() returns the path to the app directory (or app.asar in packaged apps)
    // loadFile() automatically handles asar archives
    const appPath = app.getAppPath();
    const indexPath = join(appPath, 'dist', 'index.html');
    
    // Silently load the file in production (no console logs)
    mainWindow.loadFile(indexPath).catch((error) => {
      // Only log errors in development, or show user-friendly error in production
      if (isDev) {
        console.error('Failed to load index.html:', error);
        console.error('Trying alternative path resolution...');
      }
      
      // Fallback: try using __dirname (relative to electron folder)
      const fallbackPath = join(__dirname, '..', 'dist', 'index.html');
      if (isDev) {
        console.log('Trying fallback path:', fallbackPath);
      }
      
      mainWindow.loadFile(fallbackPath).catch((fallbackError) => {
        if (isDev) {
          console.error('Fallback also failed:', fallbackError);
        }
        // Show user-friendly error
        mainWindow.webContents.once('did-finish-load', () => {
          mainWindow.webContents.executeJavaScript(`
            document.body.innerHTML = '<div style="padding: 40px; color: #fff; font-family: Arial, sans-serif; background: #1a1a1a; height: 100vh; display: flex; align-items: center; justify-content: center;">
              <div style="text-align: center;">
                <h1 style="color: #ff4444;">Error Loading Application</h1>
                <p>Failed to load the application files.</p>
                <p style="color: #888; font-size: 12px;">Please restart the application.</p>
              </div>
            </div>';
          `);
        });
      });
    });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function startBackendServer() {
  const { path: backendPath, dir: backendDir } = getBackendPath();
  
  // Check if backend exists
  if (!existsSync(backendPath)) {
    if (isDev) {
      console.error('Backend server not found at:', backendPath);
      console.error('Tried paths:', {
        backendPath,
        backendDir,
        isDev,
        appPath: app.getAppPath(),
        resourcesPath: process.resourcesPath,
      });
    }
    return;
  }

  // Use system node (users need Node.js installed)
  // TODO: Could bundle node or use pkg for standalone backend
  const nodeCommand = 'node';

  // Configure spawn options based on environment
  const spawnOptions = {
    cwd: backendDir,
    env: {
      ...process.env,
      NODE_ENV: isDev ? 'development' : 'production',
      PORT: '5000',
    },
  };

  // In production, hide the console window and redirect output
  if (!isDev) {
    // Hide console window on Windows
    if (platform() === 'win32') {
      spawnOptions.windowsHide = true;
      spawnOptions.detached = false;
    }
    
    // Redirect output - use 'ignore' to hide all output (no CMD window)
    // This is simpler and more reliable than file logging
    spawnOptions.stdio = 'ignore';
  } else {
    // In development, show output for debugging
    spawnOptions.stdio = 'inherit';
    spawnOptions.shell = true;
  }

  // Start backend server
  backendProcess = spawn(nodeCommand, [backendPath], spawnOptions);

  backendProcess.on('error', (error) => {
    if (isDev) {
      console.error('Failed to start backend server:', error);
    }
    // Show error in main window if possible
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('backend-error', error.message);
    }
  });

  backendProcess.on('exit', (code) => {
    if (code !== 0 && code !== null && isDev) {
      console.error(`Backend server exited with code ${code}`);
    }
  });

  // Log backend start (only in dev)
  if (isDev) {
    console.log('Backend server started on port 5000');
  }
}

function stopBackendServer() {
  if (backendProcess) {
    backendProcess.kill();
    backendProcess = null;
  }
}

// App event handlers
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  stopBackendServer();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  stopBackendServer();
});

// IPC handlers for Electron-specific features
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('get-platform', () => {
  return process.platform;
});

