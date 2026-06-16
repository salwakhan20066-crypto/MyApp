// src/app/about.tsx
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import {
    Image,
    Linking,
    Platform,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const COLORS = {
  bg: '#05060A',
  white: '#FFFFFF',
  muted: '#9CA3AF',
  cyan: '#00D4FF',
  border: 'rgba(255,255,255,0.12)',
  itemBg: '#0E1117',
};

// src/app/about.tsx
const ICONS = {
  appIcon: require('../../assets/images/app-icon.png'), // ya LOGO.png agar woh dikhana ho
};

const LINKS = {
  website: 'https://prompze.com',
  privacy: 'https://prompze.com/privacy',
  terms: 'https://prompze.com/terms',
  email: 'mailto:support@prompze.com',
  ios: 'https://apps.apple.com/app/idXXXXXXXXX',
  android: 'https://play.google.com/store/apps/details?id=com.your.app',
};

export default function AboutScreen() {
  const router = useRouter();

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const buildNumber =
    Platform.OS === 'ios'
      ? Constants.expoConfig?.ios?.buildNumber
      : Constants.expoConfig?.android?.versionCode?.toString();

  const onShare = async () => {
    const url = Platform.select({ ios: LINKS.ios, android: LINKS.android }) || LINKS.website;
    try {
      await Share.share({
        message: `Check out PrompZe — AI Photo Editing Prompt Generator.\n${url}`,
        url,
        title: 'PrompZe',
      });
    } catch {}
  };

  const rateApp = () => {
    const url = Platform.select({ ios: LINKS.ios, android: LINKS.android }) || LINKS.website;
    Linking.openURL(url).catch(() => {});
  };

  const open = (url: string) => Linking.openURL(url).catch(() => {});

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header: Back + Centered BOXED app logo (no text/heading) */}
        <View style={styles.headerBar}>
          <TouchableOpacity style={styles.sideBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.white} />
          </TouchableOpacity>

          <View style={styles.brandCenterBox}>
            <View style={styles.logoBox}>
              <Image source={ICONS.appIcon} style={styles.logoImage} />
            </View>
          </View>

          <View style={styles.sideBtn} />
        </View>

        {/* Quick actions */}
        <View style={styles.cardList}>
          <Row icon="share-social-outline" label="Share App" onPress={onShare} />
          <Row icon="star-outline" label="Rate App" onPress={rateApp} />
          <Row icon="shield-outline" label="Privacy Policy" onPress={() => open(LINKS.privacy)} />
          <Row icon="document-text-outline" label="Terms of Service" onPress={() => open(LINKS.terms)} />
        </View>

        {/* About details */}
        <View style={styles.aboutCard}>
          <Text style={styles.sectionTitle}>About PrompZe</Text>
          <Text style={styles.aboutText}>
            PrompZe aap ko AI photo editing prompts discover aur use karne me help karta hai.
            Gallery se idea lo, ek tap me prompt generate karo, aur Gemini/ChatGPT me direct use karo.
          </Text>

          <View style={styles.bullets}>
            <Bullet text="Curated AI photo prompts library" />
            <Bullet text="One‑tap copy for Gemini/ChatGPT" />
            <Bullet text="Clean, modern, fast UI" />
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={() => open(LINKS.email)}>
            <Text style={styles.footerLink}>Contact: support@prompze.com</Text>
          </TouchableOpacity>
          <Text style={styles.version}>
            Version {version}{buildNumber ? ` (${buildNumber})` : ''}
          </Text>
        </View>

        <View style={{ height: 28 }} />
      </ScrollView>
    </View>
  );
}

type RowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
};

function Row({ icon, label, onPress }: RowProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.row}>
      <View style={styles.rowLeft}>
        <Ionicons name={icon} size={20} color={COLORS.cyan} />
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
    </TouchableOpacity>
  );
}

function Bullet({ text }: { text: string }) {
  return (
    <View style={styles.bulletRow}>
      <Ionicons name="checkmark-done-circle" size={18} color="#11D67B" />
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 44, paddingHorizontal: 16, paddingBottom: 24 },

  // Header
  headerBar: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sideBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#151821',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCenterBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Boxed App Logo (center)
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0E1117',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  logoImage: {
    width: '88%',
    height: '88%',
    resizeMode: 'contain',
  },

  // List
  cardList: { marginTop: 16, gap: 12 },
  row: {
    height: 64,
    borderRadius: 16,
    backgroundColor: COLORS.itemBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowLabel: { color: COLORS.white, fontSize: 16, fontWeight: '800' },

  // About section
  aboutCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.itemBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: { color: COLORS.white, fontSize: 18, fontWeight: '900', marginBottom: 8 },
  aboutText: { color: COLORS.muted, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  bullets: { marginTop: 10, gap: 8 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bulletText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },

  // Footer
  footer: { alignItems: 'center', marginTop: 18, gap: 6 },
  footerLink: { color: COLORS.cyan, fontSize: 13, fontWeight: '800' },
  version: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
});