@echo off
setlocal
set CSC_IDENTITY_AUTO_DISCOVERY=false
set SKIP_NOTARIZATION=true
set WIN_CSC_LINK=

echo ========================================
echo Building MediaConvert Pro Installer
echo ========================================
echo.

echo [0/2] Cleaning previous build...
if exist "release" (
    echo Closing any running instances...
    taskkill /F /IM "MediaConvert Pro.exe" >nul 2>&1
    timeout /t 2 /nobreak >nul 2>&1
)
echo.

echo [1/2] Building frontend...
call npm run build >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Frontend build failed!
    call npm run build
    exit /b %ERRORLEVEL%
)
echo [OK] Frontend build completed
echo.

echo [2/2] Building Electron installer...
echo (This may take a few minutes...)
echo Note: Code signing warnings can be ignored - they don't affect the build.
echo.

call npx electron-builder --win --x64 >build.log 2>&1
set BUILD_EXIT=%ERRORLEVEL%
type build.log | findstr /V /C:"ERROR: Cannot create symbolic link" /C:"darwin" /C:"libcrypto.dylib" /C:"libssl.dylib" /C:"Sub items Errors" /C:"Archives with Errors" /C:"retrying"
del build.log >nul 2>&1

if exist "release\*.exe" (
    echo.
    echo ========================================
    echo BUILD SUCCESSFUL!
    echo ========================================
    echo Output: release\
    echo.
) else (
    echo.
    echo ERROR: Build failed - installer not found
    exit /b 1
)

