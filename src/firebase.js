import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCbk9iAKVRLHwJ7R17adRq-lTEqcSPRjdk",
  authDomain: "notes-27d2b.firebaseapp.com",
  projectId: "notes-27d2b",
  storageBucket: "notes-27d2b.firebasestorage.app",
  messagingSenderId: "435072483918",
  appId: "1:435072483918:web:76f7b28a6c08636920391f"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);