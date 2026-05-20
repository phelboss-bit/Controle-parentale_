# Guide de Déploiement FamilyGuard

## Déploiement Web

### Netlify (Recommandé)

1. Connectez-vous à [Netlify](https://netlify.com)
2. Cliquez sur "Add new site" > "Import an existing project"
3. Sélectionnez votre repo Git (GitHub, GitLab, Bitbucket)
4. Configuration de build :
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Variables d'environnement :
   ```
   VITE_SUPABASE_URL=votre_url_supabase
   VITE_SUPABASE_ANON_KEY=votre_cle_anon
   ```
6. Cliquez sur "Deploy"

### Vercel

1. Connectez-vous à [Vercel](https://vercel.com)
2. Cliquez sur "New Project"
3. Importez votre repo Git
4. Configurez les variables d'environnement Supabase
5. Cliquez sur "Deploy"

### Firebase Hosting

1. Installez Firebase CLI: `npm install -g firebase-tools`
2. Initialisez: `firebase init hosting`
3. Configurez le répertoire de sortie: `dist`
4. Déployez: `firebase deploy --only hosting`

## Déploiement Android

### Option 1: PWA Builder (Simplest)

1. Allez sur [PWABuilder](https://www.pwabuilder.com)
2. Entrez l'URL déployée de votre app
3. Cliquez sur "Build" > "Android"
4. Téléchargez l'APK généré
5. Hébérgez l'APK sur votre site pour le téléchargement

### Option 2: EAS (Expo)

```bash
npm install -g eas-cli
eas login
npm run build
eas build --platform android
```

### Option 3: Android Studio

1. Vérifiez que Java JDK 11+ est installé
2. Installez Android SDK 34+
3. `npx cap sync android`
4. Ouvrez `android/` dans Android Studio
5. Build > Build Bundle/APKs

## Configuration Supabase

### 1. Créer un projet Supabase

1. Allez sur [Supabase](https://supabase.com)
2. Créez un nouveau projet
3. Attendez l'initialisation de la base de données

### 2. Obtenir les clés API

- Allez dans Settings > API
- Copiez `VITE_SUPABASE_URL`
- Copiez `VITE_SUPABASE_ANON_KEY`

### 3. Configurer l'authentification

- Allez dans Authentication > Providers
- Activez "Email" (par défaut activé)
- Configurer les URLs de redirection:
  - Site URL: `https://your-domain.com`
  - Redirect URLs: `https://your-domain.com`

### 4. Exécuter les migrations

Les migrations de base de données sont automatiquement exécutées au premier accès.

## Hébergement de l'APK

### Sur votre site

1. Générez l'APK
2. Uploadez-le sur votre serveur web
3. Créez un lien de téléchargement:
```html
<a href="/files/familyguard.apk" download>Télécharger l'application</a>
```

### Sur un CDN

1. [AWS CloudFront](https://aws.amazon.com/cloudfront/)
2. [Cloudflare](https://www.cloudflare.com/)
3. [DigitalOcean Spaces](https://www.digitalocean.com/products/spaces/)

### Considérations de sécurité

- Signez l'APK avec une clé privée pour la production
- Hébergez l'APK sur HTTPS uniquement
- Configurez CORS correctement si servi depuis un autre domaine

## Maintenance

### Mises à jour web

1. Modifiez le code
2. `npm run build`
3. Committez et poussez vers votre repo
4. Netlify/Vercel se redéploiera automatiquement

### Mises à jour Android

1. Augmentez `versionCode` dans `android/app/build.gradle`
2. Augmentez `versionName` dans le même fichier
3. Générez un nouvel APK
4. Uploadez le nouvel APK
5. Notifiez les utilisateurs

## Monitoring

### Supabase Dashboard

- Allez dans votre projet Supabase
- Monitoring > Database Health
- Vérifiez les logs des edge functions

### Logs en temps réel

```bash
# Logs des edge functions
supabase functions logs

# Logs de la base de données
SELECT * FROM postgres.logs LIMIT 100;
```

## Problèmes courants

### "Cannot reach Supabase"
- Vérifiez que les variables d'environnement sont correctes
- Vérifiez votre connexion Internet
- Vérifiez que Supabase est actif (https://status.supabase.com)

### "Installation d'APK échouée"
- Assurez-vous que l'APK est signé
- Vérifiez que le fichier n'est pas corrompu
- Essayez une autre méthode d'installation

### "Erreur d'authentification"
- Vérifiez que `VITE_SUPABASE_ANON_KEY` est correct
- Vérifiez les redirect URLs dans Supabase
- Effacez le localStorage du navigateur

## Support

Pour plus d'aide:
1. Consultez la documentation: [Capacitor](https://capacitorjs.com/)
2. Consultez [Supabase Docs](https://supabase.com/docs)
3. Consultez les issues GitHub du projet
