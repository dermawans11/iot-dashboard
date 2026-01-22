// src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";  // Pastikan untuk mengimpor getDatabase
// Import Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCCOfZhiLyOZj-WT89s_DCwNOnlOqI58F0",
  authDomain: "iot-air-quality-10b92.firebaseapp.com",
  databaseURL: "https://iot-air-quality-10b92-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "iot-air-quality-10b92",
  storageBucket: "iot-air-quality-10b92.firebasestorage.app",
  messagingSenderId: "766915522552",
  appId: "1:766915522552:web:b3815afc632a64d331300d",
  measurementId: "G-68DQXKF0N4"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Mendapatkan referensi ke Realtime Database
const database = getDatabase(app);

export { database };