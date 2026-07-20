const { initializeApp } = require('firebase/app');
const {
  getFirestore,
  collection,
  addDoc,
} = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyB5jHwLHuKQyCkMXkfjnCtzYrSbw3tTLlk",
  authDomain: "bugunnepisirsem-465b5.firebaseapp.com",
  projectId: "bugunnepisirsem-465b5",
  storageBucket: "bugunnepisirsem-465b5.firebasestorage.app",
  messagingSenderId: "619311598209",
  appId: "1:619311598209:web:1dd8f388790b12df3d9b80",
  measurementId: "G-8BM8CP1CCJ"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function addUsers() {
  const users = [
    {
      displayName: 'Şef Merve',
      email: 'mervechef@example.com',
      city: 'İstanbul',
      photoUrl:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330',
    },
    {
      displayName: 'Tatlı Ustası Ece',
      email: 'ecekitchen@example.com',
      city: 'İzmir',
      photoUrl:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80',
    },
    {
      displayName: 'Fit Tarifler',
      email: 'fitrecipes@example.com',
      city: 'Ankara',
      photoUrl:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',
    },
    {
      displayName: 'Mutfakta Burak',
      email: 'burakcook@example.com',
      city: 'Bursa',
      photoUrl:
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d',
    },
    {
      displayName: 'Anne Yemekleri',
      email: 'anneyemegi@example.com',
      city: 'Trabzon',
      photoUrl:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2',
    },
  ];

  for (const user of users) {
    await addDoc(collection(db, 'Users'), user);
    console.log(user.displayName + ' eklendi');
  }

  console.log('Tüm kullanıcılar eklendi');
}

addUsers();