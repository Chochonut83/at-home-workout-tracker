// 1. Go to https://console.firebase.google.com and open your project.
// 2. Project settings (gear icon) → General → "Your apps" → Web app → Config.
// 3. Paste the values below. (These values are safe to commit to GitHub;
//    your data is protected by the Firestore rules in firestore.rules.)
//
// Until this is filled in, the app runs in "preview mode" and saves
// everything in the browser only.

export const firebaseConfig = {
  apiKey: "AIzaSyDdHtqPQBxjDGhOuweCnDu9zjHif3q9tPI",
  authDomain: "home-workout-14e00.firebaseapp.com",
  projectId: "home-workout-14e00",
  storageBucket: "home-workout-14e00.firebasestorage.app",
  messagingSenderId: "975679319790",
  appId: "1:975679319790:web:be6e3675fa7bbdaa8dcdff"

};

export const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith('PASTE');
