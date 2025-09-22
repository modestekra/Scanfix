# Guide Complet de Mise en Place - DocuArchive IA

## Table des Matières
1. [Présentation du Projet](#présentation-du-projet)
2. [Prérequis](#prérequis)
3. [Installation Initiale](#installation-initiale)
4. [Configuration de l'Environnement](#configuration-de-lenvironnement)
5. [Structure du Projet](#structure-du-projet)
6. [Fonctionnalités Implémentées](#fonctionnalités-implémentées)
7. [Lancement du Projet](#lancement-du-projet)
8. [Configuration Git](#configuration-git)
9. [Mise en Place de GitHub](#mise-en-place-de-github)
10. [Configuration CI/CD avec GitHub Actions](#configuration-cicd-avec-github-actions)
11. [Déploiement](#déploiement)
12. [Tests et Débogage](#tests-et-débogage)
13. [Améliorations Possibles](#améliorations-possibles)

---

## Présentation du Projet

**DocuArchive IA** est une plateforme web d'archivage intelligent de documents qui permet de :

- 📸 Importer des documents (images, PDF)
- 🔍 Extraire automatiquement le texte via OCR (Tesseract.js)
- 🧠 Classifier les documents avec IA (z-ai-web-dev-sdk)
- 🗂️ Catégoriser automatiquement les documents
- 🔎 Rechercher intelligemment dans les documents
- 📊 Visualiser des statistiques et analytics

### Technologies Utilisées
- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Prisma ORM, SQLite
- **IA**: z-ai-web-dev-sdk pour la classification
- **OCR**: Tesseract.js pour l'extraction de texte
- **Authentification**: NextAuth.js
- **Base de données**: SQLite avec Prisma

---

## Prérequis

Avant de commencer, assurez-vous d'avoir :

1. **Node.js** (version 18 ou supérieure)
2. **npm** ou **yarn**
3. **Git**
4. **Un compte GitHub**
5. **Un éditeur de code** (VS Code recommandé)
6. **Connaissances de base en**:
   - JavaScript/TypeScript
   - React/Next.js
   - Git et GitHub
   - Concepts de base CI/CD

---

## Installation Initiale

### 1. Cloner le Dépôt

```bash
git clone https://github.com/votre-username/docuarchive-ia.git
cd docuarchive-ia
```

### 2. Installer les Dépendances

```bash
npm install
```

### 3. Configurer la Base de Données

Le projet utilise SQLite avec Prisma. Créez un fichier `.env` à la racine :

```bash
# Copier le fichier d'exemple
cp .env.example .env
```

Éditez le fichier `.env` :

```env
# Base de données
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_SECRET="votre-secret-ici"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Générer la Base de Données

```bash
# Pousser le schéma Prisma
npm run db:push

# Générer le client Prisma
npm run db:generate
```

---

## Configuration de l'Environnement

### Variables d'Environnement

Créez un fichier `.env.local` pour les configurations locales :

```env
# Z-AI Web Dev SDK (si nécessaire)
ZAI_API_KEY="votre-clé-api-z-ai"

# Configuration du serveur
PORT=3000
NODE_ENV=development
```

### Configuration des Dossiers

Assurez-vous que les dossiers suivants existent :

```bash
mkdir -p uploads
mkdir -p prisma/migrations
```

---

## Structure du Projet

```
docuarchive-ia/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   ├── documents/
│   │   │   │   ├── upload/
│   │   │   │   ├── search/
│   │   │   │   ├── categories/
│   │   │   │   └── types/
│   │   │   └── health/
│   │   ├── auth/
│   │   │   └── signin/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   └── providers/
│   ├── hooks/
│   ├── lib/
│   │   ├── auth/
│   │   ├── db.ts
│   │   └── utils.ts
│   └── ...
├── prisma/
│   └── schema.prisma
├── uploads/
├── public/
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

### Explication des Dossiers Principaux

- **`src/app/`**: Structure App Router de Next.js 15
  - **`api/`**: Routes API pour l'authentification, les documents, etc.
  - **`auth/`**: Pages d'authentification
- **`src/components/ui/`**: Composants UI shadcn/ui
- **`src/components/providers/`**: Fournisseurs de contexte (SessionProvider)
- **`src/lib/`**: Bibliothèques utilitaires et configurations
- **`prisma/`**: Schéma de base de données et migrations
- **`uploads/`**: Fichiers téléchargés par les utilisateurs

---

## Fonctionnalités Implémentées

### 1. Téléchargement de Documents
- Support des images (JPG, PNG, GIF, WebP) et PDF
- Interface drag & drop moderne
- Progression de téléchargement en temps réel
- Validation des types de fichiers

### 2. OCR (Reconnaissance Optique de Caractères)
- Extraction de texte des images avec Tesseract.js
- Support de l'anglais (extensible à d'autres langues)
- Stockage du texte extrait en base de données

### 3. Classification IA
- Classification automatique des documents par type :
  - Factures
  - Contrats
  - Reçus
  - Cartes d'identité
  - Lettres
  - Formulaires
  - Rapports
- Catégorisation automatique :
  - Financier
  - Légal
  - Personnel
  - Business
  - Officiel

### 4. Recherche Intelligente
- Recherche par nom de fichier
- Recherche dans le contenu extrait (OCR)
- Recherche par type de document
- Recherche par catégorie
- Pagination des résultats

### 5. Interface Utilisateur
- Dashboard moderne avec shadcn/ui
- Design responsive
- Onglets pour différentes sections (Téléchargement, Documents, Analytiques)
- Cartes de documents avec aperçu
- Statistiques et analytics
- Filtres avancés

### 6. Authentification
- NextAuth.js pour la gestion des sessions
- Page de connexion personnalisée
- Système de démo (création automatique d'utilisateurs)

---

## Lancement du Projet

### 1. Démarrer le Serveur de Développement

```bash
npm run dev
```

Le serveur démarrera sur `http://localhost:3000`

### 2. Vérifier le Fonctionnement

1. **Accédez à l'application** : `http://localhost:3000`
2. **Testez l'authentification** :
   - Vous serez redirigé vers la page de connexion
   - Entrez n'importe quel email et mot de passe pour la démo
3. **Testez le téléchargement de documents** :
   - Allez dans l'onglet "Téléchargement"
   - Glissez-déposez une image ou cliquez pour sélectionner
   - Attendez le traitement OCR et IA
4. **Testez la recherche** :
   - Allez dans l'onglet "Documents"
   - Utilisez la barre de recherche
   - Vérifiez les filtres

### 3. Vérifier les Logs

```bash
# Voir les logs du serveur
tail -f dev.log
```

---

## Configuration Git

### 1. Initialiser Git (si non déjà fait)

```bash
git init
git add .
git commit -m "Initial commit: DocuArchive IA setup"
```

### 2. Créer un .gitignore

Le fichier `.gitignore` est déjà configuré avec :
- Dependencies (`node_modules/`)
- Build outputs (`.next/`, `dist/`)
- Environment variables (`.env*`)
- Database files (`*.db`, `*.sqlite`)
- Uploads (`uploads/`)
- OS files (`.DS_Store`, `Thumbs.db`)

### 3. Configurer Git

```bash
git config user.name "Votre Nom"
git config user.email "votre.email@example.com"
```

---

## Mise en Place de GitHub

### 1. Créer le Dépôt GitHub

1. Allez sur [GitHub](https://github.com)
2. Cliquez sur "New repository"
3. Remplissez les informations :
   - **Repository name**: `docuarchive-ia`
   - **Description**: `AI-powered document archiving platform`
   - **Public/Private**: Choisissez selon vos besoins
   - **Initialize with README**: Cochez cette case
   - **Add .gitignore**: Choisissez `Node`
   - **Add license**: Choisissez `MIT`

### 2. Lier le Dépôt Local à GitHub

```bash
git remote add origin https://github.com/votre-username/docuarchive-ia.git
git branch -M main
git push -u origin main
```

### 3. Créer les Branches Principales

```bash
# Créer et basculer sur la branche de développement
git checkout -b develop

# Pousser la branche develop
git push -u origin develop

# Revenir sur main
git checkout main
```

### 4. Configurer GitHub Pages (Optionnel)

Pour déployer la documentation :

1. Allez dans `Settings` > `Pages`
2. Choisissez la branche `main` et le dossier `/docs`
3. Votre site sera disponible à `https://votre-username.github.io/docuarchive-ia`

---

## Configuration CI/CD avec GitHub Actions

### 1. Créer le Workflow CI/CD

Créez le dossier et le fichier :

```bash
mkdir -p .github/workflows
touch .github/workflows/ci-cd.yml
```

### 2. Configuration du Workflow

Éditez `.github/workflows/ci-cd.yml` :

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

env:
  NODE_VERSION: '18'
  DATABASE_URL: 'file:./dev.db'

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4

    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Run linter
      run: npm run lint

    - name: Build application
      run: npm run build

    - name: Run type check
      run: npx tsc --noEmit

    - name: Setup database
      run: |
        npm run db:push
        npm run db:generate

  security:
    runs-on: ubuntu-latest
    steps:
    - name: Checkout code
      uses: actions/checkout@v4

    - name: Run security audit
      run: npm audit --audit-level moderate
      continue-on-error: true

  deploy-staging:
    needs: [test, security]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4

    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Build application
      run: npm run build
      env:
        NODE_ENV: production

  deploy-production:
    needs: [test, security]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4

    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Build application
      run: npm run build
      env:
        NODE_ENV: production
```

### 3. Variables d'Environnement GitHub

1. Allez dans `Settings` > `Secrets and variables` > `Actions`
2. Ajoutez les secrets suivants :

```bash
# Base de données
DATABASE_URL: "file:./dev.db"

# NextAuth
NEXTAUTH_SECRET: "votre-secret-production"
NEXTAUTH_URL: "https://votre-domaine.com"

# Z-AI SDK (si utilisé)
ZAI_API_KEY: "votre-clé-api-z-ai"
```

---

## Déploiement

### Option 1: Vercel (Recommandé pour Next.js)

1. **Créer un compte Vercel** : [vercel.com](https://vercel.com)
2. **Importer le projet** :
   - Connectez votre compte GitHub
   - Sélectionnez le dépôt `docuarchive-ia`
3. **Configurer les variables d'environnement** :
   - Allez dans `Settings` > `Environment Variables`
   - Ajoutez les mêmes variables que dans `.env`
4. **Déployer** :
   - Vercel déploiera automatiquement à chaque push sur `main`

### Option 2: Netlify

1. **Créer un compte Netlify** : [netlify.com](https://netlify.com)
2. **Importer le projet** :
   - Connectez GitHub
   - Sélectionnez le dépôt
3. **Configuration du build** :
   - Build command: `npm run build`
   - Publish directory: `.next`
4. **Variables d'environnement** :
   - Ajoutez les variables nécessaires

### Option 3: Docker (Auto-hébergement)

Le projet inclut un `Dockerfile` et `docker-compose.yml` pour le déploiement Docker :

```bash
# Construire l'image Docker
docker build -t docuarchive-ia .

# Lancer avec Docker Compose
docker-compose up -d
```

### Configuration du Déploiement Production

1. **Base de données** :
   - Pour la production, utilisez PostgreSQL ou MySQL
   - Mettez à jour `DATABASE_URL` dans `.env.production`

2. **Stockage de fichiers** :
   - Utilisez AWS S3, Google Cloud Storage ou Azure Blob Storage
   - Configurez les variables d'environnement correspondantes

3. **Sécurité** :
   - Utilisez HTTPS
   - Configurez les headers de sécurité
   - Activez la protection contre les attaques CSRF

---

## Tests et Débogage

### 1. Tests Locaux

```bash
# Linter
npm run lint

# Build
npm run build

# Type checking
npx tsc --noEmit
```

### 2. Débogage

#### Problèmes Courants

**Problème : Erreur de base de données**
```bash
# Solution : Recréer la base de données
rm -f dev.db
npm run db:push
npm run db:generate
```

**Problème : Erreur de téléchargement**
```bash
# Vérifier les permissions
chmod 755 uploads/

# Vérifier l'espace disque
df -h
```

**Problème : OCR lent**
```bash
# Installer les dépendances système (Ubuntu/Debian)
sudo apt-get install tesseract-ocr libtesseract-dev

# (macOS)
brew install tesseract
```

### 3. Monitoring

Pour le monitoring en production, vous pouvez ajouter :

```bash
npm install @sentry/nextjs
```

---

## Améliorations Possibles

### 1. Fonctionnalités Additionnelles

- **Recherche avancée** : Filtrage par date, taille, type
- **Prévisualisation de documents** : Intégration de PDF.js
- **Traitement par lots** : Téléchargement multiple de documents
- **Export de données** : Exporter les documents et leurs métadonnées
- **API REST complète** : Pour l'intégration avec d'autres applications

### 2. Performance

- **Caching** : Redis ou Memcached
- **CDN** : Pour les fichiers statiques
- **Optimisation des images** : Compression automatique
- **Lazy loading** : Pour les listes de documents

### 3. Sécurité

- **2FA** : Authentification à deux facteurs
- **RBAC** : Contrôle d'accès basé sur les rôles
- **Chiffrement** : Chiffrement des fichiers sensibles
- **Audit logs** : Journalisation des actions

### 4. Internationalisation

```bash
npm install next-intl
```

Configuration pour le support multilingue.

### 5. Mobile App

- **React Native** : Application mobile native
- **PWA** : Application web progressive

---

## Conclusion

Ce guide vous a fourni une procédure complète pour mettre en place le projet DocuArchive IA, depuis l'installation locale jusqu'au déploiement en production avec CI/CD.

### Points Clés à Retenir :

1. **Architecture Moderne** : Next.js 15 avec App Router
2. **IA Intégrée** : Classification automatique des documents
3. **OCR Performant** : Extraction de texte avec Tesseract.js
4. **CI/CD Robuste** : GitHub Actions pour l'automatisation
5. **Déploiement Flexible** : Plusieurs options de déploiement

### Prochaines Étapes :

1. **Personnaliser** l'interface selon vos besoins
2. **Ajouter des tests** unitaires et d'intégration
3. **Configurer le monitoring** en production
4. **Documenter** l'API pour les développeurs
5. **Préparer la montée en charge** si nécessaire

### Ressources Utiles :

- **Documentation Next.js** : [nextjs.org/docs](https://nextjs.org/docs)
- **Documentation Prisma** : [prisma.io/docs](https://prisma.io/docs)
- **Documentation shadcn/ui** : [ui.shadcn.com](https://ui.shadcn.com)
- **Documentation Tesseract.js** : [tesseract.projectnaptha.com](https://tesseract.projectnaptha.com)

N'hésitez pas à contribuer au projet et à l'adapter à vos besoins spécifiques !

---

## Support

Pour toute question ou problème :

1. **Vérifiez les issues GitHub** existantes
2. **Créez une nouvelle issue** avec une description détaillée
3. **Consultez la documentation** des technologies utilisées
4. **Contactez l'équipe de développement** pour un support prioritaire

Bon développement avec DocuArchive IA ! 🚀