#!/bin/bash

# Script de build APK pour FamilyGuard
# Requiert: Node.js, npm, eas-cli

set -e

echo "🔨 Building FamilyGuard Android APK..."

# 1. Vérifier les dépendances
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed"
    exit 1
fi

# 2. Build web
echo "📦 Building web application..."
npm run build

# 3. Synchroniser avec Capacitor
echo "🔄 Syncing with Capacitor..."
npx cap sync android

# 4. Vérifier EAS CLI
if ! command -v eas &> /dev/null; then
    echo "📥 Installing EAS CLI globally..."
    npm install -g eas-cli
fi

# 5. Vérifier la connexion Expo
echo "🔐 Checking Expo login..."
eas whoami || {
    echo "⚠️  Not logged in to Expo. Run: eas login"
    exit 1
}

# 6. Build APK
echo "🏗️  Building Android APK with EAS..."
eas build --platform android --local

echo "✅ APK build complete!"
echo "📱 Check the output directory for your APK file"
