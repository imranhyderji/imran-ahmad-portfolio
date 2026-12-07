
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
  getAuth,
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCJUtInEKek5zliow_lbcTgmOq-I92zC9M",
  authDomain: "imran-portfolio-902fe.firebaseapp.com",
  projectId: "imran-portfolio-902fe",
  storageBucket: "imran-portfolio-902fe.firebasestorage.app",
  messagingSenderId: "570574633298",
  appId: "1:570574633298:web:87fc04ed47b3fde181228b",
  measurementId: "G-6ETBTCWND7"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

export const auth = getAuth(app);

export const anonymousLogin = () => signInAnonymously(auth);
