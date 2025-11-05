import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set } from "firebase/database";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDDchSSObZUawy0lnBGJ19gShmUOxdb2wY",
  authDomain: "smart-curtain-3c805.firebaseapp.com",
  databaseURL: "https://smart-curtain-3c805-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smart-curtain-3c805",
  storageBucket: "smart-curtain-3c805.firebasestorage.app",
  messagingSenderId: "291113449065",
  appId: "1:291113449065:web:18750ef1531780582314f8c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Export the Firebase Realtime Database functions
export { database, ref, onValue, set };
