// src/app/post/[id].tsx
const ICONS = {
  logo: require('../../../assets/images/promptze.png'),
  chatgpt: require('../../../assets/images/chatgpt.png'),
  gemini: require('../../../assets/images/gemini.png'),
};
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { db } from '../../config/firebase';

const COLORS = {
  bg: '#05060A',
  surface: '#111119',
  cyan: '#00D4FF',
  white: '#FFFFFF',
  muted: '#9CA3AF',
  border: 'rgba(255,255,255,0.12)',
  ring: '#2B2F3A',
};

// CUSTOMIZATION
// 'center' => brand bilkul center (back ke left ka mirror placeholder right me banega)
// 'inline' => back ke saath left side pe inline
const BRAND_MODE: 'center' | 'inline' = 'center';

// Brand config: image ya text (toggle useImage)
const BRAND = {
  useImage: true,
  text: 'PrompZe',
};

const PREVIEW_LEN = 180;
const SCREEN_WIDTH = Dimensions.get('window').width;
// Image card width = screen width minus horizontal padding (18 * 2) and border (1.6 * 2)
const IMAGE_CARD_WIDTH = SCREEN_WIDTH - 18 * 2 - 1.6 * 2;
const IMAGE_ASPECT_RATIO = 4 / 5; // width / height -> consistent portrait ratio on every device

