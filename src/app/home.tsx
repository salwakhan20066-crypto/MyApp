import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { db } from '../config/firebase';

const { width } = Dimensions.get('window');

const COLORS = {
  bg: '#05060A',
  surface: '#111119',
  surface2: '#171827',
  border: 'rgba(255,255,255,0.12)',
  cyan: '#00D4FF',
  white: '#FFFFFF',
  muted: '#8D93A6',
  heart: '#FFFFFF',
  heartActive: '#FF4F7B',
};

// Search bar position — tune iOS and Android independently here
const SEARCH_BOTTOM_OFFSET = Platform.select({ ios: -30, android: -35 }) as number;
const SEARCH_KEYBOARD_GAP = Platform.select({ ios: 0, android: 0 }) as number;
// Extra upward lift applied ONLY when keyboard is closed (search still open)
const SEARCH_CLOSED_LIFT = Platform.select({ ios: 100, android: 100 }) as number;

const POSTS_PER_PAGE = 8;
const FAVOURITES_STORAGE_KEY = 'app_favourites';

const CARD_GAP = 14;
const HORIZONTAL_PADDING = 18;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

// Random heights for masonry layout — capped so no card ever exceeds a 9:16
// (width:height) aspect ratio, no matter how tall the original image is.
// 9:16 ratio means height = width * (16/9) ≈ width * 1.78
const MAX_CARD_HEIGHT = CARD_WIDTH * (16 / 9);
const RAW_HEIGHT_RATIOS = [3.8, 2.0, 1.15, 1.95, 2.25, 2.1, 2.3, 2.05, 1.2, 4.28];
const HEIGHTS = RAW_HEIGHT_RATIOS.map((r) => Math.min(CARD_WIDTH * r, MAX_CARD_HEIGHT));

const getHeight = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return HEIGHTS[Math.abs(hash) % HEIGHTS.length];
};

type Post = {
  id: string;
  title: string;
  category: string;
  badge: string;
  image: string;
  height: number;
  views?: number;
  prompt?: string;
  tags?: string[];
};

