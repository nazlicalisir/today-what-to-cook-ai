import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// BURAYI KENDİ EKRANINDAKİ BİLGİLERLE GÜNCELLE

const firebaseConfig = {
  apiKey: "AIzaSyB5jHwLHuKQyCkMXkfjnCtzYrSbw3tTLlk",
  authDomain: "bugunnepisirsem-465b5.firebaseapp.com",
  projectId: "bugunnepisirsem-465b5",
  storageBucket: "bugunnepisirsem-465b5.firebasestorage.app",
  messagingSenderId: "619311598209",
  appId: "1:619311598209:web:1dd8f388790b12df3d9b80",
  measurementId: "G-8BM8CP1CCJ"
};

// Uygulamayı başlatıyoruz
const app = initializeApp(firebaseConfig);

// Uygulamanın diğer sayfalarında (Giriş yap, Tarif ekle vb.) 
// kullanabilmek için bunları kapıdan dışarı çıkarıyoruz (export)
export const auth = getAuth(app);
export const db = getFirestore(app);

