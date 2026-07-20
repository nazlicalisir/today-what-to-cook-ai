import { Stack, useLocalSearchParams } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { auth, db } from '../firebaseConfig';

type Comment = {
  id: string;
  userEmail?: string;
  text?: string;
};

export default function RecipeDetail() {
  const item = useLocalSearchParams();

  const title = Array.isArray(item.title) ? item.title[0] : item.title;
  const imageUrl = Array.isArray(item.imageUrl) ? item.imageUrl[0] : item.imageUrl;
  const rating = Array.isArray(item.rating) ? item.rating[0] : item.rating;
  const ingredients = Array.isArray(item.ingredients) ? item.ingredients.join(', ') : item.ingredients;
  const instructions = Array.isArray(item.instructions) ? item.instructions[0] : item.instructions;

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserEmail(user?.email ?? null);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    fetchComments();
    fetchLikes();
  }, [title, userEmail]);

  const fetchComments = async () => {
    if (!title) return;

    try {
      const q = query(collection(db, 'Comments'), where('recipeTitle', '==', title));
      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        userEmail: doc.data().userEmail || 'Kullanıcı',
        text: doc.data().text || '',
      }));

      setComments(data);
    } catch (error) {
      console.log('Yorumlar alınamadı:', error);
    }
  };

  const fetchLikes = async () => {
    if (!title) return;

    try {
      const q = query(collection(db, 'Likes'), where('recipeTitle', '==', title));
      const snapshot = await getDocs(q);

      setLikeCount(snapshot.size);

      if (userEmail) {
        const userLiked = snapshot.docs.some((doc) => doc.data().userEmail === userEmail);
        setLiked(userLiked);
      } else {
        setLiked(false);
      }
    } catch (error) {
      console.log('Beğeniler alınamadı:', error);
    }
  };

  const handleLike = async () => {
    if (!userEmail) {
      Alert.alert('Uyarı', 'Beğenmek için giriş yapmalısın.');
      return;
    }

    if (!title) return;

    try {
      const q = query(
        collection(db, 'Likes'),
        where('recipeTitle', '==', title),
        where('userEmail', '==', userEmail)
      );

      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        await deleteDoc(snapshot.docs[0].ref);
        setLiked(false);
        setLikeCount((prev) => Math.max(prev - 1, 0));
      } else {
        await addDoc(collection(db, 'Likes'), {
          recipeTitle: title,
          userEmail,
          createdAt: serverTimestamp(),
        });

        setLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (error) {
      Alert.alert('Hata', 'Beğeni işlemi sırasında sorun oluştu.');
    }
  };

  const handleAddComment = async () => {
    if (!userEmail) {
      Alert.alert('Uyarı', 'Yorum yapmak için giriş yapmalısın.');
      return;
    }

    if (!commentText.trim()) {
      Alert.alert('Hata', 'Yorum alanı boş bırakılamaz.');
      return;
    }

    try {
      await addDoc(collection(db, 'Comments'), {
        recipeTitle: title,
        userEmail,
        text: commentText.trim(),
        createdAt: serverTimestamp(),
      });

      setCommentText('');
      fetchComments();
      Alert.alert('Başarılı', 'Yorum eklendi.');
    } catch (error) {
      Alert.alert('Hata', 'Yorum eklenirken sorun oluştu.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Stack.Screen options={{ title: title || 'Tarif Detayı' }} />

      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder} />
      )}

      <View style={styles.content}>
        <Text allowFontScaling={false} style={styles.title}>{title}</Text>

        <View style={styles.infoRow}>
          <Text allowFontScaling={false} style={styles.ratingText}>⭐ {rating || '0.0'}</Text>
          <Text allowFontScaling={false} style={styles.commentCount}>💬 {comments.length} yorum</Text>
          <Text allowFontScaling={false} style={styles.commentCount}>❤️ {likeCount} beğeni</Text>
        </View>

        <TouchableOpacity
          style={[styles.likeButton, liked && styles.likeButtonActive]}
          onPress={handleLike}
        >
          <Text allowFontScaling={false} style={[styles.likeButtonText, liked && styles.likeButtonTextActive]}>
            {liked ? '❤️ Beğenildi' : '🤍 Beğen'}
          </Text>
        </TouchableOpacity>

        <Text allowFontScaling={false} style={styles.sectionTitle}>🥕 Malzemeler</Text>
        <Text allowFontScaling={false} style={styles.bodyText}>{ingredients}</Text>

        <View style={styles.divider} />

        <Text allowFontScaling={false} style={styles.sectionTitle}>👩‍🍳 Hazırlanış</Text>
        <Text allowFontScaling={false} style={styles.bodyText}>{instructions}</Text>

        <View style={styles.divider} />

        <Text allowFontScaling={false} style={styles.sectionTitle}>💬 Yorumlar</Text>

        <TextInput
          allowFontScaling={false}
          placeholder="Tarif hakkında yorum yaz..."
          placeholderTextColor="#9A8F88"
          value={commentText}
          onChangeText={setCommentText}
          style={styles.commentInput}
          multiline
        />

        <TouchableOpacity style={styles.commentButton} onPress={handleAddComment}>
          <Text allowFontScaling={false} style={styles.commentButtonText}>
            Yorum Yap
          </Text>
        </TouchableOpacity>

        {comments.length === 0 ? (
          <View style={styles.emptyCommentBox}>
            <Text allowFontScaling={false} style={styles.emptyCommentText}>
              Henüz yorum yapılmadı. İlk yorumu sen yazabilirsin.
            </Text>
          </View>
        ) : (
          comments.map((comment) => (
            <View key={comment.id} style={styles.commentCard}>
              <Text allowFontScaling={false} style={styles.commentUser}>
                {comment.userEmail}
              </Text>
              <Text allowFontScaling={false} style={styles.commentText}>
                {comment.text}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#181411' },
  scrollContent: { paddingBottom: 35 },
  image: { width: '100%', height: 240 },
  imagePlaceholder: { width: '100%', height: 240, backgroundColor: '#3E3028' },
  content: {
    padding: 18,
    backgroundColor: '#F8EFE6',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    marginTop: -24,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#2c3e50',
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  ratingText: {
    fontSize: 16,
    color: '#E67E22',
    fontWeight: '900',
  },
  commentCount: {
    fontSize: 16,
    color: '#6B5E55',
    fontWeight: '800',
  },
  likeButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E67E22',
    paddingVertical: 13,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 18,
  },
  likeButtonActive: {
    backgroundColor: '#E67E22',
  },
  likeButtonText: {
    color: '#E67E22',
    fontSize: 15,
    fontWeight: '900',
  },
  likeButtonTextActive: {
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#E67E22',
    marginBottom: 9,
  },
  bodyText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
    marginBottom: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#E8DDD2',
    marginVertical: 12,
  },
  commentInput: {
    backgroundColor: '#fff',
    minHeight: 85,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingTop: 13,
    color: '#3E3028',
    fontSize: 15,
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  commentButton: {
    backgroundColor: '#E67E22',
    paddingVertical: 14,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 14,
  },
  commentButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
  },
  emptyCommentBox: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 16,
  },
  emptyCommentText: {
    color: '#6B5E55',
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 20,
  },
  commentCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  commentUser: {
    color: '#E67E22',
    fontWeight: '900',
    fontSize: 13,
    marginBottom: 5,
  },
  commentText: {
    color: '#3E3028',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
});