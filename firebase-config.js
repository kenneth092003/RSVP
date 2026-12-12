import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Firebase web config (public client configuration; Firestore Rules protect the data).
const firebaseConfig = {
  apiKey: "AIzaSyAprnOMzgdHCuvOXMolD_6BjLbrHdysO5U",
  authDomain: "rsvp-cdeb5.firebaseapp.com",
  projectId: "rsvp-cdeb5",
  storageBucket: "rsvp-cdeb5.firebasestorage.app",
  messagingSenderId: "112729275529",
  appId: "1:112729275529:web:8913a069c9cec596731a58",
  measurementId: "G-MWS9V0WQ3Q"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analyticsPromise = isSupported()
  .then(supported => supported ? getAnalytics(app) : null)
  .catch(() => null);
