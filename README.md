# DocuArchive IA - Plateforme d'Archivage Intelligent de Documents

![DocuArchive IA](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-cyan)

Une plateforme moderne d'archivage de documents propulsée par l'IA qui extrait automatiquement le texte, classe les documents et fournit des capacités de recherche intelligentes.

## 🚀 Fonctionnalités

### Fonctionnalités Principales
- 📸 **Téléchargement de Documents** : Support pour les images (JPG, PNG, GIF, WebP) et les PDF
- 🔍 **Extraction de Texte OCR** : Extraction automatique de texte utilisant Tesseract.js
- 🧠 **Classification IA** : Classification intelligente des documents utilisant z-ai-web-dev-sdk
- 🗂️ **Catégorisation Intelligente** : Catégorisation automatique en financier, légal, personnel, business et officiel
- 🔎 **Recherche Intelligente** : Recherche par nom de fichier, texte extrait, type de document ou catégorie
- 📊 **Tableau de Bord Analytique** : Statistiques visuelles et insights sur les documents

### Types de Documents Supportés
- 📄 **Factures** : Détection automatique des numéros de facture, montants et informations de facturation
- 📋 **Contrats** : Identification des termes légaux, signatures et obligations
- 🧾 **Reçus** : Reconnaissance des détails de transaction et confirmations de paiement
- 🆔 **Cartes d'Identité** : Extraction des informations d'identification personnelle
- ✉️ **Lettres** : Détection de correspondance et communication personnelle
- 📝 **Formulaires** : Reconnaissance des champs structurés et données de formulaire
- 📊 **Rapports** : Identification des analyses, données et résumés

### Expérience Utilisateur
- 🎨 **UI Moderne** : Construite avec les composants shadcn/ui et Tailwind CSS
- 📱 **Design Responsive** : Fonctionne parfaitement sur bureau et mobile
- 🔐 **Authentification** : Authentification utilisateur sécurisée avec NextAuth.js
- ⚡ **Traitement en Temps Réel** : Indicateurs de progression en direct pour les téléchargements et traitements
- 🎯 **Filtrage Avancé** : Filtrer par catégorie, type de document et termes de recherche

## 🛠️ Stack Technologique

### Frontend
- **Next.js 15** : Framework React avec App Router
- **TypeScript 5** : JavaScript avec typage
- **Tailwind CSS 4** : Framework CSS utilitaire
- **shadcn/ui** : Bibliothèque de composants React moderne
- **Lucide React** : Icônes magnifiques

### Backend
- **Next.js API Routes** : Points de terminaison API serverless
- **Prisma ORM** : Boîte à outils base de données
- **SQLite** : Base de données légère
- **NextAuth.js** : Bibliothèque d'authentification

### IA & Traitement
- **z-ai-web-dev-sdk** : Classification de documents propulsée par l'IA
- **Tesseract.js** : Extraction de texte OCR
- **Node.js** : Environnement d'exécution

## 📦 Installation

### Prérequis
- Node.js 18 ou supérieur
- npm ou yarn
- Git

### Cloner et Installer
```bash
# Cloner le dépôt
git clone https://github.com/votre-username/docuarchive-ia.git
cd docuarchive-ia

# Installer les dépendances
npm install
```

### Configuration de l'Environnement
```bash
# Copier les variables d'environnement
cp .env.example .env

# Éditer le fichier .env avec votre configuration
```

### Configuration de la Base de Données
```bash
# Pousser le schéma de la base de données
npm run db:push

# Générer le client Prisma
npm run db:generate
```

### Lancer l'Application
```bash
# Démarrer le serveur de développement
npm run dev

# L'application sera disponible à http://localhost:3000
```

## 🔧 Configuration

### Variables d'Environnement

Créez un fichier `.env` basé sur `.env.example` :

```env
# Base de données
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_SECRET="votre-clé-secrète-ici"
NEXTAUTH_URL="http://localhost:3000"

# Z-AI SDK (optionnel)
ZAI_API_KEY="votre-clé-api-z-ai"

# Application
NODE_ENV="development"
PORT=3000
```

### Configuration de la Base de Données

Le projet utilise SQLite par défaut pour le développement. Pour la production, considérez :

```env
# PostgreSQL (recommandé pour la production)
DATABASE_URL="postgresql://username:password@localhost:5432/docuarchive"

# MySQL
DATABASE_URL="mysql://username:password@localhost:3306/docuarchive"
```

## 📁 Structure du Projet

```
docuarchive-ia/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # Routes API
│   │   │   ├── auth/          # Points de terminaison d'authentification
│   │   │   └── documents/     # Gestion des documents
│   │   ├── auth/              # Pages d'authentification
│   │   ├── layout.tsx         # Layout racine
│   │   └── page.tsx           # Page d'accueil
│   ├── components/            # Composants React
│   │   ├── ui/               # Composants shadcn/ui
│   │   └── providers/        # Fournisseurs de contexte
│   ├── hooks/                # Hooks React personnalisés
│   └── lib/                  # Bibliothèques utilitaires
│       ├── auth/             # Configuration authentification
│       ├── db.ts             # Client base de données
│       └── utils.ts          # Fonctions utilitaires
├── prisma/                   # Schéma base de données
├── uploads/                  # Fichiers téléchargés
├── public/                   # Assets statiques
├── .env.example             # Modèle d'environnement
├── package.json             # Dépendances
└── README.md               # Ce fichier
```

