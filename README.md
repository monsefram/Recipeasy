# Recipeasy

**FR** — Application mobile **React Native (Expo)** de recettes de cuisine : inscription / connexion, navigation entre écrans et consommation d'une API backend.

**EN** — A **React Native (Expo)** mobile recipes app: sign-up / login, screen navigation and consumption of a backend API.

---

## Fonctionnalités / Features

- **FR**
  - Authentification (inscription / connexion) avec contexte d'authentification global.
  - Navigation multi-écrans (accueil, connexion, inscription…).
  - Couche services séparée pour les appels API et l'authentification.
  - Notifications *toast* pour le retour utilisateur.
- **EN**
  - Authentication (sign-up / login) with a global auth context.
  - Multi-screen navigation (home, login, sign-up…).
  - Dedicated service layer for API calls and authentication.
  - Toast notifications for user feedback.

## Stack

JavaScript · React Native · Expo.

## Configuration & lancement / Setup & run

```bash
npm install
npx expo start
```

> **FR** : les identifiants d'API sont fournis via `services/config.js` (valeur d'exemple `PLACEHOLDER_BASE64_USER_PASSWORD` — remplacez-la par votre jeton). Aucun identifiant réel n'est versionné.
> **EN**: API credentials are provided through `services/config.js` (placeholder `PLACEHOLDER_BASE64_USER_PASSWORD` — replace it with your token). No real credential is committed.
