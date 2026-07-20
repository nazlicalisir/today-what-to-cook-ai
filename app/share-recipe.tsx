import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, db } from '../firebaseConfig';

const categories = ['Kahvaltı', 'Makarna', 'Ana Yemek', 'Tatlı', 'Pratik'];

export default function ShareRecipeScreen() {
  const router = useRouter();

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [category, setCategory] = useState('Kahvaltı');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserEmail(user?.email ?? null);
    });

    return unsubscribe;
  }, []);

  const handleShare = async () => {
    if (!userEmail) {
      Alert.alert('Uyarı', 'Tarif paylaşmak için giriş yapmalısın.');
      return;
    }

    if (!title.trim() || !ingredients.trim() || !instructions.trim()) {
      Alert.alert('Hata', 'Tarif adı, malzemeler ve hazırlanış alanları zorunludur.');
      return;
    }

    try {
      const ingredientList = ingredients
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);

      await addDoc(collection(db, 'Recipes'), {
        title: title.trim(),
        imageUrl: imageUrl.trim(),
        ingredients: ingredientList,
        instructions: instructions.trim(),
        category,
        rating: '0.0',
        createdBy: userEmail,
        likes: 0,
        comments: 0,
        saves: 0,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Başarılı', 'Tarifin paylaşıldı.');
      router.replace('/');
    } catch (error) {
      Alert.alert('Hata', 'Tarif paylaşılırken sorun oluştu.');
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#E67E22" />
            <Text allowFontScaling={false} style={styles.backText}>Geri</Text>
          </TouchableOpacity>

          <Text allowFontScaling={false} style={styles.title}>🍳 Tarif Paylaş</Text>
          <Text allowFontScaling={false} style={styles.subtitle}>
            Kendi tarifini ekleyerek diğer kullanıcılarla paylaşabilirsin.
          </Text>

          <TextInput
            allowFontScaling={false}
            placeholder="Tarif adı"
            placeholderTextColor="#9A8F88"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Görsel linki"
            placeholderTextColor="#9A8F88"
            value={imageUrl}
            onChangeText={setImageUrl}
            style={styles.input}
            autoCapitalize="none"
          />

          <Text allowFontScaling={false} style={styles.label}>Kategori seç</Text>

          <View style={styles.categoryArea}>
            {categories.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.categoryButton,
                  category === item && styles.categoryButtonActive,
                ]}
                onPress={() => setCategory(item)}
              >
                <Text
                  allowFontScaling={false}
                  style={[
                    styles.categoryText,
                    category === item && styles.categoryTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            allowFontScaling={false}
            placeholder="Malzemeler (virgülle ayır: yumurta, domates, biber)"
            placeholderTextColor="#9A8F88"
            value={ingredients}
            onChangeText={setIngredients}
            style={[styles.input, styles.textArea]}
            multiline
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Hazırlanış"
            placeholderTextColor="#9A8F88"
            value={instructions}
            onChangeText={setInstructions}
            style={[styles.input, styles.textAreaLarge]}
            multiline
          />

          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Text allowFontScaling={false} style={styles.shareButtonText}>
              Tarifi Paylaş
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#181411',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 120,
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
    marginBottom: 8,
  },
  subtitle: {
    color: '#E7DDD3',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 21,
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#2A211D',
    color: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
    fontSize: 15,
    marginBottom: 12,
  },
  label: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 10,
  },
  categoryArea: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  categoryButton: {
    backgroundColor: '#2A211D',
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3E3028',
  },
  categoryButtonActive: {
    backgroundColor: '#E67E22',
    borderColor: '#E67E22',
  },
  categoryText: {
    color: '#E7DDD3',
    fontWeight: '800',
    fontSize: 13,
  },
  categoryTextActive: {
    color: '#fff',
  },
  textArea: {
    height: 92,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  textAreaLarge: {
    height: 140,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  shareButton: {
    backgroundColor: '#E67E22',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
  },
});