import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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

type AppUser = {
  id: string;
  email?: string;
  displayName?: string;
  fullName?: string;
  photoUrl?: string;
  city?: string;
};

type Recipe = {
  id: string;
  title?: string;
  imageUrl?: string;
  ingredients?: string[];
  instructions?: string;
  rating?: string | number;
  category?: string;
  favoriteCount?: number;
  matchCount?: number;
  matchedIngredients?: string[];
  aiReason?: string;
};

const quickIngredients = [
  'Yumurta',
  'Tavuk',
  'Patates',
  'Makarna',
  'Domates',
  'Mercimek',
  'Süt',
  'Un',
  'Peynir',
  'Soğan',
];

const discoverChips = [
  'Hızlı',
  'Sağlıklı',
  'Ekonomik',
  'Vejetaryen',
  'Tatlı Krizi',
  'Misafir Menüsü',
  'Çorba',
  'Airfryer',
];

const collections = [
  { title: '30 Dakikada Hazır', icon: 'time', text: 'Az zamanda pratik lezzetler.' },
  { title: 'Öğrenci Evi', icon: 'wallet', text: 'Ekonomik ve kolay tarifler.' },
  { title: 'En Çok Favorilenenler', icon: 'star', text: 'Kullanıcıların en çok kaydettiği tarifler.' },
  { title: '5 Çayı Tarifleri', icon: 'cafe', text: 'Çay yanına yakışan lezzetler.' },
  { title: 'Hafif ve Fit', icon: 'leaf', text: 'Daha sağlıklı seçenekler.' },
  { title: 'Misafir Sofrası', icon: 'people', text: 'Sunumu güçlü tarif fikirleri.' },
];

