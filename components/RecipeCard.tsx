import { useRouter } from 'expo-router';
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

type Recipe = {
  id: string;
  title?: string;
  ingredients?: string[];
  instructions?: string;
  imageUrl?: string;
  rating?: string | number;
  favoriteCount?: number;
};

type Props = {
  item: Recipe;
  favoriteIds: string[];
  onToggleFavorite: (item: Recipe) => void;
};

export default function RecipeCard({
  item,
  favoriteIds,
  onToggleFavorite,
}: Props) {
  const router = useRouter();

  return (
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
          <Text style={styles.ratingText}>⭐ {item.rating || '0'}</Text>
        </View>

        <View style={styles.favoriteCountBadge}>
          <Text style={styles.favoriteCountText}>
            ⭐ {item.favoriteCount || 0} favori
          </Text>
        </View>

        <Text style={styles.imageTitle} numberOfLines={2}>
          {item.title}
        </Text>
      </View>

      <View style={styles.cardContent}>
        <TouchableOpacity
          style={[
            styles.favoriteButton,
            favoriteIds.includes(item.id) && styles.favoriteButtonActive,
          ]}
          onPress={() => onToggleFavorite(item)}
        >
          <Text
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

        <Text numberOfLines={2} style={styles.ingredients}>
          🥕 {item.ingredients?.join(', ')}
        </Text>

        <Text numberOfLines={2} style={styles.instructions}>
          {item.instructions}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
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