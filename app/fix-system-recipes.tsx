import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  collection,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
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

const fixedRecipes: Record<string, any> = {
  'Mercimek Çorbası': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2014/06/mercimek-corbasi-yemekcom.jpg',
    ingredients: [
      '1 su bardağı kırmızı mercimek',
      '1 adet kuru soğan',
      '1 adet havuç',
      '1 adet patates',
      '2 yemek kaşığı sıvı yağ',
      '1 yemek kaşığı tereyağı',
      '1 tatlı kaşığı tuz',
      '1 çay kaşığı karabiber',
      '6 su bardağı sıcak su',
    ],
    instructions:
      'Soğanı yemeklik doğrayın ve sıvı yağda kavurun.\n\nHavuç ve patatesi doğrayıp tencereye ekleyin.\n\nYıkanmış kırmızı mercimeği ilave edin.\n\nSıcak suyu ekleyip sebzeler yumuşayana kadar pişirin.\n\nÇorbayı blenderdan geçirin.\n\nTereyağı, tuz ve baharatları ekleyip birkaç dakika daha kaynatın.',
  },

  'Ezogelin Çorbası': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2014/06/ezogelin-corbasi-yemekcom.jpg',
    ingredients: [
      '1 su bardağı kırmızı mercimek',
      '2 yemek kaşığı bulgur',
      '2 yemek kaşığı pirinç',
      '1 adet kuru soğan',
      '1 yemek kaşığı domates salçası',
      '1 yemek kaşığı tereyağı',
      '1 tatlı kaşığı nane',
      '1 çay kaşığı pul biber',
      '6 su bardağı sıcak su',
    ],
    instructions:
      'Soğanı doğrayıp tereyağında kavurun.\n\nSalçayı ekleyip kokusu çıkana kadar karıştırın.\n\nMercimek, bulgur ve pirinci yıkayıp tencereye alın.\n\nSıcak suyu ekleyip malzemeler yumuşayana kadar pişirin.\n\nNane ve pul biberi ekleyin.\n\nKıvam aldıktan sonra sıcak servis edin.',
  },

  'Yayla Çorbası': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2014/06/yayla-corbasi-yemekcom.jpg',
    ingredients: [
      '1 çay bardağı pirinç',
      '1,5 su bardağı yoğurt',
      '1 adet yumurta sarısı',
      '1 yemek kaşığı un',
      '5 su bardağı su',
      '1 yemek kaşığı tereyağı',
      '1 tatlı kaşığı kuru nane',
      'Tuz',
    ],
    instructions:
      'Pirinci suyla birlikte tencereye alın ve yumuşayana kadar haşlayın.\n\nYoğurt, yumurta sarısı ve unu ayrı bir kapta çırpın.\n\nÇorbanın sıcak suyundan karışıma ekleyerek ılıştırın.\n\nYoğurtlu karışımı tencereye yavaşça ekleyin.\n\nKarıştırarak kaynatın.\n\nTereyağında naneyi yakıp çorbanın üzerine gezdirin.',
  },

  'Domates Çorbası': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2014/06/domates-corbasi-yemekcom.jpg',
    ingredients: [
      '5 adet domates',
      '1 yemek kaşığı tereyağı',
      '1 yemek kaşığı un',
      '1 su bardağı süt',
      '4 su bardağı su',
      'Tuz',
      'Karabiber',
      'Rendelenmiş kaşar peyniri',
    ],
    instructions:
      'Tereyağını tencerede eritin ve unu kokusu çıkana kadar kavurun.\n\nRendelenmiş domatesleri ekleyin.\n\nSuyu ilave edip karıştırarak pişirin.\n\nÇorba kıvam alınca sütü ekleyin.\n\nTuz ve karabiberle lezzetlendirin.\n\nServis ederken üzerine kaşar peyniri serpin.',
  },

  'Tarhana Çorbası': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2014/06/tarhana-corbasi-yemekcom.jpg',
    ingredients: [
      '4 yemek kaşığı tarhana',
      '1 yemek kaşığı domates salçası',
      '1 yemek kaşığı tereyağı',
      '1 diş sarımsak',
      '5 su bardağı su',
      'Tuz',
      'Nane',
      'Pul biber',
    ],
    instructions:
      'Tarhanayı bir bardak suyla açıp bekletin.\n\nTencerede tereyağını eritin.\n\nSalça ve sarımsağı ekleyip kavurun.\n\nTarhanalı karışımı ve kalan suyu ekleyin.\n\nSürekli karıştırarak koyulaşana kadar pişirin.\n\nBaharatlarla servis edin.',
  },

  'Sebze Çorbası': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2015/01/sebze-corbasi.jpg',
    ingredients: [
      '1 adet kabak',
      '1 adet havuç',
      '1 adet patates',
      '1 adet kuru soğan',
      '1 küçük kase brokoli',
      '2 yemek kaşığı zeytinyağı',
      '5 su bardağı su',
      'Tuz',
      'Karabiber',
    ],
    instructions:
      'Sebzeleri küçük parçalar halinde doğrayın.\n\nSoğanı zeytinyağında kavurun.\n\nDoğranmış sebzeleri ekleyip birkaç dakika çevirin.\n\nSıcak suyu ilave edin.\n\nSebzeler yumuşayana kadar pişirin.\n\nİsterseniz blenderdan geçirerek pürüzsüz hale getirin.',
  },

  'Menemen': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2014/10/menemen-yemekcom.jpg',
    ingredients: [
      '3 adet yumurta',
      '2 adet orta boy domates',
      '2 adet yeşil biber',
      '1 küçük soğan',
      '2 yemek kaşığı sıvı yağ',
      'Tuz',
      'Karabiber',
      'Pul biber',
    ],
    instructions:
      'Tavaya yağı ekleyip ısıtın.\n\nKüçük doğranmış soğanı ekleyip kavurun.\n\nDoğranmış biberleri ilave edin.\n\nDomatesleri ekleyip suyunu çekene kadar pişirin.\n\nTuz ve baharatları ekleyin.\n\nYumurtaları kırıp istediğiniz kıvamda pişirin.',
  },

  'Sucuklu Yumurta': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2015/02/sucuklu-yumurta-yemekcom.jpg',
    ingredients: [
      '2 adet yumurta',
      '8-10 dilim sucuk',
      '1 tatlı kaşığı tereyağı',
      'Tuz',
      'Pul biber',
    ],
    instructions:
      'Tereyağını tavada eritin.\n\nSucukları tavaya dizip hafifçe kızartın.\n\nYumurtaları sucukların üzerine kırın.\n\nTuz ve pul biber ekleyin.\n\nYumurtalar istediğiniz kıvama gelince sıcak servis edin.',
  },

  'Peynirli Omlet': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2015/05/peynirli-omlet-yemekcom.jpg',
    ingredients: [
      '2 adet yumurta',
      '2 yemek kaşığı beyaz peynir',
      '1 yemek kaşığı süt',
      '1 tatlı kaşığı tereyağı',
      'Tuz',
      'Karabiber',
    ],
    instructions:
      'Yumurtaları bir kaseye kırın.\n\nSüt, tuz ve karabiber ekleyip çırpın.\n\nTereyağını tavada eritin.\n\nYumurta karışımını tavaya dökün.\n\nPeyniri üzerine serpin.\n\nKısık ateşte pişirip sıcak servis edin.',
  },

  'Krep': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2015/01/krep-yemekcom.jpg',
    ingredients: [
      '2 adet yumurta',
      '1 su bardağı süt',
      '1 su bardağı un',
      'Yarım çay bardağı su',
      '1 tutam tuz',
      'Sıvı yağ',
    ],
    instructions:
      'Yumurta, süt ve suyu bir kapta çırpın.\n\nUnu azar azar ekleyerek pürüzsüz kıvam alın.\n\nTuz ekleyip karıştırın.\n\nTavayı hafifçe yağlayın.\n\nKarışımdan bir kepçe döküp iki tarafını da pişirin.\n\nSıcak veya ılık servis edin.',
  },

  'Pankek': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2015/01/pankek-yemekcom.jpg',
    ingredients: [
      '2 adet yumurta',
      '1 su bardağı süt',
      '1,5 su bardağı un',
      '2 yemek kaşığı şeker',
      '1 paket kabartma tozu',
      '1 paket vanilin',
      'Sıvı yağ',
    ],
    instructions:
      'Yumurta ve şekeri çırpın.\n\nSütü ekleyip karıştırın.\n\nUn, kabartma tozu ve vanilini ekleyin.\n\nAkışkan bir hamur elde edin.\n\nTavaya küçük porsiyonlar halinde dökün.\n\nİki tarafını da pişirip bal veya meyveyle servis edin.',
  },

  'Kaşarlı Tost': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2015/01/kasarli-tost.jpg',
    ingredients: [
      '2 dilim tost ekmeği',
      '2 dilim kaşar peyniri',
      '1 tatlı kaşığı tereyağı',
    ],
    instructions:
      'Tost ekmeklerinin arasına kaşar peynirini yerleştirin.\n\nDış yüzeylerine az miktarda tereyağı sürün.\n\nTost makinesinde kaşar eriyene kadar pişirin.\n\nSıcak servis edin.',
  },

  'Çılbır': {
    imageUrl: 'https://cdn.yemek.com/mncrop/940/625/uploads/2015/03/cilbir-yemekcom.jpg',
    ingredients: [
      '2 adet yumurta',
      '1 kase yoğurt',
      '1 diş sarımsak',
      '1 yemek kaşığı tereyağı',
      'Pul biber',
      'Tuz',
      'Su',
      'Sirke',
    ],
    instructions:
      'Yoğurdu sarımsak ve tuzla karıştırın.\n\nSuyu kaynatıp içine az sirke ekleyin.\n\nYumurtaları dikkatlice suya kırıp poşeleyin.\n\nSarımsaklı yoğurdu tabağa alın.\n\nÜzerine yumurtaları yerleştirin.\n\nTereyağında pul biber yakıp üzerine gezdirin.',
  },
};

