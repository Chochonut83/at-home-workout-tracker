// 1. Go to https://console.firebase.google.com and open your project.
// 2. Project settings (gear icon) → General → "Your apps" → Web app → Config.
// 3. Paste the values below. (These values are safe to commit to GitHub;
//    your data is protected by the Firestore rules in firestore.rules.)
//
// Until this is filled in, the app runs in "preview mode" and saves
// everything in the browser only.

export const firebaseConfig = {
  apiKey: 'PASTE_API_KEY',
  authDomain: 'PASTE_PROJECT_ID.firebaseapp.com',
  projectId: 'PASTE_PROJECT_ID',
  storageBucket: 'PASTE_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'PASTE_SENDER_ID',
  appId: 'PASTE_APP_ID',
};

export const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith('PASTE');
