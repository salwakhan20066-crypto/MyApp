import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const COLORS = {
  bg: '#0d0d0d',
  surface: '#1a1a1a',
  border: 'rgba(255,255,255,0.10)',
  cyan: '#00D4FF',
  white: '#FFFFFF',
  muted: '#9aa0a6',
  red: '#FF4F4F',
};

const THEME_KEY = 'app_theme';

export default function SettingsScreen() {
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((val) => {
      if (val !== null) setIsDarkMode(val === 'dark');
    });
  }, []);

  const handleThemeToggle = async (value: boolean) => {
    setIsDarkMode(value);
    await AsyncStorage.setItem(THEME_KEY, value ? 'dark' : 'light');
  };

  const handleClearFavourites = () => {
    Alert.alert(
      'Clear Favourites',
      'Are you sure? All saved favourites will be removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('app_favourites');
            Alert.alert('Done', 'All favourites cleared.');
          },
        },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all locally stored data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('Done', 'Cache cleared successfully.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Settings',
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
        }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Preferences */}
        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.iconCircle, { backgroundColor: '#00D4FF18' }]}>
              <Ionicons name="notifications-outline" size={20} color={COLORS.cyan} />
            </View>
            <Text style={styles.rowText}>Notifications</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#333', true: '#00D4FF55' }}
              thumbColor={notificationsEnabled ? COLORS.cyan : '#666'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={[styles.iconCircle, { backgroundColor: '#FFD70018' }]}>
              <Ionicons
                name={isDarkMode ? 'moon-outline' : 'sunny-outline'}
                size={20}
                color="#FFD700"
              />
            </View>
            <View style={styles.rowMeta}>
              <Text style={styles.rowText}>Dark Mode</Text>
              <Text style={styles.rowSubText}>
                {isDarkMode ? 'Dark theme is on' : 'Light theme is on'}
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={handleThemeToggle}
              trackColor={{ false: '#FFD70055', true: '#FFD70055' }}
              thumbColor="#FFD700"
            />
          </View>
        </View>

        {/* Data */}
        <Text style={styles.sectionLabel}>DATA</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={handleClearFavourites}>
            <View style={[styles.iconCircle, { backgroundColor: '#FF4F7B18' }]}>
              <Ionicons name="heart-dislike-outline" size={20} color="#FF4F7B" />
            </View>
            <Text style={styles.rowText}>Clear Favourites</Text>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.25)" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.row} onPress={handleClearCache}>
            <View style={[styles.iconCircle, { backgroundColor: '#FF4F4F18' }]}>
              <Ionicons name="trash-outline" size={20} color={COLORS.red} />
            </View>
            <Text style={[styles.rowText, { color: COLORS.red }]}>Clear Cache</Text>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.25)" />
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <Text style={styles.sectionLabel}>APP INFO</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={() => router.push('/about')}>
            <View style={[styles.iconCircle, { backgroundColor: '#4CAF5018' }]}>
              <Ionicons name="information-circle-outline" size={20} color="#4CAF50" />
            </View>
            <Text style={styles.rowText}>About PrompZe</Text>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.25)" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={[styles.iconCircle, { backgroundColor: '#9C27B018' }]}>
              <Ionicons name="code-slash-outline" size={20} color="#9C27B0" />
            </View>
            <Text style={styles.rowText}>Version</Text>
            <Text style={styles.versionText}>1.0.0</Text>
          </View>
        </View>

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
    paddingTop: 16,
  },
  sectionLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 10,
    marginTop: 8,
    paddingLeft: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
  },
  rowMeta: {
    flex: 1,
    gap: 2,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  rowSubText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 70,
  },
  versionText: {
    color: COLORS.muted,
    fontSize: 15,
    fontWeight: '700',
  },
});