// Type matching Firestore post documents
type Post = {
  id: string;
  title: string;
  category: string;
  badge?: string;
  image: string;
  prompt?: string;
};

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  // Prompt states
  const [fullPrompt, setFullPrompt] = useState('');
  const [typedPrompt, setTypedPrompt] = useState('');
  const [typing, setTyping] = useState(false);
  const [generatedOnce, setGeneratedOnce] = useState(false);

  const typingTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Copy toast anim
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const toastY = useRef(new Animated.Value(10)).current;

  const showCopiedToast = () => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(toastOpacity, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.timing(toastY, { toValue: 0, duration: 180, useNativeDriver: true }),
      ]),
      Animated.delay(1000),
      Animated.parallel([
        Animated.timing(toastOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(toastY, { toValue: 10, duration: 200, useNativeDriver: true }),
      ]),
    ]).start();
  };

  // Fetch post from Firestore by document id
  useEffect(() => {
    let isMounted = true;

    const fetchPost = async () => {
      try {
        setLoading(true);
        const postId = String(id);
        const docRef = doc(db, 'posts', postId);
        const snap = await getDoc(docRef);

        if (!isMounted) return;

        if (snap.exists()) {
          const data = snap.data();
          setPost({
            id: snap.id,
            title: data.title ?? '',
            category: data.category ?? '',
            badge: data.badge ?? '',
            image: data.image ?? '',
            prompt: data.prompt ?? '',
          });
        } else {
          setPost(null);
        }
      } catch (e) {
        console.warn('Failed to fetch post', e);
        if (isMounted) setPost(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    return () => {
      if (typingTimer.current !== null) {
        clearInterval(typingTimer.current);
        typingTimer.current = null;
      }
    };
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.cyan} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={styles.title}>Post not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const buildPrompt = (p: Post) => {
    // Agar Firestore mein already prompt field saved hai to wahi use karo
    if (p.prompt && p.prompt.trim().length > 0) {
      return p.prompt;
    }
    return [
      `Title: ${p.title}`,
      `Category: ${p.category}${p.badge ? ` | Badge: ${p.badge}` : ''}`,
      '',
      'Generate a high-quality creative prompt for an AI design/post:',
      '- Keep style clean, modern, and visually appealing.',
      '- Focus on cinematic lighting and depth (if applicable).',
      '- Output should include short caption + 3-5 relevant hashtags.',
      '',
      'Deliverables:',
      '1) One-line caption',
      '2) Expanded prompt/instructions (2-3 lines)',
      '3) Hashtags (comma separated)',
    ].join('\n');
  };

  const getPreview = (text: string) => {
    if (!text) return '';
    return text.length > PREVIEW_LEN ? text.slice(0, PREVIEW_LEN) + '...' : text;
  };

  const startTyping = (text: string) => {
    if (typingTimer.current !== null) {
      clearInterval(typingTimer.current);
      typingTimer.current = null;
    }
    setTypedPrompt('');
    setTyping(true);

    let i = 0;
    typingTimer.current = setInterval(() => {
      i++;
      setTypedPrompt(text.slice(0, i));
      if (i >= text.length) {
        setTyping(false);
        if (typingTimer.current !== null) {
          clearInterval(typingTimer.current);
          typingTimer.current = null;
        }
      }
    }, 10);
  };

  const onGeneratePrompt = () => {
    const p = buildPrompt(post);
    setFullPrompt(p);
    setGeneratedOnce(true);
    startTyping(p);
  };

  const onCopy = async () => {
    try {
      const text = fullPrompt || buildPrompt(post);
      await Clipboard.setStringAsync(text);
      showCopiedToast();
    } catch (e) {
      console.warn('Copy failed', e);
    }
  };

  const openGemini = async () => {
    await onCopy();
    Linking.openURL('https://gemini.google.com/app').catch((e) => console.warn('Gemini open failed', e));
  };

  const openChatGPT = async () => {
    await onCopy();
    Linking.openURL('https://chat.openai.com/').catch((e) => console.warn('ChatGPT open failed', e));
  };

  const previewText = getPreview(typedPrompt || fullPrompt);

  const renderBrand = () => {
    if (BRAND.useImage) {
      return <Image source={ICONS.logo} style={styles.headerLogo} />;
    }
    return <Text style={styles.brandTextFancy}>{BRAND.text}</Text>;
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      {/* Header - fixed outside ScrollView so it never scrolls with content */}
      {BRAND_MODE === 'center' ? (
        <View style={[styles.headerBar, styles.headerFixed]}>
          <TouchableOpacity style={styles.sideBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.white} />
          </TouchableOpacity>

          <View style={styles.brandCenterBox}>{renderBrand()}</View>

          {/* Right side placeholder to keep brand perfectly centered */}
          <View style={styles.sideBtn} />
        </View>
      ) : (
        <View style={[styles.headerInline, styles.headerFixed]}>
          <TouchableOpacity style={styles.sideBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <View style={styles.brandInlineBox}>{renderBrand()}</View>
        </View>
      )}

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Image */}
        <View style={styles.imageWrap}>
          <Image source={{ uri: post.image }} style={styles.image} resizeMode="cover" />
        </View>

        {/* Info */}
        <View style={styles.infoBox}>
          {!!post.badge && <Text style={styles.badge}>{post.badge}</Text>}
          <Text style={styles.title}>{post.title}</Text>
          <Text style={styles.category}>Category: {post.category}</Text>
        </View>

        {/* Generate button (sirf pehli dafa) */}
        {!generatedOnce && (
          <TouchableOpacity style={styles.generateBtn} onPress={onGeneratePrompt}>
            <Ionicons name="flash-outline" size={20} color={COLORS.cyan} />
            <Text style={styles.generateText}>{typing ? 'Generating...' : 'Generate Prompt'}</Text>
          </TouchableOpacity>
        )}

        {/* Prompt preview */}
        {(typedPrompt.length > 0 || fullPrompt.length > 0) && (
          <View style={styles.promptBox}>
            <Text style={styles.promptText}>{previewText}</Text>
          </View>
        )}

        {/* Actions */}
        {(typedPrompt.length > 0 || fullPrompt.length > 0) && (
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.copyBigBtn} onPress={onCopy}>
              <Ionicons name="copy-outline" size={22} color="#0B0B0B" />
              <Text style={styles.copyBigText}>Copy Prompt</Text>
            </TouchableOpacity>

            {/* Circle brand buttons with per-brand scale */}
            <CircleBrandButton source={ICONS.gemini} onPress={openGemini} size={68} scale={1.05} />
            <CircleBrandButton source={ICONS.chatgpt} onPress={openChatGPT} size={68} scale={0.94} />
          </View>
        )}

        <View style={{ height: 26 }} />
      </ScrollView>

      {/* Fade-in copied toast */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.toast,
          { opacity: toastOpacity, transform: [{ translateY: toastY }] },
        ]}
      >
        <Ionicons name="checkmark-circle" size={18} color="#11D67B" />
        <Text style={styles.toastText}>Prompt copied</Text>
      </Animated.View>
    </View>
  );
}

function CircleBrandButton({
  source,
  size = 64,
  scale = 0.92,
  onPress,
}: {
  source: any;
  size?: number;
  scale?: number;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.circleBtn,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
      accessibilityRole="button"
    >
      <Image
        source={source}
        style={{
          width: '100%',
          height: '100%',
          resizeMode: 'contain',
          transform: [{ scale }],
        }}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingTop: 14, paddingHorizontal: 18, paddingBottom: 40 },

  // Fixed header wrapper - sits above ScrollView, respects safe area + status bar
  headerFixed: {
    paddingTop: 60,
    paddingHorizontal: 18,
    paddingBottom: 12,
    backgroundColor: COLORS.bg,
    marginBottom: 0,
  },

  // Header centered mode
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sideBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#151821',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCenterBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Header inline mode
  headerInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandInlineBox: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: COLORS.border,
  },

  // Brand visuals (Image/Text)
  headerLogo: {
    height: 30,
    width: undefined,
    aspectRatio: 4.2,
    resizeMode: 'contain',
  },
  brandTextFancy: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.2,
  },

  // Image stroke + clipping
  imageWrap: {
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#111',
    borderWidth: 1.6,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  image: { width: '100%', aspectRatio: IMAGE_ASPECT_RATIO },

  infoBox: { marginTop: 18 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#00D9FF33',
    color: COLORS.cyan,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
  },
  title: {
    color: COLORS.white,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    marginBottom: 8,
  },
  category: { color: COLORS.muted, fontSize: 16, fontWeight: '700', marginBottom: 6 },

  // Generate button
  generateBtn: {
    marginTop: 16,
    height: 48,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  generateText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },

  // Prompt preview
  promptBox: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    backgroundColor: '#0D0F16',
    padding: 14,
  },
  promptText: { color: COLORS.white, fontSize: 14, lineHeight: 20, fontWeight: '700' },

  // Actions
  actionsRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  // Big rectangular Copy button
  copyBigBtn: {
    flex: 1,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  copyBigText: { color: '#0B0B0B', fontSize: 16, fontWeight: '900' },

  // Circular brand buttons (ring + background)
  circleBtn: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: '#12151D',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    overflow: 'hidden',
  },

  // Toast
  toast: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 22,
    alignSelf: 'center',
    marginHorizontal: 22,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(17, 214, 123, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(17, 214, 123, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  toastText: { color: '#CFF6E6', fontSize: 13, fontWeight: '800' },

  // Fallback back button
  backButton: {
    marginTop: 20,
    backgroundColor: COLORS.cyan,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  backText: { color: '#000', fontSize: 16, fontWeight: '800' },
});