// Import Firebase app initializer from the Firebase SDK
const { initializeApp } = require('firebase/app');
// Import Firestore database getter from the Firebase SDK
const { getFirestore } = require('firebase/firestore');
// Load environment variables from backend/.env before reading process.env
require('dotenv').config();

// Firebase project config — values come from your .env file (never commit .env)
const firebaseConfig = {
  // Web API key from Firebase console
  apiKey: process.env.FIREBASE_API_KEY,
  // Auth domain for your Firebase project
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  // Firestore project id
  projectId: process.env.FIREBASE_PROJECT_ID,
  // Cloud Storage bucket name
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  // Sender id for Firebase Cloud Messaging
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  // App id from Firebase console
  appId: process.env.FIREBASE_APP_ID,
};

// Create the Firebase app instance
const app = initializeApp(firebaseConfig);
// Connect to the Firestore database for this project
const db = getFirestore(app);

// Export db so app.js can read/write the messages collection
module.exports = db;
