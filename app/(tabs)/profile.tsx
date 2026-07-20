import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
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
import { auth, db } from '../../firebaseConfig';

type RecipeItem = {
  id: string;
  title?: string;
  imageUrl?: string;
  rating?: string | number;
  ingredients?: string[];
  instructions?: string;
  category?: string;
};

export default function ProfileScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userUid, setUserUid] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<RecipeItem[]>([]);
  const [myRecipes, setMyRecipes] = useState<RecipeItem[]>([]);

  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  const [displayName, setDisplayName] = useState('');
  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserEmail(user?.email ?? null);
      setUserUid(user?.uid ?? null);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    fetchFavorites();
    fetchMyRecipes();
    fetchStats();
    fetchProfileInfo();
    fetchFollowStats();
  }, [userEmail, userUid]);

  const fetchProfileInfo = async () => {
    if (!userUid) return;

    try {
      const ref = doc(db, 'Users', userUid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();

        setDisplayName(data.displayName || '');
        setFullName(data.fullName || '');
        setCity(data.city || '');
        setBio(data.bio || '');
        setPhotoUrl(data.photoUrl || '');
        setPhoneNumber(data.phoneNumber || '');
      }
    } catch (error) {
      console.log('Profil bilgileri alınamadı:', error);
    }
  };

  const handleProfileSave = async () => {
    if (!userUid || !userEmail) return;

    try {
      await setDoc(
        doc(db, 'Users', userUid),
        {
          uid: userUid,
          email: userEmail,
          displayName: displayName.trim(),
          fullName: fullName.trim(),
          city: city.trim(),
          bio: bio.trim(),
          photoUrl: photoUrl.trim(),
          phoneNumber: phoneNumber.trim(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      Alert.alert('Başarılı', 'Profil bilgilerin kaydedildi.');
    } catch (error) {
      console.log('Profil kaydetme hatası:', error);
      Alert.alert('Hata', 'Profil bilgileri kaydedilemedi.');
    }
  };

  const fetchFavorites = async () => {
    if (!userEmail) {
      setFavorites([]);
      return;
    }

    try {
      const q = query(collection(db, 'Favorites'), where('userEmail', '==', userEmail));
      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        title: item.data().title || 'Tarif',
        imageUrl: item.data().imageUrl || '',
        rating: item.data().rating || '0',
        ingredients: item.data().ingredients || [],
        instructions: item.data().instructions || '',
        category: item.data().category || '',
      }));

      setFavorites(data);
    } catch (error) {
      console.log('Favoriler alınamadı:', error);
    }
  };

  const fetchMyRecipes = async () => {
    if (!userEmail) {
      setMyRecipes([]);
      return;
    }

    try {
      const q = query(collection(db, 'Recipes'), where('createdBy', '==', userEmail));
      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        title: item.data().title || 'Tarif',
        imageUrl: item.data().imageUrl || '',
        rating: item.data().rating || '0',
        ingredients: item.data().ingredients || [],
        instructions: item.data().instructions || '',
        category: item.data().category || '',
      }));

      setMyRecipes(data);
    } catch (error) {
      console.log('Paylaşılan tarifler alınamadı:', error);
    }
  };

  const fetchStats = async () => {
    if (!userEmail) {
      setLikeCount(0);
      setCommentCount(0);
      return;
    }

    try {
      const recipesQuery = query(collection(db, 'Recipes'), where('createdBy', '==', userEmail));
      const recipeSnapshot = await getDocs(recipesQuery);

      const recipeTitles = recipeSnapshot.docs
        .map((item) => item.data().title)
        .filter(Boolean);

      let totalLikes = 0;
      let totalComments = 0;

      for (const recipeTitle of recipeTitles) {
        const likesQuery = query(collection(db, 'Likes'), where('recipeTitle', '==', recipeTitle));
        const commentsQuery = query(collection(db, 'Comments'), where('recipeTitle', '==', recipeTitle));

        const likesSnapshot = await getDocs(likesQuery);
        const commentsSnapshot = await getDocs(commentsQuery);

        totalLikes += likesSnapshot.size;
        totalComments += commentsSnapshot.size;
      }

      setLikeCount(totalLikes);
      setCommentCount(totalComments);
    } catch (error) {
      console.log('İstatistikler alınamadı:', error);
    }
  };

  const fetchFollowStats = async () => {
    if (!userEmail) {
      setFollowersCount(0);
      setFollowingCount(0);
      return;
    }

    try {
      const followersQuery = query(collection(db, 'Follows'), where('followingEmail', '==', userEmail));
      const followingQuery = query(collection(db, 'Follows'), where('followerEmail', '==', userEmail));

      const followersSnapshot = await getDocs(followersQuery);
      const followingSnapshot = await getDocs(followingQuery);

      setFollowersCount(followersSnapshot.size);
      setFollowingCount(followingSnapshot.size);
    } catch (error) {
      console.log('Takip bilgileri alınamadı:', error);
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun.');
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password.trim());
      setEmail('');
      setPassword('');
      Alert.alert('Başarılı', 'Giriş yapıldı.');
    } catch {
      Alert.alert('Hata', 'E-posta veya şifre hatalı.');
    }
  };

  const handlePasswordReset = async () => {
    const resetEmail = userEmail || email.trim();

    if (!resetEmail) {
      Alert.alert('Hata', 'E-posta bilgisi gerekli.');
      return;
    }

    try {
      await sendPasswordResetEmail(auth, resetEmail);
      Alert.alert(
        'Şifre Yenileme',
        'Şifre yenileme bağlantısı gönderildi. Gelen kutusu ve spam klasörünü kontrol et.'
      );
    } catch {
      Alert.alert(
        'Bilgi',
        'Eğer bu e-posta sistemde kayıtlıysa şifre yenileme bağlantısı gönderilecektir.'
      );
    }
  };

  const handleChangePassword = async () => {
    const user = auth.currentUser;

    if (!user || !user.email) {
      Alert.alert('Hata', 'Kullanıcı bilgisi bulunamadı.');
      return;
    }

    if (!currentPassword.trim() || !newPassword.trim()) {
      Alert.alert('Hata', 'Mevcut şifre ve yeni şifre alanlarını doldur.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Hata', 'Yeni şifre en az 6 karakter olmalı.');
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      setCurrentPassword('');
      setNewPassword('');
      Alert.alert('Başarılı', 'Şifren güncellendi.');
    } catch (error) {
      console.log('Şifre değiştirme hatası:', error);
      Alert.alert('Hata', 'Mevcut şifre yanlış olabilir veya işlem başarısız oldu.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    Alert.alert('Bilgi', 'Çıkış yapıldı.');
  };

  const openRecipeDetail = (item: RecipeItem) => {
    router.push({
      pathname: '/recipe-detail',
      params: {
        title: item.title || '',
        ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(', ') : '',
        instructions: item.instructions || '',
        imageUrl: item.imageUrl || '',
        rating: String(item.rating || '0'),
      },
    });
  };

  const handleDeleteRecipe = (recipeId: string) => {
    Alert.alert('Tarifi Sil', 'Bu tarifi silmek istediğine emin misin?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'Recipes', recipeId));
            Alert.alert('Başarılı', 'Tarif silindi.');
            fetchMyRecipes();
            fetchStats();
          } catch {
            Alert.alert('Hata', 'Tarif silinirken sorun oluştu.');
          }
        },
      },
    ]);
  };

  const handleEditRecipe = (item: RecipeItem) => {
    router.push({
      pathname: '/edit-recipe',
      params: {
        id: item.id,
        title: item.title || '',
        imageUrl: item.imageUrl || '',
        category: item.category || '',
        ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(', ') : '',
        instructions: item.instructions || '',
      },
    });
  };

  if (!userEmail) {
    return (
      <SafeAreaView style={styles.screen}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.loginContent} keyboardShouldPersistTaps="handled">
            <Text allowFontScaling={false} style={styles.logo}>🥘 Bugün Ne Pişirsem?</Text>
            <Text allowFontScaling={false} style={styles.subtitle}>Profilini görmek için giriş yap</Text>

            <TextInput
              allowFontScaling={false}
              placeholder="E-posta"
              placeholderTextColor="#C8B8AE"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <TextInput
              allowFontScaling={false}
              placeholder="Şifre"
              placeholderTextColor="#C8B8AE"
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              secureTextEntry
            />

            <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
              <Text allowFontScaling={false} style={styles.primaryButtonText}>Giriş Yap</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.outlineButton} onPress={() => router.push('/register')}>
              <Text allowFontScaling={false} style={styles.outlineText}>Kayıt Ol</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handlePasswordReset}>
              <Text allowFontScaling={false} style={styles.forgotText}>Şifremi unuttum</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.profileContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          {photoUrl ? (
            <Image source={{ uri: photoUrl }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Ionicons name="person" size={42} color="#fff" />
            </View>
          )}

          <View style={{ flex: 1 }}>
            <Text allowFontScaling={false} style={styles.name}>
              {displayName || fullName || 'Tarif Sever'}
            </Text>
            <Text allowFontScaling={false} style={styles.email} numberOfLines={1}>
              {userEmail}
            </Text>
            {city ? (
              <Text allowFontScaling={false} style={styles.cityText}>
                📍 {city}
              </Text>
            ) : null}
          </View>
        </View>

        {bio ? (
          <View style={styles.bioBox}>
            <Text allowFontScaling={false} style={styles.bioText}>{bio}</Text>
          </View>
        ) : null}

        <View style={styles.statsRow}>
          <StatBox icon="star" value={favorites.length} label="Favori" />
          <StatBox icon="restaurant" value={myRecipes.length} label="Paylaşım" />
          <StatBox icon="heart" value={likeCount} label="Beğeni" />
          <StatBox icon="chatbubble" value={commentCount} label="Yorum" />
        </View>

        <View style={styles.followRow}>
          <TouchableOpacity
            style={styles.followCard}
            onPress={() => Alert.alert('Takipçiler', 'Takipçi listesi bir sonraki adımda açılır hale getirilecek.')}
          >
            <Text allowFontScaling={false} style={styles.followNumber}>{followersCount}</Text>
            <Text allowFontScaling={false} style={styles.followLabel}>Takipçi</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.followCard}
            onPress={() => Alert.alert('Takip Edilenler', 'Takip edilen kullanıcı listesi bir sonraki adımda açılır hale getirilecek.')}
          >
            <Text allowFontScaling={false} style={styles.followNumber}>{followingCount}</Text>
            <Text allowFontScaling={false} style={styles.followLabel}>Takip Edilen</Text>
          </TouchableOpacity>
        </View>

        <Text allowFontScaling={false} style={styles.sectionTitle}>👤 Profil Bilgileri</Text>

        <View style={styles.settingsCard}>
          <TextInput
            allowFontScaling={false}
            placeholder="Kullanıcı adı"
            placeholderTextColor="#C8B8AE"
            value={displayName}
            onChangeText={setDisplayName}
            style={styles.phoneInput}
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Ad Soyad"
            placeholderTextColor="#C8B8AE"
            value={fullName}
            onChangeText={setFullName}
            style={styles.phoneInput}
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Şehir"
            placeholderTextColor="#C8B8AE"
            value={city}
            onChangeText={setCity}
            style={styles.phoneInput}
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Profil fotoğraf linki"
            placeholderTextColor="#C8B8AE"
            value={photoUrl}
            onChangeText={setPhotoUrl}
            style={styles.phoneInput}
            autoCapitalize="none"
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Kısa bio / kendini tanıt"
            placeholderTextColor="#C8B8AE"
            value={bio}
            onChangeText={setBio}
            style={styles.bioInput}
            multiline
          />

          <TextInput
            allowFontScaling={false}
            placeholder="05xx xxx xx xx"
            placeholderTextColor="#C8B8AE"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
            style={styles.phoneInput}
          />

          <TouchableOpacity style={styles.smallButton} onPress={handleProfileSave}>
            <Text allowFontScaling={false} style={styles.smallButtonText}>Profili Kaydet</Text>
          </TouchableOpacity>
        </View>

        <Text allowFontScaling={false} style={styles.sectionTitle}>⭐ Favori Tariflerim</Text>

        {favorites.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="star-outline" size={34} color="#E67E22" />
            <Text allowFontScaling={false} style={styles.emptyTitle}>Henüz favori tarif yok</Text>
            <Text allowFontScaling={false} style={styles.emptyText}>
              Ana sayfadan tarifleri favorilerine ekleyebilirsin.
            </Text>
          </View>
        ) : (
          favorites.map((item) => (
            <TouchableOpacity key={item.id} style={styles.recipeItem} onPress={() => openRecipeDetail(item)}>
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.recipeImage} />
              ) : (
                <View style={styles.recipeImagePlaceholder}>
                  <Ionicons name="restaurant" size={24} color="#E67E22" />
                </View>
              )}

              <View style={{ flex: 1 }}>
                <Text allowFontScaling={false} style={styles.recipeTitle} numberOfLines={1}>{item.title}</Text>
                <Text allowFontScaling={false} style={styles.recipeInfo}>⭐ {item.rating} · Kaydedildi</Text>
              </View>

              <Ionicons name="chevron-forward" size={22} color="#9A8F88" />
            </TouchableOpacity>
          ))
        )}

        <Text allowFontScaling={false} style={styles.sectionTitle}>📌 Paylaştığım Tarifler</Text>

        <TouchableOpacity style={styles.shareRecipeButton} onPress={() => router.push('/share-recipe')}>
          <Ionicons name="add" size={22} color="#fff" />
          <Text allowFontScaling={false} style={styles.shareRecipeButtonText}>Yeni Tarif Paylaş</Text>
        </TouchableOpacity>

        {myRecipes.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="restaurant-outline" size={34} color="#E67E22" />
            <Text allowFontScaling={false} style={styles.emptyTitle}>Henüz tarif paylaşmadın</Text>
            <Text allowFontScaling={false} style={styles.emptyText}>
              Tarif paylaşınca burada görünecek.
            </Text>
          </View>
        ) : (
          myRecipes.map((item) => (
            <View key={item.id} style={styles.myRecipeCard}>
              <TouchableOpacity style={styles.myRecipeInfo} onPress={() => openRecipeDetail(item)}>
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.recipeImage} />
                ) : (
                  <View style={styles.recipeImagePlaceholder}>
                    <Ionicons name="restaurant" size={24} color="#E67E22" />
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <Text allowFontScaling={false} style={styles.recipeTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text allowFontScaling={false} style={styles.recipeInfo}>
                    {item.category || 'Kategori yok'}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.recipeActions}>
                <TouchableOpacity style={styles.editButton} onPress={() => handleEditRecipe(item)}>
                  <Ionicons name="create-outline" size={18} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteRecipe(item.id)}>
                  <Ionicons name="trash-outline" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <Text allowFontScaling={false} style={styles.sectionTitle}>🔐 Hesap Güvenliği</Text>

        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.settingRow} onPress={handlePasswordReset}>
            <Ionicons name="mail" size={22} color="#E67E22" />
            <Text allowFontScaling={false} style={styles.settingText}>
              Şifre yenileme e-postası gönder
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#C8B8AE" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <Text allowFontScaling={false} style={styles.phoneLabel}>Uygulama içinden şifre değiştir</Text>

          <TextInput
            allowFontScaling={false}
            placeholder="Mevcut şifre"
            placeholderTextColor="#C8B8AE"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            style={styles.phoneInput}
            secureTextEntry
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Yeni şifre"
            placeholderTextColor="#C8B8AE"
            value={newPassword}
            onChangeText={setNewPassword}
            style={styles.phoneInput}
            secureTextEntry
          />

          <TouchableOpacity style={styles.smallButton} onPress={handleChangePassword}>
            <Text allowFontScaling={false} style={styles.smallButtonText}>Şifreyi Güncelle</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={() => router.replace('/(tabs)' as any)}>
          <Text allowFontScaling={false} style={styles.primaryButtonText}>Ana Sayfaya Git</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text allowFontScaling={false} style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({ icon, value, label }: { icon: any; value: number; label: string }) {
  return (
    <TouchableOpacity style={styles.statBox} onPress={() => Alert.alert(label, `${label} sayısı: ${value}`)}>
      <Ionicons name={icon} size={21} color="#E67E22" />
      <Text allowFontScaling={false} style={styles.statValue}>{value}</Text>
      <Text allowFontScaling={false} style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#181411' },
  keyboardView: { flex: 1 },
  loginContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 35 },
  profileContent: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 130 },
  logo: { fontSize: 27, fontWeight: '900', color: '#E67E22', textAlign: 'center', marginBottom: 10 },
  subtitle: { textAlign: 'center', marginBottom: 24, color: '#E7DDD3', fontSize: 16, fontWeight: '700' },
  input: {
  backgroundColor: '#2A211D',
  borderWidth: 1,
  borderColor: '#3E3028',
  paddingHorizontal: 16,
  height: 54,
  borderRadius: 15,
  marginBottom: 12,
  fontSize: 15,
  color: '#fff',
  fontWeight: '700',
},
  headerCard: { backgroundColor: '#2A211D', borderRadius: 26, padding: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 78, height: 78, borderRadius: 39, backgroundColor: '#E67E22', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarImage: { width: 78, height: 78, borderRadius: 39, marginRight: 14, backgroundColor: '#E67E22' },
  name: { color: '#fff', fontSize: 22, fontWeight: '900', marginBottom: 4 },
  email: { color: '#E7DDD3', fontSize: 13, fontWeight: '700' },
  cityText: { color: '#E67E22', fontSize: 12, fontWeight: '800', marginTop: 4 },
  bioBox: { backgroundColor: '#2A211D', borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#3E3028' },
  bioText: { color: '#E7DDD3', fontSize: 13, fontWeight: '700', lineHeight: 19 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  statBox: { flex: 1, backgroundColor: '#F8EFE6', borderRadius: 17, paddingVertical: 12, alignItems: 'center' },
  statValue: { color: '#3E3028', fontSize: 17, fontWeight: '900', marginTop: 3 },
  statLabel: { color: '#6B5E55', fontSize: 11, fontWeight: '900', marginTop: 2 },
  followRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  followCard: { flex: 1, backgroundColor: '#2A211D', borderRadius: 18, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#3E3028' },
  followNumber: { color: '#E67E22', fontSize: 19, fontWeight: '900' },
  followLabel: { color: '#E7DDD3', fontSize: 13, fontWeight: '800', marginTop: 3 },
  sectionTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginBottom: 10, marginTop: 6 },
  recipeItem: { backgroundColor: '#F8EFE6', borderRadius: 18, padding: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  recipeImage: { width: 62, height: 62, borderRadius: 14, marginRight: 12 },
  recipeImagePlaceholder: { width: 62, height: 62, borderRadius: 14, backgroundColor: '#FFF5E1', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  recipeTitle: { color: '#3E3028', fontSize: 15, fontWeight: '900', marginBottom: 4 },
  recipeInfo: { color: '#E67E22', fontSize: 12, fontWeight: '800' },
  emptyBox: { backgroundColor: '#F8EFE6', borderRadius: 18, padding: 18, alignItems: 'center', marginBottom: 16 },
  emptyTitle: { color: '#3E3028', fontSize: 15, fontWeight: '900', marginTop: 8 },
  emptyText: { color: '#6B5E55', fontSize: 12, fontWeight: '700', marginTop: 5, textAlign: 'center', lineHeight: 18 },
  shareRecipeButton: { backgroundColor: '#E67E22', height: 52, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 },
  shareRecipeButtonText: { color: '#fff', fontSize: 15, fontWeight: '900' },
  myRecipeCard: { backgroundColor: '#F8EFE6', borderRadius: 18, padding: 10, marginBottom: 12, flexDirection: 'row', alignItems: 'center' },
  myRecipeInfo: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  recipeActions: { marginLeft: 10, justifyContent: 'space-between', height: 62 },
  editButton: { backgroundColor: '#3498db', width: 34, height: 29, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  deleteButton: { backgroundColor: '#e74c3c', width: 34, height: 29, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  settingsCard: { backgroundColor: '#F8EFE6', borderRadius: 18, padding: 14, marginBottom: 14 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  settingText: { flex: 1, color: '#3E3028', fontSize: 14, fontWeight: '900' },
  divider: { height: 1, backgroundColor: '#E8DDD2', marginVertical: 12 },
  phoneLabel: { color: '#3E3028', fontSize: 14, fontWeight: '900', marginBottom: 8 },
  phoneInput: { backgroundColor: '#fff', height: 48, borderRadius: 14, paddingHorizontal: 14, color: '#3E3028', marginBottom: 10 },
  bioInput: { backgroundColor: '#fff', minHeight: 80, borderRadius: 14, paddingHorizontal: 14, paddingTop: 12, color: '#3E3028', marginBottom: 10, textAlignVertical: 'top' },
  primaryButton: { backgroundColor: '#E67E22', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  primaryButtonText: { color: '#fff', fontWeight: '900', fontSize: 15 },
  outlineButton: { borderWidth: 2, borderColor: '#E67E22', paddingVertical: 15, borderRadius: 15, alignItems: 'center', marginTop: 12 },
  outlineText: { color: '#E67E22', fontWeight: '900', fontSize: 15 },
  forgotText: { color: '#E7DDD3', textAlign: 'center', marginTop: 18, fontWeight: '800' },
  smallButton: { backgroundColor: '#E67E22', paddingVertical: 13, borderRadius: 14, alignItems: 'center' },
  smallButtonText: { color: '#fff', fontWeight: '900', fontSize: 14 },
  logoutButton: { backgroundColor: '#2A211D', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: '#E67E22' },
  logoutText: { color: '#E67E22', fontWeight: '900', fontSize: 15 },
});