# FamilyGuard - Application de Contrôle Parental

FamilyGuard est une application complète de contrôle parental gratuite conçue pour protéger les enfants en ligne tout en maintenant une équilibre sain entre supervision et liberté.

## Caractéristiques principales

### 👨‍👩‍👧‍👦 Gestion familiale
- Création de comptes famille
- Invitations avec codes QR scannables
- Gestion des rôles (parent, tuteur, enfant)
- Synchronisation temps réel des données

### 🛡️ Sécurité et contrôle
- Blocage d'applications
- Filtrage web intelligent
- Contrôle du temps d'écran
- Suivi de localisation
- Bouton SOS d'urgence
- Centre de sécurité unifié

### 📱 Expérience enfant
- Interface colorée et ludique
- Système de récompenses et XP
- Profils personnalisés avec avatars emoji
- Quiz éducatifs
- Assistant IA personnalisé
- Gestion des demandes de permission

### 📊 Rapports et analytics
- Rapports détaillés d'activité
- Statistiques de temps d'écran
- Historique de navigation
- Analyse comportementale

### 🤖 IA Intégrée
- Assistant parent pour conseils
- Assistant enfant pour apprentissage
- Recommandations personnalisées
- Analyse de contenu

## Stack technique

- **Frontend**: React 19 + TypeScript + Vite
- **Base de données**: Supabase (PostgreSQL)
- **Authentification**: Supabase Auth (Email/Mot de passe)
- **Mobile**: Capacitor pour Android native
- **PWA**: Progressive Web App pour tous les appareils
- **Styling**: CSS custom properties avec système de couleurs
- **Icons**: Lucide React

## Installation et déploiement

### Prérequis

- Node.js 16+
- npm 7+
- Compte Supabase (gratuit)

### Installation locale

```bash
# Cloner le repo
git clone https://github.com/yourusername/familyguard.git
cd familyguard

# Installer les dépendances
npm install

# Créer un fichier .env
cp .env.example .env

# Ajouter vos clés Supabase
VITE_SUPABASE_URL=votre_url
VITE_SUPABASE_ANON_KEY=votre_cle

# Démarrer le serveur dev
npm run dev

# Lancer les tests
npm run test

# Build pour production
npm run build
```

### Déploiement web

**Netlify (Recommandé)**
```bash
# Connectez-vous à Netlify
netlify init
netlify deploy
```

**Vercel**
```bash
# Connectez-vous à Vercel
npm i -g vercel
vercel
```

**Autres hébergeurs**
Voir [DEPLOYMENT.md](./DEPLOYMENT.md) pour plus d'options.

### Déploiement Android

**Via EAS (Recommandé)**
```bash
npm install -g eas-cli
eas login
./build-android.sh  # ou build-android.bat sur Windows
```

**Via PWA Builder**
1. Allez sur https://www.pwabuilder.com
2. Entrez l'URL du site déployé
3. Cliquez sur "Build" > "Android"
4. Téléchargez l'APK

Voir [BUILD_APK.md](./BUILD_APK.md) pour plus de détails.

## Configuration Supabase

1. Créez un projet sur [supabase.com](https://supabase.com)
2. Obtenez votre URL et clé API
3. Les migrations de base de données s'exécutent automatiquement
4. Configurez les variables d'authentification

## Architecture

```
src/
├── components/          # Composants réutilisables
│   ├── Layout.tsx      # Layout parent
│   └── ChildLayout.tsx # Layout enfant
├── contexts/           # React Contexts
│   └── AuthContext.tsx # Authentification et sessions
├── pages/              # Pages de l'application
│   ├── parent/         # Pages parent (dashboard, etc)
│   └── child/          # Pages enfant
├── lib/                # Utilitaires
│   └── supabase.ts     # Client Supabase
├── data/               # Données statiques
│   └── quizzes.ts      # Base de quizzes (162 combos)
└── App.tsx            # Routeur principal
```

## Sécurité

- Authentification sécurisée via Supabase Auth
- Row Level Security (RLS) sur toutes les tables
- Chiffrement des données sensibles
- Pas de données stockées localement
- CORS correctement configuré
- Validation côté client et serveur

## Features détaillées

### Système de roles
- **Parent principal**: Accès complet, gestion des autres comptes
- **Parent secondaire**: Accès complet sauf suppression de comptes
- **Tuteur**: Accès supervision et configuration limitée
- **Lecture seule**: Consultation uniquement
- **Enfant**: Profil limité avec demandes de permission

### Quizzes
- 162 quizzes complets (9 niveaux × 6 matières × 3 difficultés)
- Couvre tout le curriculum français
- Questions éducatives et adaptées à l'âge
- Système d'XP et de récompenses

### Localisation
- Suivi en temps réel
- Géofencing (zones de sécurité)
- Historique de localisation
- Alertes d'entrée/sortie de zones

## Contribution

Les contributions sont bienvenues ! Pour contribuer:

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## License

Ce projet est sous license MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## Support

- Documentation: [docs/](./docs/)
- Installation: [INSTALLATION.md](./INSTALLATION.md)
- Déploiement: [DEPLOYMENT.md](./DEPLOYMENT.md)
- Build APK: [BUILD_APK.md](./BUILD_APK.md)
- Issues: [GitHub Issues](https://github.com/yourusername/familyguard/issues)

## Roadmap

- [ ] Version iOS native
- [ ] Intégration avec services Google Family Link
- [ ] Parental controls avancés
- [ ] Monitoring réseau complet
- [ ] Support multi-langue (20+ langues)
- [ ] API publique pour intégrations tiers
- [ ] Support Google Play Store officiel

## FAQ

**Q: L'application est-elle vraiment gratuite?**
A: Oui, complètement gratuite, sans abonnement caché.

**Q: Comment ça fonctionne sans Internet?**
A: L'app est une PWA avec cache. Les données syncronisent quand la connexion revient.

**Q: Mes données sont-elles sécurisées?**
A: Oui, stockées sur Supabase avec chiffrement et RLS (Row Level Security).

**Q: Puis-je l'utiliser pour plusieurs enfants?**
A: Oui, gestion illimitée d'enfants et de parents.

**Q: Comment supprimer mon compte?**
A: Allez dans Paramètres > Supprimer le compte. Toutes les données seront supprimées.

## Remerciements

- React et l'écosystème
- Supabase pour la base de données
- Capacitor pour la mobilité
- Lucide pour les icônes
- Tous les contributeurs et utilisateurs

---

**FamilyGuard** - Protéger les enfants, responsabiliser les parents, 2024-2025