## 🎯 Guide d'Utilisation

### Premiers Pas

1. **Connexion** : Accédez à l'application en utilisant n'importe quel email et mot de passe (mode démo)
2. **Télécharger des Documents** : 
   - Naviguez vers l'onglet "Téléchargement"
   - Glissez-déposez des fichiers ou cliquez pour parcourir
   - Formats supportés : JPG, PNG, GIF, WebP, PDF
3. **Voir les Documents Traités** :
   - Consultez l'onglet "Documents" pour les fichiers téléchargés
   - Visualisez les classifications et catégories générées par l'IA
4. **Rechercher et Filtrer** :
   - Utilisez la barre de recherche pour la recherche textuelle
   - Appliquez des filtres par catégorie ou type de document
   - Utilisez les filtres avancés pour des résultats précis

### Flux de Traitement des Documents

1. **Téléchargement** : Le fichier est téléchargé sur le serveur
2. **Traitement OCR** : Le texte est extrait des images/PDF
3. **Classification IA** : Le type et les catégories du document sont déterminés
4. **Stockage** : Le document et les métadonnées sont sauvegardés dans la base de données
5. **Indexation** : Le contenu est rendu searchable

### Points de Terminaison API

#### Authentification
- `POST /api/auth/signin` - Connexion utilisateur
- `GET /api/auth/session` - Obtenir la session actuelle

#### Documents
- `POST /api/documents/upload` - Télécharger et traiter un document
- `GET /api/documents/search` - Rechercher des documents
- `GET /api/documents/categories` - Obtenir les catégories disponibles
- `GET /api/documents/types` - Obtenir les types de documents

#### Vérification de Santé
- `GET /api/health` - Statut de santé de l'application

## 🚀 Déploiement

### Vercel (Recommandé)

1. **Connecter le Dépôt** : Liez votre dépôt GitHub à Vercel
2. **Configurer les Variables d'Environnement** : Ajoutez toutes les variables d'environnement requises
3. **Déployer** : Déploiement automatique à chaque push sur la branche main

```bash
# Construire pour la production
npm run build

# Démarrer le serveur de production
npm start
```

### Docker

```bash
# Construire l'image Docker
docker build -t docuarchive-ia .

# Exécuter avec Docker Compose
docker-compose up -d
```

### Déploiement Manuel

```bash
# Installer les dépendances de production
npm ci --only=production

# Construire l'application
npm run build

# Démarrer le serveur
npm start
```

## 🧪 Tests

```bash
# Exécuter le linter
npm run lint

# Vérification des types
npx tsc --noEmit

# Test de build
npm run build
```

## 🔒 Fonctionnalités de Sécurité

- **Authentification** : Sessions utilisateur sécurisées avec NextAuth.js
- **Validation de Fichiers** : Validation stricte des types et tailles de fichiers
- **Sanitisation des Entrées** : Protection contre XSS et attaques par injection
- **Variables d'Environnement** : Données sensibles stockées de manière sécurisée
- **CORS** : Configuration appropriée du partage de ressources cross-origin

## 📈 Performance

- **Images Optimisées** : Optimisation automatique des images
- **Indexation de Base de Données** : Performance des requêtes optimisée
- **Mise en Cache** : Mise en cache stratégique pour les données fréquemment accédées
- **Code Splitting** : Tailles de bundle optimisées
- **Lazy Loading** : Chargement à la demande des composants

## 🤝 Contribution

1. **Forker le Dépôt**
2. **Créer une Branche de Fonctionnalité** (`git checkout -b fonctionnalité/amazing-fonctionnalite`)
3. **Committer vos Changements** (`git commit -m 'Ajouter une fonctionnalité amazing'`)
4. **Pousser vers la Branche** (`git push origin fonctionnalité/amazing-fonctionnalite`)
5. **Ouvrir une Pull Request`

### Directives de Développement

- Suivez les meilleures pratiques TypeScript
- Utilisez des messages de commit conventionnels
- Écrivez des tests pour les nouvelles fonctionnalités
- Mettez à jour la documentation si nécessaire
- Assurez-vous que le code passe le linter

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🙏 Remerciements

- [Next.js](https://nextjs.org/) - Framework React
- [shadcn/ui](https://ui.shadcn.com/) - Bibliothèque de composants
- [Tailwind CSS](https://tailwindcss.com/) - Framework CSS
- [Tesseract.js](https://tesseract.projectnaptha.com/) - Moteur OCR
- [Prisma](https://prisma.io/) - Boîte à outils base de données

## 📞 Support

Pour le support et les questions :

1. **Consultez la Documentation** : Revoyez ce README et les commentaires dans le code
2. **Ouvrez une Issue** : Créez une issue détaillée sur GitHub
3. **Participez aux Discussions** : Impliquez-vous avec la communauté

---

Construit avec ❤️ utilisant des technologies web modernes