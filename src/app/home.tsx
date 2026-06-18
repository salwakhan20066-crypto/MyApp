import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  Keyboard,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

const POSTS_PER_PAGE = 8;
const FAVOURITES_STORAGE_KEY = 'app_favourites';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'trending', label: 'Trending' },
  { id: 'image', label: 'Image' },
  { id: 'video', label: 'Video' },
  { id: 'prof-dp', label: 'Prof DP' },
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'logo', label: 'Logo' },
  { id: 'eid', label: 'Eid' },
  { id: 'sports', label: 'Sports' },
  { id: 'prof-i', label: 'Prof-I' },
];

const allPosts = [
  {
    id: '1',
    title: 'Cinematic Indian female fashion collage',
    category: 'cinematic',
    badge: 'New',
    height: 260,
    image: 'https://images.unsplash.com/photo-1617019114583-affb34d1b3cd?q=80&w=800',
  },
  {
    id: '2',
    title: 'Modern luxury portrait poster',
    category: 'image',
    badge: 'New',
    height: 310,
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800',
  },
  {
    id: '3',
    title: 'KERALA ELEGANCE',
    category: 'image',
    badge: 'New',
    height: 340,
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800',
  },
  {
    id: '4',
    title: 'Beautiful young Indian',
    category: 'prof-dp',
    badge: 'New',
    height: 300,
    image: 'https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?q=80&w=800',
  },
  {
    id: '5',
    title: 'South Indian mass hero poster',
    category: 'trending',
    badge: 'Trending',
    height: 330,
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800',
  },
  {
    id: '6',
    title: 'Elegant young woman',
    category: 'prof-dp',
    badge: 'New',
    height: 240,
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800',
  },
  {
    id: '7',
    title: 'Cinematic Portrait Collage',
    category: 'cinematic',
    badge: 'New',
    height: 320,
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=800',
  },
  {
    id: '8',
    title: 'Dreamy Collage portrait',
    category: 'image',
    badge: 'New',
    height: 360,
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=800',
  },
  {
    id: '9',
    title: 'Eid Mubarak image',
    category: 'eid',
    badge: 'Trending',
    height: 300,
    image: 'https://images.unsplash.com/photo-1566954979172-eaba308acdf0?q=80&w=800',
  },
  {
    id: '10',
    title: 'Football sports poster',
    category: 'sports',
    badge: 'New',
    height: 260,
    image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=800',
  },
  {
    id: '11',
    title: 'Minimal brand logo prompt',
    category: 'logo',
    badge: 'New',
    height: 250,
    image: 'https://images.unsplash.com/photo-1634942537034-2531766767d1?q=80&w=800',
  },
  {
    id: '12',
    title: 'Professional business profile',
    category: 'prof-i',
    badge: 'Trending',
    height: 310,
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=800',
  },
  {
    id: '13',
    title: 'AI video cinematic scene',
    category: 'video',
    badge: 'New',
    height: 290,
    image: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=800',
  },
  {
    id: '14',
    title: 'Dark movie poster style',
    category: 'cinematic',
    badge: 'Trending',
    height: 350,
    image: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?q=80&w=800',
  },
  {
    id: '15',
    title: 'Luxury DP portrait style',
    category: 'prof-dp',
    badge: 'New',
    height: 280,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800',
  },
  {
    id: '16',
    title: 'Creative image editing prompt',
    category: 'image',
    badge: 'New',
    height: 320,
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('explore');
  const [searchText, setSearchText] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      const rawHeight = e.endCoordinates.height;
      // Some Android devices report keyboard height inclusive of the
      // bottom navigation bar - subtract it so our offset isn't doubled up.
      const adjusted =
        Platform.OS === 'android' ? Math.max(rawHeight - insets.bottom, 0) : rawHeight;
      setKeyboardHeight(adjusted);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const loadFavourites = async () => {
      try {
        const savedFavourites = await AsyncStorage.getItem('app_favourites');
        if (savedFavourites) {
          setFavourites(JSON.parse(savedFavourites));
        }
      } catch (error) {
        console.log('Failed to load favourites:', error);
      }
    };
    loadFavourites();
  }, []);

  const filteredPosts = useMemo(() => {
    let posts = allPosts;

    if (activeTab === 'favourite') {
      posts = posts.filter((post) => favourites.includes(post.id));
    }

    if (activeCategory !== 'all') {
      if (activeCategory === 'trending') {
        posts = posts.filter((post) => post.badge === 'Trending');
      } else {
        posts = posts.filter((post) => post.category === activeCategory);
      }
    }

    if (searchText.trim()) {
      const query = searchText.trim().toLowerCase();
      posts = posts.filter(
        (post) =>
          post.title.toLowerCase().includes(query) ||
          post.category.toLowerCase().includes(query) ||
          post.badge?.toLowerCase().includes(query)
      );
    }

    return posts;
  }, [activeCategory, activeTab, favourites, searchText]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const leftColumn = visiblePosts.filter((_, index) => index % 2 === 0);
  const rightColumn = visiblePosts.filter((_, index) => index % 2 !== 0);

  const hasMore = visibleCount < filteredPosts.length;

  const handleCategoryPress = (categoryId: string) => {
    setActiveTab('explore');
    setActiveCategory(categoryId);
    setVisibleCount(POSTS_PER_PAGE);
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + POSTS_PER_PAGE);
  };

  const toggleFavourite = async (postId: string) => {
    setFavourites((prev) => {
      const updatedFavourites = prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId];

      AsyncStorage.setItem(
        FAVOURITES_STORAGE_KEY,
        JSON.stringify(updatedFavourites)
      ).catch((error) => {
        console.log('Failed to save favourites:', error);
      });

      return updatedFavourites;
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <Image
          source={require('../../assets/images/Text Style.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.headerIcon}
            onPress={() => router.push('/about')}
          >
            <Ionicons
              name="information-circle-outline"
              size={29}
              color={COLORS.white}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Categories */}
      <View style={styles.categoryWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContent}
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => handleCategoryPress(cat.id)}
                style={[
                  styles.categoryPill,
                  isActive && styles.categoryPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isActive && styles.categoryTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Posts Grid */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 110 + insets.bottom },
        ]}
      >
        {visiblePosts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="search-outline" size={46} color={COLORS.muted} />
            <Text style={styles.emptyTitle}>
              {activeTab === 'favourite'
                ? 'No favourites yet'
                : activeCategory === 'all'
                ? 'No posts found'
                : `No ${activeCategory} posts found`}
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

        {hasMore && (
          <TouchableOpacity onPress={handleLoadMore} style={styles.loadMoreBtn}>
            <Text style={styles.loadMoreText}>Load More</Text>
          </TouchableOpacity>
        )}

        {!hasMore && visiblePosts.length > 0 && (
          <Text style={styles.allLoadedText}>All posts loaded</Text>
        )}
      </ScrollView>

      {/* Floating Search Bar - bottom offset driven manually by tracked keyboard height,
          so it always sits just above the keyboard (or above the nav bar when keyboard is closed) */}
      {showSearch && (
        <View
          pointerEvents="box-none"
          style={[
            styles.floatingSearchWrap,
            {
              bottom:
                keyboardHeight > 0
                  ? keyboardHeight + 14
                  : 90 + insets.bottom,
            },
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
              <TouchableOpacity
                onPress={() => {
                  setSearchText('');
                  setVisibleCount(POSTS_PER_PAGE);
                }}
              >
                <Ionicons name="close-circle" size={20} color={COLORS.muted} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Glass Bottom Nav */}
      <View style={[styles.bottomNavWrapper, { paddingBottom: Math.max(insets.bottom - 6, 0) }]}>
        <View style={styles.bottomNav}>

          {/* Explore Tab */}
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
            <View style={[
              styles.navIconWrap,
              activeTab === 'explore' && !showSearch && styles.navIconWrapActive,
            ]}>
              <Ionicons
                name={activeTab === 'explore' && !showSearch ? 'grid' : 'grid-outline'}
                size={24}
                color={activeTab === 'explore' && !showSearch ? COLORS.cyan : COLORS.muted}
              />
            </View>
            <Text style={[
              styles.navText,
              activeTab === 'explore' && !showSearch && styles.navTextActive,
            ]}>
              Explore
            </Text>
            {activeTab === 'explore' && !showSearch && (
              <View style={styles.navDot} />
            )}
          </TouchableOpacity>

          {/* Search Button - Beech mein */}
          <TouchableOpacity
            style={styles.navSearchBtn}
            onPress={() => {
              setShowSearch((prev) => !prev);
              if (showSearch) {
                setSearchText('');
                setVisibleCount(POSTS_PER_PAGE);
              }
            }}
            activeOpacity={0.7}
          >
            <View style={[
              styles.searchCircle,
              showSearch && styles.searchCircleActive,
            ]}>
              <Ionicons
                name={showSearch ? 'close' : 'search'}
                size={26}
                color={showSearch ? COLORS.bg : COLORS.white}
              />
            </View>
          </TouchableOpacity>

          {/* Favourite Tab */}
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
            <View style={[
              styles.navIconWrap,
              activeTab === 'favourite' && !showSearch && styles.navIconWrapActiveHeart,
            ]}>
              <Ionicons
                name={activeTab === 'favourite' && !showSearch ? 'heart' : 'heart-outline'}
                size={24}
                color={activeTab === 'favourite' && !showSearch ? '#FF4F7B' : COLORS.muted}
              />
            </View>
            <Text style={[
              styles.navText,
              activeTab === 'favourite' && !showSearch && styles.navTextActiveHeart,
            ]}>
              Favourite
            </Text>
            {activeTab === 'favourite' && !showSearch && (
              <View style={styles.navDotHeart} />
            )}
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
  post: {
    id: string;
    title: string;
    category: string;
    badge: string;
    height: number;
    image: string;
  };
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
      <Image
        source={{ uri: post.image }}
        style={[styles.cardImage, { height: post.height }]}
        resizeMode="cover"
      />
      <View style={styles.cardOverlay} />
      <TouchableOpacity onPress={onFavourite} style={styles.heartBtn}>
        <Ionicons
          name={isFavourite ? 'heart' : 'heart-outline'}
          size={24}
          color={isFavourite ? COLORS.heartActive : COLORS.heart}
        />
      </TouchableOpacity>
      <View style={styles.cardContent}>
        {post.badge ? (
          <View style={[
            styles.badge,
            post.badge === 'Trending' && styles.badgeTrending,
          ]}>
            <Text style={styles.badgeText}>{post.badge}</Text>
          </View>
        ) : null}
        <Text style={styles.cardTitle}>{post.title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const CARD_GAP = 14;
const HORIZONTAL_PADDING = 18;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    height: 88,
    paddingTop: 45,
    paddingHorizontal: 19,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    width: 148,
    height: 35,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  headerIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  categoryWrap: {
    height: 58,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    justifyContent: 'center',
  },
  categoryContent: {
    paddingHorizontal: 14,
    gap: 10,
    alignItems: 'center',
  },
  categoryPill: {
    paddingHorizontal: 18,
    height: 38,
    borderRadius: 22,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(255,255,255,0.035)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryPillActive: {
    borderColor: COLORS.cyan,
    backgroundColor: 'rgba(0, 212, 255, 0.12)',
  },
  categoryText: {
    color: COLORS.muted,
    fontSize: 15,
    fontWeight: '800',
  },
  categoryTextActive: {
    color: COLORS.cyan,
  },
  scrollContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 18,
  },
  grid: {
    flexDirection: 'row',
    gap: CARD_GAP,
    alignItems: 'flex-start',
  },
  column: {
    width: CARD_WIDTH,
    gap: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    borderWidth: 1.2,
    borderColor: COLORS.border,
  },
  cardImage: {
    width: '100%',
    backgroundColor: COLORS.surface2,
  },
  cardOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.26)',
  },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    position: 'absolute',
    left: 12,
    right: 10,
    bottom: 13,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 150, 170, 0.68)',
    marginBottom: 7,
  },
  badgeTrending: {
    backgroundColor: 'rgba(0, 150, 170, 0.68)',
  },
  badgeText: {
    color: COLORS.cyan,
    fontSize: 13,
    fontWeight: '800',
  },
  cardTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 20,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  loadMoreBtn: {
    height: 50,
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(255,255,255,0.035)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  loadMoreText: {
    color: COLORS.cyan,
    fontSize: 18,
    fontWeight: '700',
  },
  allLoadedText: {
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 24,
    fontSize: 14,
    fontWeight: '700',
  },
  emptyBox: {
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 14,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },

  // Floating Search
  floatingSearchWrap: {
    position: 'absolute',
    left: 24,
    right: 24,
    zIndex: 99,
  },
  floatingSearchBox: {
    height: 52,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: COLORS.cyan,
    backgroundColor: 'rgba(17, 17, 25, 0.97)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 6,
    shadowColor: COLORS.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 15,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    paddingVertical: 0,
  },

  // Glass Bottom Nav
  bottomNavWrapper: {
    position: 'absolute',
    bottom: -5,
    left: 0,
    right: 0,
    paddingHorizontal: 55,
    paddingTop: 10,
  },
  bottomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(17, 17, 25, 0.92)',
    borderRadius: 70,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 5,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'relative',
  },
  navIconWrap: {
    width: 46,
    height: 38,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  navIconWrapActive: {
    backgroundColor: 'rgba(0, 212, 255, 0.12)',
  },
  navIconWrapActiveHeart: {
    backgroundColor: 'rgba(255, 79, 123, 0.12)',
  },
  navText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  navTextActive: {
    color: COLORS.cyan,
    fontWeight: '800',
  },
  navTextActiveHeart: {
    color: '#FF4F7B',
    fontWeight: '800',
  },
  navDot: {
    position: 'absolute',
    bottom: -2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.cyan,
  },
  navDotHeart: {
    position: 'absolute',
    bottom: -2,
    width: 4,
    height: 4,
    borderRadius: 5,
    backgroundColor: '#FF4F7B',
  },

  // Search Circle - Middle Button
  navSearchBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 0,
  },
  searchCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  searchCircleActive: {
    backgroundColor: COLORS.cyan,
    borderColor: COLORS.cyan,
    shadowColor: COLORS.cyan,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 15,
  },
});