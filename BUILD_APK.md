# Guide de construction de l'APK FamilyGuard

## Option 1 : Utiliser EAS (Recommandé - Sans installation locale)

### Étapes :

1. Installez EAS CLI globalement :
```bash
npm install -g eas-cli
```

2. Connectez-vous à Expo :
```bash
eas login
```

3. Créez un compte Expo gratuit sur https://expo.dev

4. Initialisez le projet :
```bash
eas build --platform android --local
```

5. Suivez les instructions pour créer votre APK

## Option 2 : Utiliser Android Studio (Recommandé si vous avez Java installé)

### Prérequis :
- Java JDK 11+
- Android Studio avec Android SDK 34+

### Étapes :

1. Buildez le web :
```bash
npm run build
```

2. Synchronisez avec Android :
```bash
npx cap sync android
```

3. Ouvrez le projet Android dans Android Studio :
```bash
cd android
```

4. Dans Android Studio :
   - Cliquez sur "Build" > "Build Bundle(s) / APK(s)" > "Build APK(s)"
   - Attendez la compilation
   - L'APK sera généré dans : `android/app/build/outputs/apk/release/`

## Option 3 : Utiliser PWA Builder (Simplest)

1. Visitez https://www.pwabuilder.com
2. Entrez l'URL de votre site
3. Cliquez sur "Build" > "Android APK"
4. Téléchargez l'APK généré

## Installation sur Android

### Via fichier APK :
1. Téléchargez l'APK
2. Ouvrez l'APK sur votre téléphone Android
3. Acceptez l'installation depuis sources inconnues
4. L'application s'installera

### Via Google Play Store :
1. Créez un compte Google Play Developer
2. Uploadez l'APK
3. Soumettez pour révision

## Configuration Capacitor

Le projet utilise Capacitor 5 pour transformer la web app en application native.

- Configuration : `capacitor.config.ts`
- Manifest Android : `android/app/src/main/AndroidManifest.xml`
- Build Gradle : `android/app/build.gradle`

## Variables d'environnement

Assurez-vous que les variables Supabase sont correctement configurées dans `.env` :
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Notes de sécurité

- L'APK doit être signé avec une clé privée pour la production
- Le manifest Android configure les permissions nécessaires
- Toutes les données sont stockées sur Supabase (sécurisé)
- Pas d'installation de Python, Node ou autre toolkit local requis
