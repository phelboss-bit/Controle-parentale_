@echo off
REM Script de build APK pour FamilyGuard (Windows)
REM Requiert: Node.js, npm, eas-cli

echo.
echo 🔨 Building FamilyGuard Android APK...
echo.

REM 1. Vérifier Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed
    exit /b 1
)

REM 2. Vérifier npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm is not installed
    exit /b 1
)

REM 3. Build web
echo 📦 Building web application...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Web build failed
    exit /b 1
)

REM 4. Synchroniser avec Capacitor
echo 🔄 Syncing with Capacitor...
call npx cap sync android
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Capacitor sync failed
    exit /b 1
)

REM 5. Vérifier EAS CLI
where eas >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo 📥 Installing EAS CLI globally...
    call npm install -g eas-cli
)

REM 6. Vérifier la connexion Expo
echo 🔐 Checking Expo login...
call eas whoami
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Not logged in to Expo. Run: eas login
    exit /b 1
)

REM 7. Build APK
echo 🏗️  Building Android APK with EAS...
call eas build --platform android --local

echo.
echo ✅ APK build complete!
echo 📱 Check the output directory for your APK file
echo.
pause
