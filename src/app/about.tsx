import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import {
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const APP_NAME = 'PrompZe';

const PRIVACY_URL = 'https://your-site.com/privacy';
const TERMS_URL = 'https://your-site.com/terms';
const APP_STORE_ID = '1234567890';
const PLAY_PACKAGE = 'com.yourcompany.prompze';

const COLORS = {
  bg: '#0d0d0d',
  surface: '#1a1a1a',
  border: 'rgba(255,255,255,0.10)',
  cyan: '#00D4FF',
  white: '#FFFFFF',
  muted: '#9aa0a6',
};

const ACTION_BUTTONS = [
  {
    key: 'share',
    title: 'Share App',
    icon: 'share-social-outline' as const,
    color: COLORS.cyan,
  },
  {
    key: 'rate',
    title: 'Rate App',
    icon: 'star-outline' as const,
    color: '#FFD700',
  },
  {
    key: 'privacy',
    title: 'Privacy Policy',
    icon: 'shield-checkmark-outline' as const,
    color: '#4CAF50',
  },
  {
    key: 'terms',
    title: 'Terms of Service',
    icon: 'document-text-outline' as const,
    color: '#FF9800',
  },
];

const FEATURES = [
  'Browse 100s of AI Photo & Video prompts',
  'Organized by categories: Trending, Images, Videos & more',
  'One-tap copy to clipboard',
  'Open directly in Gpt & Gemini',
  'Trending and new prompt discovery',
  'Search by title and keyword',
];

export default function AboutScreen() {
  const router = useRouter();

  const storeWebUrl =
    Platform.OS === 'ios'
      ? `https://apps.apple.com/app/id${APP_STORE_ID}`
      : `https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}`;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${APP_NAME}: ${storeWebUrl}`,
        url: storeWebUrl,
        title: APP_NAME,
      });
    } catch (e: any) {
      Alert.alert('Share failed', e?.message ?? 'Please try again');
    }
  };

  const handleRate = async () => {
    const nativeUrl =
      Platform.OS === 'ios'
        ? `itms-apps://itunes.apple.com/app/id${APP_STORE_ID}?action=write-review`
        : `market://details?id=${PLAY_PACKAGE}`;
    const can = await Linking.canOpenURL(nativeUrl);
    await Linking.openURL(can ? nativeUrl : storeWebUrl);
  };

  const openInBrowser = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      await Linking.openURL(url);
    }
  };

  const handlePress = (key: string) => {
    if (key === 'share') handleShare();
    else if (key === 'rate') handleRate();
    else if (key === 'privacy') openInBrowser(PRIVACY_URL);
    else if (key === 'terms') openInBrowser(TERMS_URL);
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'About PrompZe',
          headerStyle: { backgroundColor: '#0d0d0d' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '800', fontSize: 20 },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ paddingRight: 16 }}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              style={{ paddingLeft: 16 }}
            >
              <Ionicons name="settings-outline" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo / Branding */}
        <View style={styles.brandSection}>
          <Image
            source={require('../../assets/images/app-icon.png')}
            style={styles.appIcon}
            resizeMode="cover"
          />
          <Text style={styles.appName}>{APP_NAME}</Text>
          <Text style={styles.appDesc}>AI Photos & Videos Prompt Generator</Text>
        </View>

        {/* 4 Action Buttons */}
        <View style={styles.actionsSection}>
          {ACTION_BUTTONS.map((btn) => (
            <Pressable
              key={btn.key}
              onPress={() => handlePress(btn.key)}
              style={({ pressed }) => [
                styles.actionBtn,
                pressed && styles.actionBtnPressed,
              ]}
            >
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: `${btn.color}18` },
                ]}
              >
                <Ionicons name={btn.icon} size={22} color={btn.color} />
              </View>
              <Text style={styles.actionText}>{btn.title}</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color="rgba(255,255,255,0.25)"
              />
            </Pressable>
          ))}
        </View>

        {/* About Section */}
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>About {APP_NAME}</Text>
          <Text style={styles.aboutDesc}>
            {APP_NAME} is your go-to app for discovering and using AI photo
            and video prompts. Browse a curated gallery of stunning AI-generated
            examples, generate the perfect prompt for your photo, and use it
            directly in Google Gemini or your favorite AI tool.
          </Text>
          <View style={styles.featureList}>
            {FEATURES.map((feature) => (
              <View key={feature} style={styles.featureRow}>
                <Ionicons name="checkmark-circle" size={18} color={COLORS.cyan} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Copyright */}
        <Text style={styles.copyright}>
          © 2024 {APP_NAME}. All rights reserved.
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
  },

  // Logo
  brandSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  appIcon: {
    width: 96,
    height: 96,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(0,212,255,0.25)',
    marginBottom: 14,
  },
  appName: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  appDesc: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 5,
    fontWeight: '500',
  },

  // Buttons
  actionsSection: {
    gap: 10,
    marginBottom: 20,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
  },
  actionBtnPressed: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    flex: 1,
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },

  // About
  aboutSection: {
    backgroundColor: '#151515',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },
  aboutTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 10,
  },
  aboutDesc: {
    color: COLORS.muted,
    lineHeight: 24,
    fontSize: 15,
    fontWeight: '400',
  },
  featureList: {
    marginTop: 14,
    gap: 10,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  featureText: {
    color: '#8fe3ff',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
    lineHeight: 20,
  },

  copyright: {
    color: 'rgba(255,255,255,0.25)',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
  },
});