export default function FixSystemRecipesScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [updatedCount, setUpdatedCount] = useState(0);

  const handleFix = async () => {
    Alert.alert(
      'Tarifleri Düzelt',
      'Çorba ve kahvaltı tarifleri daha kaliteli görsel, malzeme ve hazırlanış formatıyla güncellenecek.',
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Güncelle', onPress: fixRecipes },
      ]
    );
  };

  const fixRecipes = async () => {
    setLoading(true);
    setUpdatedCount(0);

    try {
      let count = 0;

      for (const title of Object.keys(fixedRecipes)) {
        const q = query(collection(db, 'Recipes'), where('title', '==', title));
        const snapshot = await getDocs(q);

        for (const recipeDoc of snapshot.docs) {
          await updateDoc(recipeDoc.ref, fixedRecipes[title]);
          count++;
          setUpdatedCount(count);
        }
      }

      Alert.alert('Başarılı', `${count} tarif güncellendi.`);
    } catch (error) {
      console.log(error);
      Alert.alert('Hata', 'Tarifler güncellenirken sorun oluştu.');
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
          ✨ Sistem Tariflerini Düzelt
        </Text>

        <Text allowFontScaling={false} style={styles.subtitle}>
          Bu ekran, toplu eklenen tarifleri daha düzenli ve kaliteli hale getirmek için kullanılır.
        </Text>

        <View style={styles.infoCard}>
          <Text allowFontScaling={false} style={styles.infoTitle}>Bu parçada düzeltilecekler</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• Çorba tarifleri</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• Kahvaltı tarifleri</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• Kaliteli görsel linkleri</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• Düzenli malzeme listesi</Text>
          <Text allowFontScaling={false} style={styles.infoText}>• Adım adım hazırlanış metni</Text>
        </View>

        <TouchableOpacity
          style={[styles.fixButton, loading && styles.disabledButton]}
          onPress={handleFix}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="sparkles" size={22} color="#fff" />
              <Text allowFontScaling={false} style={styles.fixButtonText}>
                Çorba ve Kahvaltıları Güncelle
              </Text>
            </>
          )}
        </TouchableOpacity>

        {loading ? (
          <Text allowFontScaling={false} style={styles.loadingText}>
            Güncellenen tarif sayısı: {updatedCount}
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
    fontSize: 28,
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
  fixButton: {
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
  fixButtonText: {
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