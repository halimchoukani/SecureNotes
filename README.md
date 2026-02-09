# 🔐 SecureVault Notes

Application mobile de notes sécurisées avec chiffrement de bout en bout (E2EE) et synchronisation cloud.

## ✨ Fonctionnalités

### 🛡️ Sécurité
- **Chiffrement de bout en bout (E2EE)** : Vos notes sont chiffrées localement avant d'être synchronisées
- **Master Password** : Clé de chiffrement dérivée avec PBKDF2 (10 000 itérations)
- **Stockage sécurisé** : Utilisation d'Expo SecureStore pour la clé maître
- **Chiffrement AES-256** : Via CryptoJS pour le contenu des notes

### 📱 Offline-First
- **SQLite local** : Toutes les notes sont stockées localement en premier
- **Synchronisation intelligente** : Gestion des conflits basée sur les versions et timestamps
- **Indicateur de connexion** : Badge rouge "Offline" quand pas de connexion internet
- **Sync automatique** : Synchronisation en arrière-plan après chaque modification

### 🔄 Synchronisation
- **Appwrite Backend** : Synchronisation sécurisée avec Appwrite Cloud
- **Détection réseau** : Utilise NetInfo pour détecter la connexion internet
- **Icône de statut** :
  - 🔴 Rouge (cloud-offline) : Pas de connexion
  - 🔵 Bleu (sync) : Synchronisation en cours
  - ⚪ Gris (cloud-done) : Synchronisé

### 🎨 Interface
- **Design moderne** : Interface sombre et épurée
- **Navigation fluide** : Expo Router pour la navigation
- **Animations** : Transitions douces
- **Responsive** : Adapté à toutes les tailles d'écran

## 🚀 Installation

### Prérequis
- Node.js 18+
- Expo CLI
- Compte Appwrite Cloud

### Configuration

1. **Cloner le projet**
   ```bash
   cd SecureNotes
   npm install
   ```

2. **Configurer Appwrite**
   
   Créez un fichier `.env` à la racine :
   ```env
   EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   EXPO_PUBLIC_APPWRITE_PROJECT_ID=votre_project_id
   EXPO_PUBLIC_APPWRITE_DATABASE_ID=votre_database_id
   ```

3. **Créer la base de données Appwrite**
   
   Dans votre projet Appwrite :
   - Créez une base de données
   - Créez une collection `notes` avec les attributs :
     - `title` (string)
     - `content` (string, long text)
     - `userId` (string)
     - `version` (integer)
     - `isDeleted` (boolean)
     - `createdAt` (datetime)
     - `updatedAt` (datetime)

4. **Lancer l'application**
   ```bash
   npx expo start
   ```

## 🏗️ Architecture

### Structure du projet
```
SecureNotes/
├── app/                    # Routes Expo Router
│   ├── (tabs)/            # Navigation par onglets
│   ├── login.tsx          # Écran de connexion
│   ├── register.tsx       # Écran d'inscription
│   └── modal.tsx          # Éditeur de notes
├── lib/                   # Configuration
│   ├── appwrite.ts        # Client Appwrite
│   └── AuthContext.tsx    # Contexte d'authentification
├── services/              # Services métier
│   ├── encryption.ts      # Service de chiffrement
│   ├── offlineStorage.ts  # SQLite local
│   └── syncService.ts     # Synchronisation cloud
├── store/                 # État global
│   └── useNoteStore.ts    # Store Zustand
├── types/                 # Types TypeScript
│   └── index.ts
└── polyfills.ts          # Polyfills crypto pour React Native
```

### Technologies utilisées
- **React Native** : Framework mobile
- **Expo** : Plateforme de développement
- **Expo Router** : Navigation
- **Appwrite** : Backend-as-a-Service
- **SQLite** : Base de données locale
- **Zustand** : Gestion d'état
- **CryptoJS** : Chiffrement
- **Expo Crypto** : Génération de nombres aléatoires sécurisés
- **NetInfo** : Détection de connexion

## 🔒 Sécurité

### Flux de chiffrement

1. **Inscription** :
   - L'utilisateur crée un compte avec email/password (Appwrite Auth)
   - L'utilisateur définit un Master Password (jamais envoyé au serveur)
   - Un salt unique est généré et stocké dans les préférences utilisateur
   - La clé de chiffrement est dérivée : `PBKDF2(masterPassword, salt)`

2. **Création de note** :
   - La note est créée en clair localement
   - Elle est chiffrée avec AES-256 avant stockage SQLite
   - Lors de la sync, la version chiffrée est envoyée à Appwrite

3. **Lecture de note** :
   - Les notes chiffrées sont récupérées d'Appwrite
   - Elles sont déchiffrées localement avec la clé maître
   - Affichage en clair dans l'interface

### ⚠️ Important
- **Le Master Password ne peut PAS être récupéré** : Si vous le perdez, vos notes sont définitivement inaccessibles
- **Le serveur ne voit que du contenu chiffré** : Appwrite ne peut pas lire vos notes
- **La clé maître est stockée localement** : Dans Expo SecureStore (Keychain iOS / Keystore Android)

## 📝 Utilisation

1. **Créer un compte** : Email + Password + Master Password
2. **Se connecter** : Email + Password + Master Password
3. **Créer une note** : Bouton "+" en bas à droite
4. **Modifier une note** : Cliquer sur une note existante
5. **Supprimer une note** : Icône poubelle dans l'éditeur
6. **Synchroniser** : Automatique ou manuel via l'icône cloud

## 🐛 Dépannage

### Erreur "Native crypto module"
Si vous voyez cette erreur, assurez-vous que :
- Les polyfills sont bien importés en premier dans `index.js`
- Vous avez rebuild l'application : `npx expo run:android`

### Problèmes de synchronisation
- Vérifiez votre connexion internet (badge "Offline" visible si hors ligne)
- Vérifiez les credentials Appwrite dans `.env`
- Consultez les logs : `console.log('[Sync]'...)`

## 📄 Licence

MIT

## 👨‍💻 Auteur

Créé avec ❤️ par l'équipe SecureVault