export default function ExploreScreen() {
  const router = useRouter();

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [trendRecipes, setTrendRecipes] = useState<Recipe[]>([]);
  const [matchedRecipes, setMatchedRecipes] = useState<Recipe[]>([]);
  const [collectionRecipes, setCollectionRecipes] = useState<Recipe[]>([]);
  const [selectedCollection, setSelectedCollection] = useState('');
  const [chipRecipes, setChipRecipes] = useState<Recipe[]>([]);
  const [selectedChip, setSelectedChip] = useState('');
  const [ingredientText, setIngredientText] = useState('');
  const [aiText, setAiText] = useState('');
  const [aiRecipes, setAiRecipes] = useState<Recipe[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [followingList, setFollowingList] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDiscoverData();
    fetchUsers();
    fetchFollowing();
  }, []);

  const lower = (value?: string) => (value || '').toLowerCase();

  const fetchDiscoverData = async () => {
    try {
      const recipeSnapshot = await getDocs(collection(db, 'Recipes'));
      const favoriteSnapshot = await getDocs(collection(db, 'Favorites'));

      const favoriteCounts: Record<string, number> = {};

      favoriteSnapshot.docs.forEach((docItem) => {
        const recipeId = docItem.data().recipeId;
        if (recipeId) {
          favoriteCounts[recipeId] = (favoriteCounts[recipeId] || 0) + 1;
        }
      });

      const data = recipeSnapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
        favoriteCount: favoriteCounts[docItem.id] || 0,
      })) as Recipe[];

      const sorted = [...data].sort(
        (a, b) => (b.favoriteCount || 0) - (a.favoriteCount || 0)
      );

      setRecipes(data);
      setTrendRecipes(sorted.slice(0, 5));
    } catch (error) {
      console.log('Keşfet verileri alınamadı:', error);
      Alert.alert('Hata', 'Keşfet verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'Users'));
      const currentEmail = auth.currentUser?.email;

      const data = snapshot.docs
        .map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }))
        .filter((item: any) => item.email && item.email !== currentEmail);

      setUsers(data as AppUser[]);
    } catch (error) {
      console.log('Kullanıcılar alınamadı:', error);
    }
  };

  const fetchFollowing = async () => {
    const currentEmail = auth.currentUser?.email;

    if (!currentEmail) {
      setFollowingList([]);
      return;
    }

    try {
      const q = query(
        collection(db, 'Follows'),
        where('followerEmail', '==', currentEmail)
      );

      const snapshot = await getDocs(q);

      const followingEmails = snapshot.docs.map(
        (docItem) => docItem.data().followingEmail
      );

      setFollowingList(followingEmails);
    } catch (error) {
      console.log('Takip edilenler alınamadı:', error);
    }
  };

  const handleFollow = async (user: AppUser) => {
    const currentEmail = auth.currentUser?.email;

    if (!currentEmail) {
      Alert.alert('Giriş Gerekli', 'Kullanıcı takip etmek için giriş yapmalısın.');
      return;
    }

    if (!user.email) return;

    try {
      const followId = `${currentEmail}_${user.email}`;

      await setDoc(doc(db, 'Follows', followId), {
        followerEmail: currentEmail,
        followingEmail: user.email,
        followingName: user.displayName || user.fullName || 'Kullanıcı',
        followingPhoto: user.photoUrl || '',
        followingCity: user.city || '',
        createdAt: new Date(),
      });

      await fetchFollowing();

      Alert.alert(
        'Başarılı',
        `${user.displayName || user.fullName || 'Kullanıcı'} takip edildi.`
      );
    } catch (error) {
      console.log('Takip hatası:', error);
      Alert.alert('Hata', 'Takip işlemi yapılamadı.');
    }
  };

  const handleUnfollow = async (user: AppUser) => {
    const currentEmail = auth.currentUser?.email;

    if (!currentEmail || !user.email) return;

    try {
      const followId = `${currentEmail}_${user.email}`;

      await deleteDoc(doc(db, 'Follows', followId));

      await fetchFollowing();

      Alert.alert('Bilgi', 'Takip bırakıldı.');
    } catch (error) {
      console.log('Takibi bırakma hatası:', error);
      Alert.alert('Hata', 'Takip bırakma işlemi yapılamadı.');
    }
  };

  const openRecipe = (item: Recipe) => {
    router.push({
      pathname: '/recipe-detail',
      params: {
        title: item.title || '',
        ingredients: item.ingredients?.join(', ') || '',
        instructions: item.instructions || '',
        imageUrl: item.imageUrl || '',
        rating: String(item.rating || '0'),
      },
    });
  };

  const runAiAssistant = () => {
    const text = aiText.trim().toLowerCase();

    if (!text) {
      Alert.alert('Uyarı', 'Lütfen bir istek veya malzeme yaz.');
      return;
    }

    const possibleIngredients = [
      'tavuk',
      'patates',
      'yumurta',
      'makarna',
      'domates',
      'mercimek',
      'süt',
      'un',
      'peynir',
      'soğan',
      'bulgur',
      'pirinç',
      'yoğurt',
      'kabak',
      'havuç',
      'nohut',
      'kıyma',
      'et',
      'mantar',
      'salça',
      'biber',
      'muz',
      'çikolata',
      'yulaf',
    ];

    const detectedIngredients = possibleIngredients.filter((item) =>
      text.includes(item)
    );

    const wantsQuick =
      text.includes('hızlı') ||
      text.includes('pratik') ||
      text.includes('kolay') ||
      text.includes('az zaman');

    const wantsHealthy =
      text.includes('sağlıklı') ||
      text.includes('fit') ||
      text.includes('hafif') ||
      text.includes('diyet');

    const wantsSweet =
      text.includes('tatlı') ||
      text.includes('şeker') ||
      text.includes('çikolata') ||
      text.includes('kriz');

    const wantsSoup = text.includes('çorba') || text.includes('sıcak');

    const wantsGuest =
      text.includes('misafir') ||
      text.includes('özel') ||
      text.includes('akşam yemeği');

    const wantsCheap =
      text.includes('ucuz') ||
      text.includes('ekonomik') ||
      text.includes('öğrenci');

    const scored = recipes
      .map((recipe) => {
        let score = 0;

        const recipeTitle = lower(recipe.title);
        const recipeCategory = lower(recipe.category);
        const recipeIngredients =
          recipe.ingredients?.map((item) => item.toLowerCase()) || [];

        const matched = detectedIngredients.filter((userItem) =>
          recipeIngredients.some((recipeItem) => recipeItem.includes(userItem))
        );

        score += matched.length * 10;

        if (detectedIngredients.length > 0 && matched.length === 0) {
          score = 0;
        }

        if (
          wantsQuick &&
          (recipeCategory.includes('pratik') ||
            recipeTitle.includes('tost') ||
            recipeTitle.includes('makarna') ||
            recipeTitle.includes('menemen'))
        ) {
          score += 2;
        }

        if (
          wantsHealthy &&
          (recipeTitle.includes('salata') ||
            recipeTitle.includes('fit') ||
            recipeTitle.includes('sebze') ||
            recipeTitle.includes('yulaf'))
        ) {
          score += 2;
        }

        if (wantsSweet && recipeCategory.includes('tatlı')) {
          score += 2;
        }

        if (
          wantsSoup &&
          (recipeCategory.includes('çorba') || recipeTitle.includes('çorbası'))
        ) {
          score += 2;
        }

        if (
          wantsGuest &&
          (recipeTitle.includes('tavuk') ||
            recipeTitle.includes('köfte') ||
            recipeTitle.includes('fırın') ||
            recipeTitle.includes('baklava'))
        ) {
          score += 2;
        }

        if (
          wantsCheap &&
          (recipeTitle.includes('makarna') ||
            recipeTitle.includes('patates') ||
            recipeTitle.includes('mercimek') ||
            recipeTitle.includes('nohut') ||
            recipeTitle.includes('tost'))
        ) {
          score += 2;
        }

        score += (recipe.favoriteCount || 0) * 0.5;

        let reason = 'Yazdığın isteğe göre uygun bir tarif olduğu için önerildi.';

        if (matched.length > 0) {
          reason = `${matched.join(', ')} malzemeleri tarifle eşleşti.`;
        } else if (wantsQuick) {
          reason = 'Pratik ve hızlı hazırlanabilecek tarifler arasından seçildi.';
        } else if (wantsHealthy) {
          reason = 'Daha hafif ve sağlıklı seçeneklere yakın olduğu için önerildi.';
        } else if (wantsSweet) {
          reason = 'Tatlı isteğine uygun olduğu için önerildi.';
        } else if (wantsSoup) {
          reason = 'Çorba isteğine uygun olduğu için önerildi.';
        }

        return {
          ...recipe,
          matchCount: matched.length,
          matchedIngredients: matched,
          aiReason: reason,
          aiScore: score,
        } as Recipe & { aiScore: number };
      })
      .filter((recipe) => recipe.aiScore > 0)
      .sort((a, b) => b.aiScore - a.aiScore)
      .slice(0, 6);

    setAiRecipes(scored);

    if (scored.length === 0) {
      Alert.alert(
        'Sonuç Bulunamadı',
        'Bu isteğe uygun tarif bulunamadı. Daha farklı malzemeler yazabilirsin.'
      );
    }
  };

  const clearAiAssistant = () => {
    setAiText('');
    setAiRecipes([]);
  };

  const suggestRandomRecipe = () => {
    if (recipes.length === 0) {
      Alert.alert('Bilgi', 'Henüz önerilecek tarif bulunamadı.');
      return;
    }

    const randomIndex = Math.floor(Math.random() * recipes.length);
    openRecipe(recipes[randomIndex]);
  };

  const addQuickIngredient = (ingredient: string) => {
    const currentItems = ingredientText
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    if (currentItems.includes(ingredient.toLowerCase())) return;

    setIngredientText(
      ingredientText.trim() ? `${ingredientText}, ${ingredient}` : ingredient
    );
  };

  const findRecipesByIngredients = () => {
    const userIngredients = ingredientText
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    if (userIngredients.length === 0) {
      Alert.alert('Uyarı', 'Lütfen en az bir malzeme gir.');
      return;
    }

    const results = recipes
      .map((recipe) => {
        const recipeIngredients =
          recipe.ingredients?.map((item) => item.toLowerCase()) || [];

        const matched = userIngredients.filter((userItem) =>
          recipeIngredients.some((recipeItem) => recipeItem.includes(userItem))
        );

        return {
          ...recipe,
          matchCount: matched.length,
          matchedIngredients: matched,
        };
      })
      .filter((recipe) => (recipe.matchCount || 0) > 0)
      .sort((a, b) => (b.matchCount || 0) - (a.matchCount || 0));

    setMatchedRecipes(results);

    if (results.length === 0) {
      Alert.alert(
        'Sonuç Bulunamadı',
        'Bu malzemelerle eşleşen tarif bulunamadı. Farklı malzemeler deneyebilirsin.'
      );
    }
  };

  const clearIngredientSearch = () => {
    setIngredientText('');
    setMatchedRecipes([]);
  };

  const openCollection = (title: string) => {
    setSelectedCollection(title);

    let filtered: Recipe[] = [];

    if (title === 'En Çok Favorilenenler') {
      filtered = [...recipes].sort(
        (a, b) => (b.favoriteCount || 0) - (a.favoriteCount || 0)
      );
    } else if (title === '30 Dakikada Hazır') {
      filtered = recipes.filter(
        (item) =>
          lower(item.category).includes('pratik') ||
          lower(item.title).includes('hızlı') ||
          lower(item.title).includes('kolay') ||
          lower(item.title).includes('tost') ||
          lower(item.title).includes('makarna')
      );
    } else if (title === 'Öğrenci Evi') {
      filtered = recipes.filter(
        (item) =>
          lower(item.category).includes('makarna') ||
          lower(item.category).includes('pratik') ||
          lower(item.title).includes('tost') ||
          lower(item.title).includes('menemen') ||
          lower(item.title).includes('patates') ||
          lower(item.title).includes('makarna') ||
          lower(item.title).includes('kısır')
      );
    } else if (title === '5 Çayı Tarifleri') {
      filtered = recipes.filter(
        (item) =>
          lower(item.category).includes('tatlı') ||
          lower(item.title).includes('kurabiye') ||
          lower(item.title).includes('kek') ||
          lower(item.title).includes('poğaça') ||
          lower(item.title).includes('börek') ||
          lower(item.title).includes('kısır') ||
          lower(item.title).includes('patates salatası')
      );
    } else if (title === 'Hafif ve Fit') {
      filtered = recipes.filter(
        (item) =>
          lower(item.title).includes('salata') ||
          lower(item.title).includes('fit') ||
          lower(item.title).includes('ızgara') ||
          lower(item.title).includes('sebze') ||
          lower(item.title).includes('yulaf') ||
          lower(item.title).includes('smoothie') ||
          lower(item.category).includes('çorba')
      );
    } else if (title === 'Misafir Sofrası') {
      filtered = recipes.filter(
        (item) =>
          lower(item.title).includes('tavuk') ||
          lower(item.title).includes('köfte') ||
          lower(item.title).includes('baklava') ||
          lower(item.title).includes('karnıyarık') ||
          lower(item.title).includes('fırın') ||
          (item.favoriteCount || 0) >= 1
      );
    }

    setCollectionRecipes(filtered.slice(0, 20));

    if (filtered.length === 0) {
      Alert.alert('Bilgi', `${title} için uygun tarif bulunamadı.`);
    }
  };

  const openChip = (chip: string) => {
    setSelectedChip(chip);

    let filtered: Recipe[] = [];

    if (chip === 'Hızlı') {
      filtered = recipes.filter(
        (item) =>
          lower(item.category).includes('pratik') ||
          lower(item.title).includes('tost') ||
          lower(item.title).includes('menemen') ||
          lower(item.title).includes('makarna') ||
          lower(item.title).includes('sandviç') ||
          lower(item.title).includes('wrap')
      );
    } else if (chip === 'Sağlıklı') {
      filtered = recipes.filter(
        (item) =>
          lower(item.title).includes('salata') ||
          lower(item.title).includes('fit') ||
          lower(item.title).includes('sebze') ||
          lower(item.title).includes('yulaf') ||
          lower(item.title).includes('detoks') ||
          lower(item.title).includes('smoothie')
      );
    } else if (chip === 'Ekonomik') {
      filtered = recipes.filter(
        (item) =>
          lower(item.title).includes('patates') ||
          lower(item.title).includes('makarna') ||
          lower(item.title).includes('mercimek') ||
          lower(item.title).includes('nohut') ||
          lower(item.title).includes('bulgur') ||
          lower(item.title).includes('tost') ||
          lower(item.title).includes('kısır')
      );
    } else if (chip === 'Vejetaryen') {
      filtered = recipes.filter(
        (item) =>
          lower(item.title).includes('sebze') ||
          lower(item.title).includes('salata') ||
          lower(item.title).includes('humus') ||
          lower(item.title).includes('mücver') ||
          lower(item.title).includes('zeytinyağlı') ||
          lower(item.title).includes('imam bayıldı') ||
          lower(item.title).includes('kinoa')
      );
    } else if (chip === 'Tatlı Krizi') {
      filtered = recipes.filter((item) => lower(item.category).includes('tatlı'));
    } else if (chip === 'Misafir Menüsü') {
      filtered = recipes.filter(
        (item) =>
          lower(item.title).includes('baklava') ||
          lower(item.title).includes('karnıyarık') ||
          lower(item.title).includes('köfte') ||
          lower(item.title).includes('tavuk') ||
          lower(item.title).includes('fırın') ||
          lower(item.title).includes('tiramisü') ||
          lower(item.title).includes('tiramisu')
      );
    } else if (chip === 'Çorba') {
      filtered = recipes.filter(
        (item) =>
          lower(item.category).includes('çorba') ||
          lower(item.title).includes('çorbası')
      );
    } else if (chip === 'Airfryer') {
      filtered = recipes.filter((item) => lower(item.title).includes('airfryer'));
    }

    setChipRecipes(filtered.slice(0, 20));

    if (filtered.length === 0) {
      Alert.alert('Bilgi', `${chip} için uygun tarif bulunamadı.`);
    }
  };

  const clearCollection = () => {
    setSelectedCollection('');
    setCollectionRecipes([]);
  };

  const clearChip = () => {
    setSelectedChip('');
    setChipRecipes([]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E67E22" />
      </View>
    );
  }

  const heroRecipe = trendRecipes[0] || recipes[0];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text allowFontScaling={false} style={styles.header}>🧭 Keşfet</Text>

        <Text allowFontScaling={false} style={styles.subtitle}>
          Elindeki malzemeleri yaz, sana en uygun tarifleri birlikte bulalım.
        </Text>

        {heroRecipe ? (
          <TouchableOpacity
            style={styles.heroCard}
            activeOpacity={0.9}
            onPress={() => openRecipe(heroRecipe)}
          >
            {heroRecipe.imageUrl ? (
              <Image source={{ uri: heroRecipe.imageUrl }} style={styles.heroImage} />
            ) : (
              <View style={styles.heroPlaceholder} />
            )}

            <View style={styles.heroOverlay} />

            <View style={styles.heroContent}>
              <Text allowFontScaling={false} style={styles.heroLabel}>
                🔥 Editörün Seçimi
              </Text>

              <Text allowFontScaling={false} style={styles.heroTitle} numberOfLines={2}>
                {heroRecipe.title}
              </Text>

              <View style={styles.heroBadges}>
                <Text allowFontScaling={false} style={styles.heroBadge}>⭐ {heroRecipe.rating || '0'}</Text>
                <Text allowFontScaling={false} style={styles.heroBadge}>💾 {heroRecipe.favoriteCount || 0} favori</Text>
                <Text allowFontScaling={false} style={styles.heroBadge}>{heroRecipe.category || 'Tarif'}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ) : null}

        <View style={styles.aiBox}>
          <View style={styles.smartHeaderRow}>
            <View>
              <Text allowFontScaling={false} style={styles.smartTitle}>🤖 Yapay Zekâ Tarif Asistanı</Text>
              <Text allowFontScaling={false} style={styles.smartSubtitle}>
                Malzemeni ve isteğini yaz, sana akıllı tarif önerileri sunsun.
              </Text>
            </View>

            <Ionicons name="bulb" size={26} color="#E67E22" />
          </View>

          <TextInput
            allowFontScaling={false}
            style={styles.aiInput}
            placeholder="Örn: evde tavuk patates yoğurt var pratik bir şey istiyorum"
            placeholderTextColor="#9A8F88"
            value={aiText}
            onChangeText={setAiText}
            multiline
          />

          <View style={styles.smartButtonRow}>
            <TouchableOpacity style={styles.findButton} onPress={runAiAssistant}>
              <Ionicons name="sparkles" size={20} color="#fff" />
              <Text allowFontScaling={false} style={styles.findButtonText}>Yapay Zekâya Sor</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.clearButton} onPress={clearAiAssistant}>
              <Text allowFontScaling={false} style={styles.clearButtonText}>Temizle</Text>
            </TouchableOpacity>
          </View>
        </View>

        {aiRecipes.length > 0 ? (
          <>
            <Text allowFontScaling={false} style={styles.sectionTitle}>Yapay Zekâ Önerileri</Text>
            {aiRecipes.map((item) => (
              <RecipeSmallCard key={item.id} item={item} onPress={() => openRecipe(item)} ai />
            ))}
          </>
        ) : null}

        <View style={styles.smartBox}>
          <View style={styles.smartHeaderRow}>
            <View>
              <Text allowFontScaling={false} style={styles.smartTitle}>🧠 Elimde Ne Var?</Text>
              <Text allowFontScaling={false} style={styles.smartSubtitle}>
                Malzemeleri virgülle ayırarak yaz.
              </Text>
            </View>

            <Ionicons name="sparkles" size={26} color="#E67E22" />
          </View>

          <TextInput
            allowFontScaling={false}
            style={styles.ingredientInput}
            placeholder="Örn: tavuk, patates, soğan"
            placeholderTextColor="#9A8F88"
            value={ingredientText}
            onChangeText={setIngredientText}
            multiline
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickIngredientRow}
          >
            {quickIngredients.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.quickIngredientChip}
                onPress={() => addQuickIngredient(item)}
              >
                <Text allowFontScaling={false} style={styles.quickIngredientText}>+ {item}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.smartButtonRow}>
            <TouchableOpacity style={styles.findButton} onPress={findRecipesByIngredients}>
              <Ionicons name="search" size={20} color="#fff" />
              <Text allowFontScaling={false} style={styles.findButtonText}>Tarif Bul</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.clearButton} onPress={clearIngredientSearch}>
              <Text allowFontScaling={false} style={styles.clearButtonText}>Temizle</Text>
            </TouchableOpacity>
          </View>
        </View>

        {matchedRecipes.length > 0 ? (
          <>
            <Text allowFontScaling={false} style={styles.sectionTitle}>
              Malzemelerine Uygun Tarifler
            </Text>
            {matchedRecipes.map((item) => (
              <RecipeSmallCard key={item.id} item={item} onPress={() => openRecipe(item)} match />
            ))}
          </>
        ) : null}

        <TouchableOpacity style={styles.randomButton} onPress={suggestRandomRecipe}>
          <Ionicons name="shuffle" size={21} color="#fff" />
          <Text allowFontScaling={false} style={styles.randomButtonText}>
            Bana Rastgele Tarif Öner
          </Text>
        </TouchableOpacity>

        <Text allowFontScaling={false} style={styles.sectionTitle}>Akıllı Keşif</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {discoverChips.map((chip) => (
            <TouchableOpacity
              key={chip}
              style={[styles.chip, selectedChip === chip && styles.chipActive]}
              onPress={() => openChip(chip)}
            >
              <Text
                allowFontScaling={false}
                style={[styles.chipText, selectedChip === chip && styles.chipTextActive]}
              >
                {chip}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {chipRecipes.length > 0 ? (
          <>
            <View style={styles.collectionResultHeader}>
              <Text allowFontScaling={false} style={styles.sectionTitle}>{selectedChip}</Text>
              <TouchableOpacity onPress={clearChip}>
                <Text allowFontScaling={false} style={styles.clearCollectionText}>Kapat</Text>
              </TouchableOpacity>
            </View>

            {chipRecipes.map((item) => (
              <RecipeSmallCard key={item.id} item={item} onPress={() => openRecipe(item)} />
            ))}
          </>
        ) : null}

        <Text allowFontScaling={false} style={styles.sectionTitle}>Dinamik Koleksiyonlar</Text>

        <View style={styles.collectionGrid}>
          {collections.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={[
                styles.collectionCard,
                selectedCollection === item.title && styles.collectionCardActive,
              ]}
              onPress={() => openCollection(item.title)}
            >
              <Ionicons name={item.icon as any} size={26} color="#E67E22" />
              <Text allowFontScaling={false} style={styles.collectionTitle}>{item.title}</Text>
              <Text allowFontScaling={false} style={styles.collectionText}>{item.text}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {collectionRecipes.length > 0 ? (
          <>
            <View style={styles.collectionResultHeader}>
              <Text allowFontScaling={false} style={styles.sectionTitle}>
                {selectedCollection}
              </Text>
              <TouchableOpacity onPress={clearCollection}>
                <Text allowFontScaling={false} style={styles.clearCollectionText}>Kapat</Text>
              </TouchableOpacity>
            </View>

            {collectionRecipes.map((item) => (
              <RecipeSmallCard key={item.id} item={item} onPress={() => openRecipe(item)} />
            ))}
          </>
        ) : null}

        <Text allowFontScaling={false} style={styles.sectionTitle}>👨‍🍳 Popüler Şefler</Text>

        {users.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text allowFontScaling={false} style={styles.emptyText}>
              Henüz listelenecek kullanıcı yok.
            </Text>
          </View>
        ) : (
          users.slice(0, 10).map((user) => {
            const isFollowing = followingList.includes(user.email || '');

            return (
              <View key={user.id} style={styles.userCard}>
                <View style={styles.userLeft}>
                  {user.photoUrl ? (
                    <Image source={{ uri: user.photoUrl }} style={styles.userAvatar} />
                  ) : (
                    <View style={styles.userAvatarPlaceholder}>
                      <Ionicons name="person" size={22} color="#fff" />
                    </View>
                  )}

                  <View style={{ flex: 1 }}>
                    <Text allowFontScaling={false} style={styles.userName} numberOfLines={1}>
                      {user.displayName || user.fullName || 'Kullanıcı'}
                    </Text>
                    <Text allowFontScaling={false} style={styles.userCity} numberOfLines={1}>
                      {user.city || user.email || 'Türkiye'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.followButton, isFollowing && styles.followingButton]}
                  onPress={() => (isFollowing ? handleUnfollow(user) : handleFollow(user))}
                >
                  <Text
                    allowFontScaling={false}
                    style={[
                      styles.followButtonText,
                      isFollowing && styles.followingButtonText,
                    ]}
                  >
                    {isFollowing ? 'Takiptesin' : 'Takip Et'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}

        <Text allowFontScaling={false} style={styles.sectionTitle}>Trend Tarifler</Text>

        {trendRecipes.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text allowFontScaling={false} style={styles.emptyText}>
              Henüz trend tarif bulunamadı.
            </Text>
          </View>
        ) : (
          trendRecipes.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={styles.trendCard}
              onPress={() => openRecipe(item)}
            >
              <View style={styles.rankCircle}>
                <Text allowFontScaling={false} style={styles.rankText}>{index + 1}</Text>
              </View>

              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.trendImage} />
              ) : (
                <View style={styles.trendImagePlaceholder}>
                  <Ionicons name="restaurant" size={23} color="#E67E22" />
                </View>
              )}

              <View style={{ flex: 1 }}>
                <Text allowFontScaling={false} style={styles.trendTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text allowFontScaling={false} style={styles.trendInfo}>
                  ⭐ {item.rating || '0'} · 💾 {item.favoriteCount || 0} favori
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={21} color="#9A8F88" />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function RecipeSmallCard({
  item,
  onPress,
  match,
  ai,
}: {
  item: Recipe;
  onPress: () => void;
  match?: boolean;
  ai?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.matchCard} onPress={onPress}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.matchImage} />
      ) : (
        <View style={styles.matchImagePlaceholder}>
          <Ionicons name="restaurant" size={24} color="#E67E22" />
        </View>
      )}

      <View style={{ flex: 1 }}>
        <Text allowFontScaling={false} style={styles.matchTitle} numberOfLines={1}>
          {item.title}
        </Text>

        {ai ? (
          <>
            <Text allowFontScaling={false} style={styles.matchInfo}>
              🤖 Yapay zekâ önerisi
            </Text>

            <Text allowFontScaling={false} style={styles.matchSubText} numberOfLines={2}>
              {item.aiReason}
            </Text>
          </>
        ) : match ? (
          <>
            <Text allowFontScaling={false} style={styles.matchInfo}>
              ✅ {item.matchCount} malzeme eşleşti
            </Text>

            <Text allowFontScaling={false} style={styles.matchSubText} numberOfLines={1}>
              {item.matchedIngredients?.join(', ')}
            </Text>
          </>
        ) : (
          <Text allowFontScaling={false} style={styles.matchInfo}>
            ⭐ {item.rating || '0'} · 💾 {item.favoriteCount || 0} favori
          </Text>
        )}
      </View>

      <Ionicons name="chevron-forward" size={21} color="#9A8F88" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#181411' },
  loadingContainer: { flex: 1, backgroundColor: '#181411', justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 125 },
  header: { fontSize: 30, fontWeight: '900', color: '#E67E22', marginBottom: 7 },
  subtitle: { color: '#E7DDD3', fontSize: 14, fontWeight: '700', lineHeight: 21, marginBottom: 16 },
  heroCard: { height: 245, borderRadius: 26, overflow: 'hidden', marginBottom: 14, backgroundColor: '#2A211D' },
  heroImage: { width: '100%', height: '100%' },
  heroPlaceholder: { width: '100%', height: '100%', backgroundColor: '#2A211D' },
  heroOverlay: { position: 'absolute', width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.42)' },
  heroContent: { position: 'absolute', left: 16, right: 16, bottom: 16 },
  heroLabel: { color: '#FFD8B8', fontSize: 13, fontWeight: '900', marginBottom: 7 },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '900', marginBottom: 11 },
  heroBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  heroBadge: { backgroundColor: 'rgba(255,255,255,0.92)', color: '#3E3028', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 13, fontSize: 12, fontWeight: '900' },
  aiBox: { backgroundColor: '#FFF3E5', borderRadius: 22, padding: 15, marginBottom: 16, borderWidth: 2, borderColor: '#E67E22' },
  aiInput: { backgroundColor: '#fff', minHeight: 92, borderRadius: 16, paddingHorizontal: 14, paddingTop: 12, color: '#3E3028', fontSize: 14, textAlignVertical: 'top', marginBottom: 10 },
  smartBox: { backgroundColor: '#F8EFE6', borderRadius: 22, padding: 15, marginBottom: 16 },
  smartHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  smartTitle: { color: '#3E3028', fontSize: 19, fontWeight: '900' },
  smartSubtitle: { color: '#6B5E55', fontSize: 12, fontWeight: '700', marginTop: 3 },
  ingredientInput: { backgroundColor: '#fff', minHeight: 78, borderRadius: 16, paddingHorizontal: 14, paddingTop: 12, color: '#3E3028', fontSize: 14, textAlignVertical: 'top', marginBottom: 10 },
  quickIngredientRow: { gap: 8, paddingRight: 12, marginBottom: 12 },
  quickIngredientChip: { backgroundColor: '#2A211D', height: 36, borderRadius: 18, paddingHorizontal: 13, justifyContent: 'center' },
  quickIngredientText: { color: '#F8EFE6', fontWeight: '900', fontSize: 12 },
  smartButtonRow: { flexDirection: 'row', gap: 10 },
  findButton: { flex: 1, backgroundColor: '#E67E22', height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7 },
  findButtonText: { color: '#fff', fontWeight: '900', fontSize: 14 },
  clearButton: { width: 92, backgroundColor: '#E8DDD2', height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  clearButtonText: { color: '#3E3028', fontWeight: '900', fontSize: 14 },
  matchCard: { backgroundColor: '#F8EFE6', borderRadius: 18, padding: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 11 },
  matchImage: { width: 62, height: 62, borderRadius: 14, marginRight: 11 },
  matchImagePlaceholder: { width: 62, height: 62, borderRadius: 14, backgroundColor: '#FFF5E1', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  matchTitle: { color: '#3E3028', fontSize: 15, fontWeight: '900', marginBottom: 3 },
  matchInfo: { color: '#E67E22', fontSize: 12, fontWeight: '900', marginBottom: 2 },
  matchSubText: { color: '#6B5E55', fontSize: 12, fontWeight: '700' },
  randomButton: { backgroundColor: '#E67E22', height: 52, borderRadius: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 18 },
  randomButtonText: { color: '#fff', fontWeight: '900', fontSize: 15 },
  sectionTitle: { color: '#fff', fontSize: 20, fontWeight: '900', marginBottom: 11, marginTop: 4 },
  chipRow: { gap: 8, paddingRight: 15, marginBottom: 18 },
  chip: { backgroundColor: '#2A211D', borderWidth: 1, borderColor: '#3E3028', paddingHorizontal: 14, height: 38, borderRadius: 20, justifyContent: 'center' },
  chipActive: { backgroundColor: '#E67E22', borderColor: '#E67E22' },
  chipText: { color: '#F8EFE6', fontWeight: '900', fontSize: 13 },
  chipTextActive: { color: '#fff' },
  collectionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },
  collectionCard: { width: '48%', backgroundColor: '#F8EFE6', borderRadius: 19, padding: 14, marginBottom: 12, minHeight: 126 },
  collectionCardActive: { borderWidth: 2, borderColor: '#E67E22' },
  collectionTitle: { color: '#3E3028', fontSize: 15, fontWeight: '900', marginTop: 9, marginBottom: 5 },
  collectionText: { color: '#6B5E55', fontSize: 12, fontWeight: '700', lineHeight: 17 },
  collectionResultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clearCollectionText: { color: '#E67E22', fontWeight: '900', fontSize: 13, marginBottom: 11 },
  userCard: { backgroundColor: '#F8EFE6', borderRadius: 18, padding: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  userLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', marginRight: 8 },
  userAvatar: { width: 54, height: 54, borderRadius: 27, marginRight: 12 },
  userAvatarPlaceholder: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#E67E22', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  userName: { color: '#3E3028', fontSize: 15, fontWeight: '900' },
  userCity: { color: '#9A8F88', fontSize: 12, fontWeight: '700', marginTop: 2 },
  followButton: { backgroundColor: '#E67E22', paddingHorizontal: 14, height: 38, borderRadius: 14, justifyContent: 'center' },
  followButtonText: { color: '#fff', fontWeight: '900', fontSize: 12 },
  followingButton: { backgroundColor: '#E8DDD2' },
  followingButtonText: { color: '#3E3028' },
  trendCard: { backgroundColor: '#F8EFE6', borderRadius: 18, padding: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 11 },
  rankCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#E67E22', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  rankText: { color: '#fff', fontWeight: '900', fontSize: 13 },
  trendImage: { width: 58, height: 58, borderRadius: 14, marginRight: 11 },
  trendImagePlaceholder: { width: 58, height: 58, borderRadius: 14, backgroundColor: '#FFF5E1', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  trendTitle: { color: '#3E3028', fontSize: 15, fontWeight: '900', marginBottom: 4 },
  trendInfo: { color: '#E67E22', fontSize: 12, fontWeight: '800' },
  emptyBox: { backgroundColor: '#F8EFE6', padding: 15, borderRadius: 16 },
  emptyText: { color: '#6B5E55', fontWeight: '800', textAlign: 'center' },
});