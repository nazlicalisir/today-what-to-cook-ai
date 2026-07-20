const { initializeApp } = require('firebase/app');
const {
  getFirestore,
  collection,
  getDocs,
  updateDoc,
  doc,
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

const imageMap = {
  'sıcak çikolata':
    'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=900',

  'şehriye çorbası':
    'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=900',

  'fırında kaşarlı patates':
    'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=900',

  'domates soslu makarna':
    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=900',

  'salçalı makarna':
    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=900',

  'ton balıklı sandviç':
    'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=900',

  'köri soslu tavuk':
    'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=900',

  'et sote':
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=900',

  'mantar çorbası':
    'https://images.unsplash.com/photo-1604152135912-04a022e23696?w=900',

  'zeytinyağlı taze fasulye':
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900',

  'şekerpare':
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900',

  'sigara böreği':
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900',

  'kazandibi':
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=900',

  'beşamel soslu tavuk':
    'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=900',

  'mozaik pasta':
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900',

  'yoğurtlu havuç mezesi':
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900',

  'domates çorbası':
    'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=900',

  'muzlu yulaf topları':
    'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=900',

  'brokoli çorbası':
    'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=900',

  'kinoalı salata':
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900',

  'spagetti bolonez':
    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=900',

  'fit tavuk salatası':
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900',

  'izgara köfte':
    'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=900',
};

function normalize(text) {
  return String(text || '').trim().toLowerCase();
}

async function fixImagesByTitle() {
  const snapshot = await getDocs(collection(db, 'Recipes'));

  let updatedCount = 0;
  let skippedCount = 0;

  for (const item of snapshot.docs) {
    const data = item.data();
    const title = normalize(data.title);

    const imageUrl = imageMap[title];

    if (imageUrl) {
      await updateDoc(doc(db, 'Recipes', item.id), {
        imageUrl,
      });

      console.log(`${data.title} fotoğrafı güncellendi`);
      updatedCount++;
    } else {
      console.log(`${data.title || 'İsimsiz tarif'} için eşleşme bulunamadı`);
      skippedCount++;
    }
  }

  console.log('İşlem tamamlandı.');
  console.log(`Güncellenen tarif: ${updatedCount}`);
  console.log(`Atlanan tarif: ${skippedCount}`);
}

fixImagesByTitle();