// Import Firebase core
import { initializeApp } from "firebase/app";

// Import Firebase services we need
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// 🔽 PUT YOUR FIREBASE CONFIG HERE
const firebaseConfig = {
  apiKey: "AIzaSyAd2J1sA4_KjzhTBeH9XRkbah-gFJoBy6M",
  authDomain: "daily-revenue-756fd.firebaseapp.com",
  projectId: "daily-revenue-756fd",
  storageBucket: "daily-revenue-756fd.firebasestorage.app",
  messagingSenderId: "734554345409",
  appId: "1:734554345409:web:a316f24a7fec7f80ff2940",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);