type Category = {
  id: string;
  label: string;
  slug: string;
  order?: number;
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [activeCategory, setActiveCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('explore');
  const [searchText, setSearchText] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // ── Keyboard-aware animated search position ────────────────────────────────
  const keyboard = useAnimatedKeyboard();
  const animatedSearchStyle = useAnimatedStyle(() => {
    const isKeyboardOpen = keyboard.height.value > 0;
    return {
      transform: [
        {
          translateY: isKeyboardOpen
            ? -keyboard.height.value + SEARCH_KEYBOARD_GAP
            : -SEARCH_CLOSED_LIFT,
        },
      ],
    };
  });

  // ── Load Firestore data ────────────────────────────────────────────────────
  const loadData = async () => {
    try {
      const [postSnap, catSnap] = await Promise.all([
        getDocs(query(collection(db, 'posts'), orderBy('createdAt', 'desc'))).catch(() =>
          getDocs(collection(db, 'posts'))
        ),
        getDocs(query(collection(db, 'categories'), orderBy('order', 'asc'))).catch(() =>
          getDocs(collection(db, 'categories'))
        ),
      ]);

      const postList: Post[] = postSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Post, 'id' | 'height'>),
        height: getHeight(d.id),
      }));

      const catList: Category[] = [
        { id: 'all', label: 'All', slug: 'all', order: -1 },
        ...catSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
          .filter((c) => c.slug !== 'all')
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
      ];

      setPosts(postList);
      setCategories(catList);
    } catch (err) {
      console.error('Firestore load error:', err);
    }
  };

  useEffect(() => {
    loadData().finally(() => setLoadingPosts(false));
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    AsyncStorage.getItem(FAVOURITES_STORAGE_KEY)
      .then((saved) => { if (saved) setFavourites(JSON.parse(saved)); })
      .catch((err) => console.log('Failed to load favourites:', err));
  }, []);

  const filteredPosts = useMemo(() => {
    let list = posts;

    if (activeTab === 'favourite') {
      list = list.filter((p) => favourites.includes(p.id));
    }

    if (activeCategory !== 'all') {
      if (activeCategory === 'trending') {
        list = list.filter((p) => p.badge === 'Trending');
      } else {
        list = list.filter(
          (p) =>
            p.category === activeCategory ||
            p.category?.toLowerCase() === activeCategory.toLowerCase()
        );
      }
    }

    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.badge?.toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [posts, activeCategory, activeTab, favourites, searchText]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const leftColumn = visiblePosts.filter((_, i) => i % 2 === 0);
  const rightColumn = visiblePosts.filter((_, i) => i % 2 !== 0);
  const hasMore = visibleCount < filteredPosts.length;

  const handleCategoryPress = (catId: string) => {
    setActiveTab('explore');
    setActiveCategory(catId);
    setVisibleCount(POSTS_PER_PAGE);
  };

  const toggleFavourite = async (postId: string) => {
    setFavourites((prev) => {
      const updated = prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId];
      AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(updated)).catch(
        (err) => console.log('Failed to save favourites:', err)
      );
      return updated;
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Image
          source={require('../../assets/images/Text Style.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon} onPress={() => router.push('/about')}>
            <Ionicons name="information-circle-outline" size={29} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.categoryWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContent}
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.slug || activeCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => handleCategoryPress(cat.slug || cat.id)}
                style={[styles.categoryPill, isActive && styles.categoryPillActive]}
              >
                <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS === 'android'}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 110 + insets.bottom },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.cyan}
            colors={[COLORS.cyan]}
          />
        }
      >
        {loadingPosts ? (
          <View style={styles.emptyBox}>
            <ActivityIndicator size="large" color={COLORS.cyan} />
            <Text style={[styles.emptyText, { marginTop: 16 }]}>Loading posts...</Text>
          </View>
        ) : visiblePosts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="search-outline" size={46} color={COLORS.muted} />
            <Text style={styles.emptyTitle}>
              {activeTab === 'favourite'
                ? 'No favourites yet'
                : activeCategory === 'all'
                ? 'No posts found'
                : `No posts in this category`}
            </Text>
            <Text style={styles.emptyText}>
              {activeTab === 'favourite'
                ? 'Tap the heart on any post to save it here.'
                : 'Try another keyword or category.'}
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            <View style={styles.column}>
              {leftColumn.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  isFavourite={favourites.includes(post.id)}
                  onFavourite={() => toggleFavourite(post.id)}
                />
              ))}
            </View>
            <View style={styles.column}>
              {rightColumn.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  isFavourite={favourites.includes(post.id)}
                  onFavourite={() => toggleFavourite(post.id)}
                />
              ))}
            </View>
          </View>
        )}

        {hasMore && !loadingPosts && (
          <TouchableOpacity
            onPress={() => setVisibleCount((p) => p + POSTS_PER_PAGE)}
            style={styles.loadMoreBtn}
          >
            <Text style={styles.loadMoreText}>Load More</Text>
          </TouchableOpacity>
        )}

        {!hasMore && visiblePosts.length > 0 && !loadingPosts && (
          <Text style={styles.allLoadedText}>All posts loaded</Text>
        )}
      </ScrollView>

      {showSearch && (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.floatingSearchWrap,
            { bottom: SEARCH_BOTTOM_OFFSET + insets.bottom },
            animatedSearchStyle,
          ]}
        >
          <View style={styles.floatingSearchBox}>
            <Ionicons name="search-outline" size={20} color={COLORS.muted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search posts..."
              placeholderTextColor={COLORS.muted}
              value={searchText}
              onChangeText={(text) => {
                setSearchText(text);
                setVisibleCount(POSTS_PER_PAGE);
              }}
              autoFocus
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => { setSearchText(''); setVisibleCount(POSTS_PER_PAGE); }}>
                <Ionicons name="close-circle" size={20} color={COLORS.muted} />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      )}

      <View style={[styles.bottomNavWrapper, { paddingBottom: Math.max(insets.bottom - 6, 0) }]}>
        <View style={styles.bottomNav}>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => {
              setActiveTab('explore');
              setShowSearch(false);
              setSearchText('');
              setVisibleCount(POSTS_PER_PAGE);
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.navIconWrap, activeTab === 'explore' && !showSearch && styles.navIconWrapActive]}>
              <Ionicons
                name={activeTab === 'explore' && !showSearch ? 'grid' : 'grid-outline'}
                size={24}
                color={activeTab === 'explore' && !showSearch ? COLORS.cyan : COLORS.muted}
              />
            </View>
            <Text style={[styles.navText, activeTab === 'explore' && !showSearch && styles.navTextActive]}>
              Explore
            </Text>
            {activeTab === 'explore' && !showSearch && <View style={styles.navDot} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navSearchBtn}
            onPress={() => {
              setShowSearch((prev) => !prev);
              if (showSearch) { setSearchText(''); setVisibleCount(POSTS_PER_PAGE); }
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.searchCircle, showSearch && styles.searchCircleActive]}>
              <Ionicons
                name={showSearch ? 'close' : 'search'}
                size={26}
                color={showSearch ? COLORS.bg : COLORS.white}
              />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => {
              setActiveTab('favourite');
              setShowSearch(false);
              setSearchText('');
              setActiveCategory('all');
              setVisibleCount(POSTS_PER_PAGE);
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.navIconWrap, activeTab === 'favourite' && !showSearch && styles.navIconWrapActiveHeart]}>
              <Ionicons
                name={activeTab === 'favourite' && !showSearch ? 'heart' : 'heart-outline'}
                size={24}
                color={activeTab === 'favourite' && !showSearch ? '#FF4F7B' : COLORS.muted}
              />
            </View>
            <Text style={[styles.navText, activeTab === 'favourite' && !showSearch && styles.navTextActiveHeart]}>
              Favourite
            </Text>
            {activeTab === 'favourite' && !showSearch && <View style={styles.navDotHeart} />}
          </TouchableOpacity>

        </View>
      </View>
    </View>
  );
}

