// src/firebase.ts
// Firebase initialization for PrompZe app
// This config is safe to keep in client code - Firebase web config is not a secret.
// Real security comes from Firestore Security Rules (set up separately).

import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAPHlfYzAOE4q4qzkvrY01rjGPShZvg5ds',
  authDomain: 'prompze-app.firebaseapp.com',
  projectId: 'prompze-app',
  storageBucket: 'prompze-app.firebasestorage.app',
  messagingSenderId: '983210697247',
  appId: '1:983210697247:web:003a65c715118fc3feab2a',
};

// Prevent re-initializing if this file is somehow imported twice
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Firestore - this is where all post data (title, category, image URL, tags, etc.) will live
export const db = getFirestore(app);

// Auth - only used by the admin dashboard, but exported here in case needed
export const auth = getAuth(app);

export default app;