import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { addDoc, collection, getDocs, serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { db } from '../firebaseConfig';

const recipes = [
  { title: 'Mercimek Çorbası', category: 'Çorba', tags: ['Ekonomik', 'Tencere', 'Pratik'], ingredients: ['kırmızı mercimek', 'soğan', 'havuç', 'patates', 'tuz', 'karabiber'] },
  { title: 'Ezogelin Çorbası', category: 'Çorba', tags: ['Tencere', 'Türk Mutfağı'], ingredients: ['kırmızı mercimek', 'bulgur', 'pirinç', 'salça', 'nane', 'soğan'] },
  { title: 'Yayla Çorbası', category: 'Çorba', tags: ['Yoğurtlu', 'Pratik'], ingredients: ['yoğurt', 'pirinç', 'yumurta', 'un', 'nane', 'tereyağı'] },
  { title: 'Domates Çorbası', category: 'Çorba', tags: ['Pratik', 'Ekonomik'], ingredients: ['domates', 'un', 'tereyağı', 'süt', 'kaşar peyniri'] },
  { title: 'Tarhana Çorbası', category: 'Çorba', tags: ['Geleneksel', 'Tencere'], ingredients: ['tarhana', 'salça', 'sarımsak', 'tereyağı', 'nane'] },
  { title: 'Sebze Çorbası', category: 'Çorba', tags: ['Sağlıklı', 'Fit'], ingredients: ['kabak', 'havuç', 'patates', 'soğan', 'brokoli'] },
  { title: 'Tavuk Suyu Çorbası', category: 'Çorba', tags: ['Tavuk', 'Tencere'], ingredients: ['tavuk', 'şehriye', 'havuç', 'limon', 'maydanoz'] },
  { title: 'Mantar Çorbası', category: 'Çorba', tags: ['Kremalı', 'Pratik'], ingredients: ['mantar', 'süt', 'un', 'tereyağı', 'karabiber'] },
  { title: 'Brokoli Çorbası', category: 'Çorba', tags: ['Sağlıklı', 'Fit'], ingredients: ['brokoli', 'süt', 'soğan', 'sarımsak', 'zeytinyağı'] },
  { title: 'Şehriye Çorbası', category: 'Çorba', tags: ['Ekonomik', 'Pratik'], ingredients: ['tel şehriye', 'domates', 'salça', 'tereyağı', 'nane'] },

  { title: 'Menemen', category: 'Kahvaltı', tags: ['Yumurtalı', 'Pratik'], ingredients: ['yumurta', 'domates', 'biber', 'soğan', 'tuz'] },
  { title: 'Sucuklu Yumurta', category: 'Kahvaltı', tags: ['Yumurtalı', 'Pratik'], ingredients: ['yumurta', 'sucuk', 'tereyağı', 'tuz'] },
  { title: 'Peynirli Omlet', category: 'Kahvaltı', tags: ['Yumurtalı', 'Pratik'], ingredients: ['yumurta', 'peynir', 'süt', 'tuz', 'karabiber'] },
  { title: 'Patatesli Yumurta', category: 'Kahvaltı', tags: ['Ekonomik', 'Yumurtalı'], ingredients: ['patates', 'yumurta', 'tuz', 'pul biber'] },
  { title: 'Krep', category: 'Kahvaltı', tags: ['Hafta Sonu', 'Pratik'], ingredients: ['un', 'süt', 'yumurta', 'tuz', 'sıvı yağ'] },
  { title: 'Pankek', category: 'Kahvaltı', tags: ['Tatlı Kahvaltı', 'Hafta Sonu'], ingredients: ['un', 'süt', 'yumurta', 'şeker', 'kabartma tozu'] },
  { title: 'Avokadolu Tost', category: 'Kahvaltı', tags: ['Sağlıklı', 'Fit'], ingredients: ['avokado', 'ekmek', 'yumurta', 'limon', 'tuz'] },
  { title: 'Yulaf Kasesi', category: 'Kahvaltı', tags: ['Sağlıklı', 'Fit'], ingredients: ['yulaf', 'süt', 'muz', 'bal', 'ceviz'] },
  { title: 'Kaşarlı Tost', category: 'Kahvaltı', tags: ['Öğrenci Evi', 'Pratik'], ingredients: ['tost ekmeği', 'kaşar peyniri', 'tereyağı'] },
  { title: 'Çılbır', category: 'Kahvaltı', tags: ['Yumurtalı', 'Geleneksel'], ingredients: ['yumurta', 'yoğurt', 'sarımsak', 'tereyağı', 'pul biber'] },

  { title: 'Köri Soslu Tavuk', category: 'Ana Yemek', tags: ['Tavuk', 'Pratik'], ingredients: ['tavuk', 'krema', 'köri', 'soğan', 'makarna'] },
  { title: 'Beşamel Soslu Tavuk', category: 'Ana Yemek', tags: ['Fırın', 'Tavuk'], ingredients: ['tavuk', 'süt', 'un', 'tereyağı', 'kaşar peyniri'] },
  { title: 'Tavuk Sote', category: 'Ana Yemek', tags: ['Tavuk', 'Tencere'], ingredients: ['tavuk', 'biber', 'domates', 'soğan', 'salça'] },
  { title: 'Et Sote', category: 'Ana Yemek', tags: ['Kırmızı Et', 'Tencere'], ingredients: ['et', 'biber', 'domates', 'soğan', 'sarımsak'] },
  { title: 'Karnıyarık', category: 'Ana Yemek', tags: ['Sebze', 'Fırın'], ingredients: ['patlıcan', 'kıyma', 'soğan', 'domates', 'biber'] },
  { title: 'Musakka', category: 'Ana Yemek', tags: ['Sebze', 'Tencere'], ingredients: ['patlıcan', 'kıyma', 'salça', 'domates', 'soğan'] },
  { title: 'Kuru Fasulye', category: 'Ana Yemek', tags: ['Tencere', 'Geleneksel'], ingredients: ['kuru fasulye', 'soğan', 'salça', 'sıvı yağ', 'tuz'] },
  { title: 'Nohut Yemeği', category: 'Ana Yemek', tags: ['Ekonomik', 'Tencere'], ingredients: ['nohut', 'soğan', 'salça', 'sıvı yağ', 'tuz'] },
  { title: 'Sebzeli Tavuk', category: 'Ana Yemek', tags: ['Sağlıklı', 'Tavuk'], ingredients: ['tavuk', 'kabak', 'havuç', 'patates', 'biber'] },
  { title: 'Izgara Köfte', category: 'Ana Yemek', tags: ['Kırmızı Et', 'Pratik'], ingredients: ['kıyma', 'soğan', 'galeta unu', 'yumurta', 'baharat'] },
  { title: 'Fırında Patatesli Tavuk', category: 'Ana Yemek', tags: ['Fırın', 'Tavuk'], ingredients: ['tavuk', 'patates', 'soğan', 'salça', 'baharat'] },
  { title: 'Balık Tava', category: 'Ana Yemek', tags: ['Balık', 'Pratik'], ingredients: ['balık', 'mısır unu', 'tuz', 'sıvı yağ'] },
  { title: 'Sebze Güveç', category: 'Ana Yemek', tags: ['Sebze', 'Fırın'], ingredients: ['patlıcan', 'kabak', 'patates', 'domates', 'biber'] },
  { title: 'Zeytinyağlı Taze Fasulye', category: 'Ana Yemek', tags: ['Vejetaryen', 'Sağlıklı'], ingredients: ['taze fasulye', 'domates', 'soğan', 'zeytinyağı'] },
  { title: 'İmam Bayıldı', category: 'Ana Yemek', tags: ['Vejetaryen', 'Zeytinyağlı'], ingredients: ['patlıcan', 'soğan', 'domates', 'sarımsak', 'zeytinyağı'] },

  { title: 'Spagetti Bolonez', category: 'Makarna', tags: ['İtalyan', 'Kıymalı'], ingredients: ['spagetti', 'kıyma', 'domates sosu', 'soğan', 'sarımsak'] },
  { title: 'Kremalı Makarna', category: 'Makarna', tags: ['Pratik', 'Kremalı'], ingredients: ['makarna', 'krema', 'mantar', 'kaşar', 'karabiber'] },
  { title: 'Domates Soslu Makarna', category: 'Makarna', tags: ['Ekonomik', 'Pratik'], ingredients: ['makarna', 'domates', 'sarımsak', 'zeytinyağı', 'fesleğen'] },
  { title: 'Pesto Soslu Makarna', category: 'Makarna', tags: ['İtalyan', 'Pratik'], ingredients: ['makarna', 'pesto sos', 'zeytinyağı', 'parmesan'] },
  { title: 'Ton Balıklı Makarna', category: 'Makarna', tags: ['Pratik', 'Öğrenci Evi'], ingredients: ['makarna', 'ton balığı', 'mısır', 'mayonez', 'limon'] },
  { title: 'Fırın Makarna', category: 'Makarna', tags: ['Fırın', 'Doyurucu'], ingredients: ['makarna', 'süt', 'un', 'tereyağı', 'kaşar'] },
  { title: 'Tavuklu Makarna', category: 'Makarna', tags: ['Tavuk', 'Pratik'], ingredients: ['makarna', 'tavuk', 'krema', 'mantar', 'baharat'] },
  { title: 'Sebzeli Makarna', category: 'Makarna', tags: ['Vejetaryen', 'Sağlıklı'], ingredients: ['makarna', 'kabak', 'havuç', 'biber', 'zeytinyağı'] },
  { title: 'Yoğurtlu Makarna', category: 'Makarna', tags: ['Ekonomik', 'Öğrenci Evi'], ingredients: ['makarna', 'yoğurt', 'sarımsak', 'tereyağı', 'nane'] },
  { title: 'Salçalı Makarna', category: 'Makarna', tags: ['Öğrenci Evi', 'Pratik'], ingredients: ['makarna', 'salça', 'tereyağı', 'tuz', 'nane'] },

  { title: 'Mercimek Köftesi', category: 'Pratik', tags: ['Öğrenci Evi', 'Meze'], ingredients: ['kırmızı mercimek', 'ince bulgur', 'soğan', 'salça', 'maydanoz'] },
  { title: 'Patates Salatası', category: 'Pratik', tags: ['5 Çayı', 'Ekonomik'], ingredients: ['patates', 'maydanoz', 'soğan', 'limon', 'zeytinyağı'] },
  { title: 'Kısır', category: 'Pratik', tags: ['5 Çayı', 'Meze'], ingredients: ['ince bulgur', 'salça', 'maydanoz', 'limon', 'nar ekşisi'] },
  { title: 'Sigara Böreği', category: 'Pratik', tags: ['5 Çayı', 'Atıştırmalık'], ingredients: ['yufka', 'peynir', 'maydanoz', 'sıvı yağ'] },
  { title: 'Mücver', category: 'Pratik', tags: ['Sebze', 'Atıştırmalık'], ingredients: ['kabak', 'yumurta', 'un', 'dereotu', 'peynir'] },
  { title: 'Ton Balıklı Sandviç', category: 'Pratik', tags: ['Öğrenci Evi', 'Hızlı'], ingredients: ['ekmek', 'ton balığı', 'marul', 'mısır', 'mayonez'] },
  { title: 'Tavuklu Wrap', category: 'Pratik', tags: ['Hızlı', 'Tavuk'], ingredients: ['lavaş', 'tavuk', 'marul', 'domates', 'yoğurt'] },
  { title: 'Kaşarlı Quesadilla', category: 'Pratik', tags: ['Hızlı', 'Atıştırmalık'], ingredients: ['lavaş', 'kaşar', 'biber', 'mısır', 'baharat'] },
  { title: 'Fırında Kaşarlı Patates', category: 'Pratik', tags: ['Fırın', 'Ekonomik'], ingredients: ['patates', 'kaşar', 'tereyağı', 'tuz', 'karabiber'] },
  { title: 'Yoğurtlu Havuç Mezesi', category: 'Pratik', tags: ['Meze', 'Sağlıklı'], ingredients: ['havuç', 'yoğurt', 'sarımsak', 'zeytinyağı'] },
  { title: 'Acılı Ezme', category: 'Pratik', tags: ['Meze', 'Türk Mutfağı'], ingredients: ['domates', 'biber', 'soğan', 'limon', 'nar ekşisi'] },
  { title: 'Humus', category: 'Pratik', tags: ['Meze', 'Vejetaryen'], ingredients: ['nohut', 'tahin', 'limon', 'sarımsak', 'zeytinyağı'] },
  { title: 'Airfryer Patates', category: 'Pratik', tags: ['Airfryer', 'Ekonomik'], ingredients: ['patates', 'zeytinyağı', 'tuz', 'baharat'] },
  { title: 'Airfryer Tavuk Kanat', category: 'Pratik', tags: ['Airfryer', 'Tavuk'], ingredients: ['tavuk kanat', 'yoğurt', 'salça', 'baharat'] },
  { title: 'Lavaş Pizza', category: 'Pratik', tags: ['Öğrenci Evi', 'Hızlı'], ingredients: ['lavaş', 'kaşar', 'sucuk', 'domates sosu', 'mısır'] },

  { title: 'Sütlaç', category: 'Tatlı', tags: ['Sütlü Tatlı', 'Geleneksel'], ingredients: ['süt', 'pirinç', 'şeker', 'nişasta', 'vanilin'] },
  { title: 'Kazandibi', category: 'Tatlı', tags: ['Sütlü Tatlı'], ingredients: ['süt', 'şeker', 'un', 'nişasta', 'tereyağı'] },
  { title: 'Magnolia', category: 'Tatlı', tags: ['Sütlü Tatlı', 'Modern'], ingredients: ['süt', 'krema', 'bisküvi', 'muz', 'çilek'] },
  { title: 'Tiramisu', category: 'Tatlı', tags: ['Kahveli', 'Pasta'], ingredients: ['kedi dili', 'kahve', 'labne', 'kakao', 'şeker'] },
  { title: 'Brownie', category: 'Tatlı', tags: ['Çikolatalı', 'Kek'], ingredients: ['çikolata', 'tereyağı', 'yumurta', 'şeker', 'un'] },
  { title: 'Islak Kek', category: 'Tatlı', tags: ['Kek', 'Çikolatalı'], ingredients: ['un', 'kakao', 'süt', 'yumurta', 'şeker'] },
  { title: 'Mozaik Pasta', category: 'Tatlı', tags: ['Pratik Tatlı', 'Çikolatalı'], ingredients: ['bisküvi', 'kakao', 'süt', 'tereyağı', 'şeker'] },
  { title: 'Şekerpare', category: 'Tatlı', tags: ['Şerbetli Tatlı'], ingredients: ['un', 'irmik', 'tereyağı', 'şeker', 'yumurta'] },
  { title: 'Revani', category: 'Tatlı', tags: ['Şerbetli Tatlı'], ingredients: ['irmik', 'un', 'yoğurt', 'şeker', 'yumurta'] },
  { title: 'Baklava', category: 'Tatlı', tags: ['Şerbetli Tatlı', 'Misafir Menüsü'], ingredients: ['baklava yufkası', 'ceviz', 'tereyağı', 'şeker', 'limon'] },
  { title: 'Pudingli Bisküvili Pasta', category: 'Tatlı', tags: ['Öğrenci Evi', 'Pratik Tatlı'], ingredients: ['bisküvi', 'puding', 'süt', 'muz'] },
  { title: 'Muzlu Yulaf Topları', category: 'Tatlı', tags: ['Fit', 'Sağlıklı'], ingredients: ['muz', 'yulaf', 'kakao', 'fındık'] },
  { title: 'Chia Puding', category: 'Tatlı', tags: ['Fit', 'Sağlıklı'], ingredients: ['chia tohumu', 'süt', 'bal', 'meyve'] },
  { title: 'Elmalı Kurabiye', category: 'Tatlı', tags: ['5 Çayı', 'Kurabiye'], ingredients: ['un', 'elma', 'tarçın', 'tereyağı', 'şeker'] },
  { title: 'Havuçlu Tarçınlı Kek', category: 'Tatlı', tags: ['5 Çayı', 'Kek'], ingredients: ['havuç', 'un', 'yumurta', 'tarçın', 'ceviz'] },

  { title: 'Peynirli Poğaça', category: 'Pratik', tags: ['5 Çayı', 'Hamur İşi'], ingredients: ['un', 'yoğurt', 'peynir', 'yumurta', 'kabartma tozu'] },
  { title: 'Dereotlu Poğaça', category: 'Pratik', tags: ['5 Çayı', 'Hamur İşi'], ingredients: ['un', 'dereotu', 'peynir', 'yoğurt', 'sıvı yağ'] },
  { title: 'Ispanaklı Börek', category: 'Pratik', tags: ['5 Çayı', 'Hamur İşi'], ingredients: ['yufka', 'ıspanak', 'peynir', 'soğan', 'yumurta'] },
  { title: 'Patatesli Börek', category: 'Pratik', tags: ['5 Çayı', 'Ekonomik'], ingredients: ['yufka', 'patates', 'soğan', 'salça', 'baharat'] },
  { title: 'Tuzlu Kurabiye', category: 'Pratik', tags: ['5 Çayı', 'Atıştırmalık'], ingredients: ['un', 'tereyağı', 'yumurta', 'sirke', 'susam'] },

  { title: 'Fit Tavuk Salatası', category: 'Ana Yemek', tags: ['Fit', 'Sağlıklı'], ingredients: ['tavuk', 'marul', 'domates', 'salatalık', 'zeytinyağı'] },
  { title: 'Kinoalı Salata', category: 'Pratik', tags: ['Fit', 'Vejetaryen'], ingredients: ['kinoa', 'salatalık', 'domates', 'mısır', 'limon'] },
  { title: 'Nohutlu Salata', category: 'Pratik', tags: ['Fit', 'Ekonomik'], ingredients: ['nohut', 'domates', 'salatalık', 'maydanoz', 'limon'] },
  { title: 'Sebzeli Bulgur Pilavı', category: 'Ana Yemek', tags: ['Ekonomik', 'Vejetaryen'], ingredients: ['bulgur', 'domates', 'biber', 'soğan', 'salça'] },
  { title: 'Pirinç Pilavı', category: 'Ana Yemek', tags: ['Klasik', 'Ekonomik'], ingredients: ['pirinç', 'tereyağı', 'şehriye', 'tuz'] },

  { title: 'Smoothie Bowl', category: 'Pratik', tags: ['İçecek', 'Fit'], ingredients: ['muz', 'çilek', 'yoğurt', 'yulaf', 'bal'] },
  { title: 'Ev Yapımı Limonata', category: 'Pratik', tags: ['İçecek', 'Yazlık'], ingredients: ['limon', 'şeker', 'su', 'nane'] },
  { title: 'Detoks Suyu', category: 'Pratik', tags: ['İçecek', 'Fit'], ingredients: ['salatalık', 'limon', 'nane', 'su'] },
  { title: 'Sıcak Çikolata', category: 'Tatlı', tags: ['İçecek', 'Kışlık'], ingredients: ['süt', 'kakao', 'şeker', 'çikolata'] },
  { title: 'Muzlu Süt', category: 'Pratik', tags: ['İçecek', 'Çocuk Menüsü'], ingredients: ['muz', 'süt', 'bal'] },
];

const getImageUrl = (title: string, category: string) => {
  const text = encodeURIComponent(title);
  const color =
    category === 'Çorba' ? 'e67e22' :
    category === 'Tatlı' ? '8e44ad' :
    category === 'Kahvaltı' ? 'f39c12' :
    category === 'Makarna' ? 'c0392b' :
    category === 'Ana Yemek' ? '27ae60' :
    'd35400';

  return `https://placehold.co/900x600/${color}/ffffff.png?text=${text}`;
};

export default function BulkAddRecipesScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [addedCount, setAddedCount] = useState(0);

  const handleUpload = async () => {
    Alert.alert(
      'Toplu Tarif Yükleme',
      '100 tarif Firebase Recipes koleksiyonuna eklenecek. Bu işlemi yalnızca bir kez yapmalısın.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Yükle',
          onPress: uploadRecipes,
        },
      ]
    );
  };

  const uploadRecipes = async () => {
    setLoading(true);
    setAddedCount(0);

    try {
      const snapshot = await getDocs(collection(db, 'Recipes'));
      const existingTitles = snapshot.docs.map((doc) =>
        String(doc.data().title || '').toLowerCase().trim()
      );

      let count = 0;

      for (const recipe of recipes) {
        const normalizedTitle = recipe.title.toLowerCase().trim();

        if (existingTitles.includes(normalizedTitle)) {
          continue;
        }

        await addDoc(collection(db, 'Recipes'), {
          ...recipe,
          imageUrl: getImageUrl(recipe.title, recipe.category),
          rating: (Math.random() * (5 - 4.1) + 4.1).toFixed(1),
          createdBy: 'system',
          likes: 0,
          comments: 0,
          saves: 0,
          createdAt: serverTimestamp(),
        });

        count++;
        setAddedCount(count);
      }

      Alert.alert('Başarılı', `${count} yeni tarif eklendi.`);
    } catch (error) {
      Alert.alert('Hata', 'Tarifler yüklenirken sorun oluştu.');
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#E67E22" />
          <Text allowFontScaling={false} style={styles.backText}>Geri</Text>
        </TouchableOpacity>

        <Text allowFontScaling={false} style={styles.title}>
          🍽️ Toplu Tarif Yükleme
        </Text>

        <Text allowFontScaling={false} style={styles.subtitle}>
          Bu ekran proje verilerini hızlıca doldurmak için hazırlandı. Butona bir kez basınca eksik tarifler Firebase’e eklenir.
        </Text>

        <View style={styles.infoCard}>
          <Text allowFontScaling={false} style={styles.infoTitle}>Eklenecek İçerik</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• 100 farklı tarif</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• Çorba, kahvaltı, ana yemek, makarna, tatlı ve pratik kategorileri</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• Etiket sistemi: Fit, 5 Çayı, Öğrenci Evi, Airfryer, Ekonomik</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• Otomatik görsel ve puan bilgisi</Text>
        </View>

        <TouchableOpacity
          style={[styles.uploadButton, loading && styles.disabledButton]}
          onPress={handleUpload}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="cloud-upload" size={22} color="#fff" />
              <Text allowFontScaling={false} style={styles.uploadButtonText}>
                100 Tarifi Firebase'e Yükle
              </Text>
            </>
          )}
        </TouchableOpacity>

        {loading ? (
          <Text allowFontScaling={false} style={styles.loadingText}>
            Eklenen tarif sayısı: {addedCount}
          </Text>
        ) : null}

        <TouchableOpacity style={styles.homeButton} onPress={() => router.replace('/')}>
          <Text allowFontScaling={false} style={styles.homeButtonText}>
            Ana Sayfaya Dön
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#181411' },
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 80,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 18,
  },
  backText: {
    color: '#E67E22',
    fontWeight: '900',
    fontSize: 15,
  },
  title: {
    color: '#E67E22',
    fontSize: 29,
    fontWeight: '900',
    marginBottom: 10,
  },
  subtitle: {
    color: '#E7DDD3',
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    marginBottom: 18,
  },
  infoCard: {
    backgroundColor: '#F8EFE6',
    borderRadius: 20,
    padding: 16,
    marginBottom: 18,
  },
  infoTitle: {
    color: '#3E3028',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 10,
  },
  infoText: {
    color: '#6B5E55',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 22,
  },
  uploadButton: {
    backgroundColor: '#E67E22',
    height: 56,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
    marginBottom: 14,
  },
  disabledButton: {
    opacity: 0.7,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
  },
  loadingText: {
    color: '#E7DDD3',
    textAlign: 'center',
    fontWeight: '800',
    marginBottom: 12,
  },
  homeButton: {
    backgroundColor: '#2A211D',
    height: 52,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E67E22',
  },
  homeButtonText: {
    color: '#E67E22',
    fontSize: 15,
    fontWeight: '900',
  },
});