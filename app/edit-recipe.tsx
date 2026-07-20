import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, updateDoc } from 'firebase/firestore';
import { useState } from 'react';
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
import { db } from '../firebaseConfig';

const categories = ['Kahvaltı', 'Makarna', 'Ana Yemek', 'Çorba', 'Tatlı', 'Pratik'];

export default function EditRecipeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const recipeId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [title, setTitle] = useState(
    Array.isArray(params.title) ? params.title[0] : params.title || ''
  );

  const [imageUrl, setImageUrl] = useState(
    Array.isArray(params.imageUrl) ? params.imageUrl[0] : params.imageUrl || ''
  );

  const [category, setCategory] = useState(
    Array.isArray(params.category) ? params.category[0] : params.category || 'Pratik'
  );

  const [ingredients, setIngredients] = useState(
    Array.isArray(params.ingredients) ? params.ingredients[0] : params.ingredients || ''
  );

  const [instructions, setInstructions] = useState(
    Array.isArray(params.instructions) ? params.instructions[0] : params.instructions || ''
  );

  const handleUpdate = async () => {
    if (!recipeId) {
      Alert.alert('Hata', 'Tarif bilgisi bulunamadı.');
      return;
    }

    if (!title.trim() || !ingredients.trim() || !instructions.trim()) {
      Alert.alert('Hata', 'Tarif adı, malzemeler ve hazırlanış alanları boş bırakılamaz.');
      return;
    }

    try {
      const ingredientList = ingredients
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);

      await updateDoc(doc(db, 'Recipes', recipeId), {
        title: title.trim(),
        imageUrl: imageUrl.trim(),
        category,
        ingredients: ingredientList,
        instructions: instructions.trim(),
      });

      Alert.alert('Başarılı', 'Tarif güncellendi.');
      router.replace('/(tabs)/profile');
    } catch (error) {
      Alert.alert('Hata', 'Tarif güncellenirken sorun oluştu.');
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
            <Text allowFontScaling={false} style={styles.backText}>
              Geri
            </Text>
          </TouchableOpacity>

          <Text allowFontScaling={false} style={styles.title}>
            ✏️ Tarifi Düzenle
          </Text>

          <Text allowFontScaling={false} style={styles.subtitle}>
            Paylaştığın tarifi buradan güncelleyebilirsin.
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
            autoCapitalize="none"
            style={styles.input}
          />

          <Text allowFontScaling={false} style={styles.label}>
            Kategori
          </Text>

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
            placeholder="Malzemeler"
            placeholderTextColor="#9A8F88"
            value={ingredients}
            onChangeText={setIngredients}
            multiline
            style={[styles.input, styles.textArea]}
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Hazırlanış"
            placeholderTextColor="#9A8F88"
            value={instructions}
            onChangeText={setInstructions}
            multiline
            style={[styles.input, styles.textAreaLarge]}
          />

          <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
            <Text allowFontScaling={false} style={styles.updateButtonText}>
              Güncelle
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
  updateButton: {
    backgroundColor: '#E67E22',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
  },
});