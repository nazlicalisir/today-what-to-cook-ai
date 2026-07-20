import { useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, db } from '../../firebaseConfig';

type Recipe = {
  id: string;
  title?: string;
  ingredients?: string[];
  instructions?: string;
  imageUrl?: string;
  rating?: string | number;
  category?: string;
  Kategori?: string;
  Kategor?: string;
  favoriteCount?: number;
};

const categories = [
  'Tümü',
  'Kahvaltı',
  'Makarna',
  'Ana Yemek',
  'Çorba',
  'Tatlı',
  'Pratik',
];

export default function HomeScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const router = useRouter();

  useEffect(() => {
    fetchRecipes();
  }, []);

  useEffect(() => {
    applyFilters(searchText, selectedCategory);
  }, [recipes, searchText, selectedCategory]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user?.email) {
        setCurrentUserEmail(user.email);
      } else {
        setCurrentUserEmail(null);
        setFavoriteIds([]);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [currentUserEmail]);

  const getRecipeCategory = (recipe: Recipe) => {
    return recipe.category || recipe.Kategori || recipe.Kategor || '';
  };

  const fetchRecipes = async () => {
    try {
      const recipeSnapshot = await getDocs(collection(db, 'Recipes'));
      const favoriteSnapshot = await getDocs(collection(db, 'Favorites'));

      const favoriteCounts: Record<string, number> = {};

      favoriteSnapshot.docs.forEach((doc) => {
        const recipeId = doc.data().recipeId;

        if (recipeId) {
          favoriteCounts[recipeId] = (favoriteCounts[recipeId] || 0) + 1;
        }
      });

      const data = recipeSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        favoriteCount: favoriteCounts[doc.id] || 0,
      })) as Recipe[];

      const sortedData = data.sort(
        (a, b) => (b.favoriteCount || 0) - (a.favoriteCount || 0)
      );

      setRecipes(sortedData);
      setFilteredRecipes(sortedData);
    } catch (error) {
      Alert.alert('Hata', 'Tarifler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    if (!currentUserEmail) return;

    try {
      const favoritesQuery = query(
        collection(db, 'Favorites'),
        where('userEmail', '==', currentUserEmail)
      );

      const snapshot = await getDocs(favoritesQuery);

      setFavoriteIds(snapshot.docs.map((doc) => doc.data().recipeId));
    } catch (error) {
      console.log(error);
    }
  };

  const applyFilters = (text: string, category: string) => {
    const normalizedText = text.trim().toLowerCase();

    let result = recipes;

    if (category !== 'Tümü') {
      result = result.filter((recipe) => {
        const recipeCategory = getRecipeCategory(recipe).trim().toLowerCase();
        const selected = category.trim().toLowerCase();

        return recipeCategory === selected;
      });
    }

    if (normalizedText) {
      result = result.filter((recipe) => {
        const ingredients = recipe.ingredients?.join(' ').toLowerCase() || '';
        const title = recipe.title?.toLowerCase() || '';

        return (
          ingredients.includes(normalizedText) ||
          title.includes(normalizedText)
        );
      });
    }

    const sortedResult = [...result].sort(
      (a, b) => (b.favoriteCount || 0) - (a.favoriteCount || 0)
    );

    setFilteredRecipes(sortedResult);
  };

  const toggleFavorite = async (item: Recipe) => {
    if (!currentUserEmail) {
      Alert.alert(
        'Uyarı',
        'Favorilere eklemek için giriş yapmalısın.'
      );
      return;
    }

    try {
      const favoriteQuery = query(
        collection(db, 'Favorites'),
        where('userEmail', '==', currentUserEmail),
        where('recipeId', '==', item.id)
      );

      const snapshot = await getDocs(favoriteQuery);

      if (!snapshot.empty) {
        await deleteDoc(snapshot.docs[0].ref);

        setFavoriteIds((prev) =>
          prev.filter((id) => id !== item.id)
        );
      } else {
        await addDoc(collection(db, 'Favorites'), {
          userEmail: currentUserEmail,
          recipeId: item.id,
          title: item.title || '',
          imageUrl: item.imageUrl || '',
          rating: item.rating || 0,
          ingredients: item.ingredients || [],
          instructions: item.instructions || '',
          category: getRecipeCategory(item),
        });

        setFavoriteIds((prev) => [...prev, item.id]);
      }

      fetchRecipes();
    } catch (error) {
      Alert.alert(
        'Hata',
        'Favori işlemi başarısız oldu.'
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E67E22" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text allowFontScaling={false} style={styles.header}>
        🔥 Bugün Ne Pişirsem?
      </Text>

      <TextInput
        allowFontScaling={false}
        style={styles.searchBar}
        placeholder="Malzeme yaz... (örn: yumurta)"
        placeholderTextColor="#B7AAA2"
        value={searchText}
        onChangeText={setSearchText}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryList}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category &&
                styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              allowFontScaling={false}
              style={[
                styles.categoryButtonText,
                selectedCategory === category &&
                  styles.categoryButtonTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text allowFontScaling={false} style={styles.emptyText}>
            Bu filtreye uygun tarif bulunamadı.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/recipe-detail',
                params: {
                  title: item.title || '',
                  ingredients: item.ingredients?.join(', ') || '',
                  instructions: item.instructions || '',
                  imageUrl: item.imageUrl || '',
                  rating: String(item.rating || ''),
                },
              })
            }
          >
            <View style={styles.imageWrapper}>
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.image} />
              ) : (
                <View style={styles.imagePlaceholder} />
              )}

              <View style={styles.overlay} />

              <View style={styles.ratingBadge}>
                <Text allowFontScaling={false} style={styles.ratingText}>
                  ⭐ {item.rating || '0'}
                </Text>
              </View>

              <View style={styles.favoriteCountBadge}>
                <Text allowFontScaling={false} style={styles.favoriteCountText}>
                  ⭐ {item.favoriteCount || 0} favori
                </Text>
              </View>

              <Text
                allowFontScaling={false}
                style={styles.imageTitle}
                numberOfLines={2}
              >
                {item.title}
              </Text>
            </View>

            <View style={styles.cardContent}>
              <TouchableOpacity
                style={[
                  styles.favoriteButton,
                  favoriteIds.includes(item.id) &&
                    styles.favoriteButtonActive,
                ]}
                onPress={() => toggleFavorite(item)}
              >
                <Text
                  allowFontScaling={false}
                  style={[
                    styles.favoriteButtonText,
                    favoriteIds.includes(item.id) &&
                      styles.favoriteButtonTextActive,
                  ]}
                >
                  {favoriteIds.includes(item.id)
                    ? '⭐ Favorilerde'
                    : '☆ Favoriye Ekle'}
                </Text>
              </TouchableOpacity>

              <Text
                allowFontScaling={false}
                numberOfLines={2}
                style={styles.ingredients}
              >
                🥕 {item.ingredients?.join(', ')}
              </Text>

              <Text
                allowFontScaling={false}
                numberOfLines={2}
                style={styles.instructions}
              >
                {item.instructions}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181411',
    paddingHorizontal: 16,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#181411',
  },

  header: {
    fontSize: 23,
    fontWeight: '900',
    color: '#E67E22',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 14,
  },

  searchBar: {
    backgroundColor: '#2A211D',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
    color: '#fff',
    fontSize: 15,
    marginBottom: 12,
  },

  categoryScroll: {
    height: 58,
    marginBottom: 16,
  },

  categoryList: {
    gap: 8,
    paddingRight: 16,
    paddingTop: 4,
    paddingBottom: 10,
  },

  categoryButton: {
    backgroundColor: '#2A211D',
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3E3028',
  },

  categoryButtonActive: {
    backgroundColor: '#E67E22',
    borderColor: '#E67E22',
  },

  categoryButtonText: {
    color: '#F5EDE4',
    fontWeight: '800',
    fontSize: 13,
  },

  categoryButtonTextActive: {
    color: '#fff',
  },

  listContent: {
    paddingBottom: 120,
  },

  emptyText: {
    color: '#F8EFE6',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 15,
  },

  card: {
    backgroundColor: '#F8EFE6',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
  },

  imageWrapper: {
    position: 'relative',
  },

  image: {
    width: '100%',
    height: 205,
  },

  imagePlaceholder: {
    width: '100%',
    height: 205,
    backgroundColor: '#3E3028',
  },

  overlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.30)',
  },

  imageTitle: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
  },

  ratingBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#F07F2F',
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },

  ratingText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 13,
  },

  favoriteCountBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },

  favoriteCountText: {
    color: '#3E3028',
    fontWeight: '900',
    fontSize: 12,
  },

  cardContent: {
    padding: 14,
  },

  favoriteButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8DDD2',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
    marginBottom: 12,
  },

  favoriteButtonActive: {
    backgroundColor: '#E67E22',
  },

  favoriteButtonText: {
    color: '#3E3028',
    fontWeight: '900',
    fontSize: 13,
  },

  favoriteButtonTextActive: {
    color: '#fff',
  },

  ingredients: {
    color: '#B05E1B',
    fontWeight: '800',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 8,
  },

  instructions: {
    color: '#5C5147',
    fontSize: 14,
    lineHeight: 21,
  },
});