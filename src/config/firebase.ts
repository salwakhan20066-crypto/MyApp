import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAPHlfYzAOE4q4qzkvrY01rjGPShZvg5ds",
  authDomain: "prompze-app.firebaseapp.com",
  projectId: "prompze-app",
  storageBucket: "prompze-app.firebasestorage.app",
  messagingSenderId: "983210697247",
  appId: "1:983210697247:web:003a65c715118fc3feab2a"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;