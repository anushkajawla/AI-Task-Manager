// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCZXbUQypJEfF19OpThrYapvSZwrNmfxEo",
  authDomain: "ai-task-manager-8d557.firebaseapp.com",
  projectId: "ai-task-manager-8d557",
  storageBucket: "ai-task-manager-8d557.firebasestorage.app",
  messagingSenderId: "655644605403",
  appId: "1:655644605403:web:468f31f92e9303906905fe",
  measurementId: "G-SB0F305QJ2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);