function PostCard({
  post,
  isFavourite,
  onFavourite,
}: {
  post: Post;
  isFavourite: boolean;
  onFavourite: () => void;
}) {
  const router = useRouter();
  return (
    <TouchableOpacity
      activeOpacity={0.86}
      style={styles.card}
      onPress={() => router.push(`/post/${post.id}`)}
    >
      <ExpoImage
        source={{ uri: post.image }}
        style={[styles.cardImage, { height: post.height }]}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
      />
      <View style={styles.cardOverlay} />
      <TouchableOpacity onPress={onFavourite} style={styles.heartBtn}>
        <Ionicons
          name={isFavourite ? 'heart' : 'heart-outline'}
          size={20}
          color={isFavourite ? COLORS.heartActive : COLORS.heart}
        />
      </TouchableOpacity>
      <View style={styles.cardContent}>
        {post.badge ? (
          <View style={[styles.badge, post.badge === 'Trending' && styles.badgeTrending]}>
            <Text style={styles.badgeText}>{post.badge}</Text>
          </View>
        ) : null}
        <Text style={styles.cardTitle} numberOfLines={2}>{post.title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  header: { height: 88, paddingTop: 45, paddingHorizontal: 19, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logo: { width: 148, height: 35 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  headerIcon: { alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, backgroundColor: COLORS.border },
  categoryWrap: { height: 58, borderBottomWidth: 1, borderBottomColor: COLORS.border, justifyContent: 'center' },
  categoryContent: { paddingHorizontal: 14, gap: 10, alignItems: 'center' },
  categoryPill: { paddingHorizontal: 18, height: 38, borderRadius: 22, borderWidth: 1.2, borderColor: COLORS.border, backgroundColor: 'rgba(255,255,255,0.035)', justifyContent: 'center', alignItems: 'center' },
  categoryPillActive: { borderColor: COLORS.cyan, backgroundColor: 'rgba(0,212,255,0.12)' },
  categoryText: { color: COLORS.muted, fontSize: 15, fontWeight: '800' },
  categoryTextActive: { color: COLORS.cyan },
  scrollContent: { paddingHorizontal: HORIZONTAL_PADDING, paddingTop: 18 },
  grid: { flexDirection: 'row', gap: CARD_GAP, alignItems: 'flex-start' },
  column: { width: CARD_WIDTH, gap: CARD_GAP },
  card: { width: CARD_WIDTH, borderRadius: 20, overflow: 'hidden', backgroundColor: COLORS.surface, borderWidth: 1.2, borderColor: COLORS.border },
  cardImage: { width: '100%', backgroundColor: COLORS.surface2 },
  cardOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.26)' },
  heartBtn: { position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.34)', alignItems: 'center', justifyContent: 'center' },
  cardContent: { position: 'absolute', left: 10, right: 8, bottom: 10 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, backgroundColor: 'rgba(0,150,170,0.68)', marginBottom: 5 },
  badgeTrending: { backgroundColor: 'rgba(0,150,170,0.68)' },
  badgeText: { color: COLORS.cyan, fontSize: 10, fontWeight: '800' },
  cardTitle: { color: COLORS.white, fontSize: 12.5, fontWeight: '700', lineHeight: 16, textShadowColor: 'rgba(0,0,0,0.7)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  loadMoreBtn: { height: 50, borderRadius: 18, borderWidth: 1.2, borderColor: COLORS.border, backgroundColor: 'rgba(255,255,255,0.035)', alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  loadMoreText: { color: COLORS.cyan, fontSize: 18, fontWeight: '700' },
  allLoadedText: { color: COLORS.muted, textAlign: 'center', marginTop: 24, fontSize: 14, fontWeight: '700' },
  emptyBox: { height: 280, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: COLORS.white, fontSize: 22, fontWeight: '900', marginTop: 14 },
  emptyText: { color: COLORS.muted, fontSize: 15, fontWeight: '700', marginTop: 6, textAlign: 'center' },
  floatingSearchWrap: { position: 'absolute', left: 24, right: 24, zIndex: 99 },
  floatingSearchBox: { height: 52, borderRadius: 40, borderWidth: 1.5, borderColor: COLORS.cyan, backgroundColor: 'rgba(17,17,25,0.97)', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 6, shadowColor: COLORS.cyan, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 15 },
  searchInput: { flex: 1, color: COLORS.white, fontSize: 16, fontWeight: '700', paddingVertical: 0 },
  bottomNavWrapper: { position: 'absolute', bottom: -5, left: 0, right: 0, paddingHorizontal: 55, paddingTop: 10 },
  bottomNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(17,17,25,0.92)', borderRadius: 70, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', paddingVertical: 2, paddingHorizontal: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  navItem: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, paddingVertical: 2, position: 'relative' },
  navIconWrap: { width: 46, height: 38, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  navIconWrapActive: { backgroundColor: 'rgba(0,212,255,0.12)' },
  navIconWrapActiveHeart: { backgroundColor: 'rgba(255,79,123,0.12)' },
  navText: { color: COLORS.muted, fontSize: 12, fontWeight: '700', marginTop: 2 },
  navTextActive: { color: COLORS.cyan, fontWeight: '800' },
  navTextActiveHeart: { color: '#FF4F7B', fontWeight: '800' },
  navDot: { position: 'absolute', bottom: -2, width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.cyan },
  navDotHeart: { position: 'absolute', bottom: -2, width: 4, height: 4, borderRadius: 5, backgroundColor: '#FF4F7B' },
  navSearchBtn: { alignItems: 'center', justifyContent: 'center', marginBottom: 0 },
  searchCircle: { width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 10 },
  searchCircleActive: { backgroundColor: COLORS.cyan, borderColor: COLORS.cyan, shadowColor: COLORS.cyan, shadowOpacity: 0.5, shadowRadius: 12, elevation: 15 },
});