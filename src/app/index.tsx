import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ComponentRef, useRef } from 'react';
import {
  ImageBackground,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

const BACKGROUND = require('../../assets/images/login-bg.jpg');

const COLORS = {
  brand: '#A85A2F',
  dark: '#3A1A10',
  peach: '#F0B48A',
  cream: '#FFFAF6',
  muted: '#7A5A4D',
  border: '#EDE0D6',
};

type SectionKey = 'beranda' | 'kegiatan' | 'menu';

const NAV_ITEMS: { key: SectionKey; label: string }[] = [
  { key: 'beranda', label: 'Beranda' },
  { key: 'kegiatan', label: 'Kegiatan' },
  { key: 'menu', label: 'Menu Makanan' },
];

export default function LandingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const positions = useRef<Partial<Record<SectionKey, number>>>({});

  function onSectionLayout(key: SectionKey) {
    return (event: LayoutChangeEvent) => {
      positions.current[key] = event.nativeEvent.layout.y;
    };
  }

  function scrollTo(key: SectionKey) {
    scrollRef.current?.scrollTo({ y: positions.current[key] ?? 0, animated: true });
  }

  function goToLogin() {
    router.push('/login');
  }

  return (
    <View style={styles.root}>
      <View style={[styles.navbar, isWide && styles.navbarWide]}>
        <View style={styles.brandRow}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>LS</Text>
          </View>
          <View style={styles.flexShrink}>
            <Text style={styles.brandName}>LABSMART</Text>
            {isWide ? (
              <Text style={styles.brandTagline}>
                Labschool Management and Academic Record Technology
              </Text>
            ) : null}
          </View>
        </View>

        {isWide ? (
          <View style={styles.navLinks}>
            {NAV_ITEMS.map((item) => (
              <Pressable key={item.key} onPress={() => scrollTo(item.key)}>
                <Text style={styles.navLink}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <Pressable accessibilityRole="button" onPress={goToLogin} style={styles.navButton}>
          <Text style={styles.navButtonText}>Masuk</Text>
        </Pressable>
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContent}>
        <View onLayout={onSectionLayout('beranda')}>
          <ImageBackground
            source={BACKGROUND}
            resizeMode="cover"
            style={[styles.hero, isWide && styles.heroWide]}>
            <View style={styles.heroOverlay} />

            <View style={[styles.heroInner, isWide && styles.heroInnerWide]}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>✦ Every Day Has a Story.</Text>
              </View>

              <Text style={[styles.headline, isWide && styles.headlineWide]}>
                Selamat Datang di{'\n'}
                <Text style={styles.headlineAccent}>SD Siber Syekh Nurjati Labschool</Text>
              </Text>

              <Text style={styles.lead}>
                Setiap hari adalah cerita. Setiap kegiatan adalah pengalaman belajar yang
                berharga.
              </Text>
              <Text style={styles.body}>
                Melalui LABSMART, orang tua dapat mengenal kegiatan belajar, aktivitas harian,
                dan pengalaman anak selama berada di sekolah.
              </Text>

              <View style={styles.heroButtons}>
                <Pressable accessibilityRole="button" onPress={goToLogin} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Masuk ke LABSMART</Text>
                  <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => scrollTo('kegiatan')}
                  style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Jelajahi Kegiatan</Text>
                </Pressable>
              </View>

              <View style={[styles.storyCard, isWide && styles.storyCardWide]}>
                <View style={styles.storyIcon}>
                  <Ionicons name="sparkles-outline" size={20} color={COLORS.brand} />
                </View>
                <View style={styles.flexShrink}>
                  <Text style={styles.storyLabel}>CERITA HARI INI</Text>
                  <Text style={styles.storyText}>Belajar, bermain, dan bertumbuh bersama.</Text>
                </View>
              </View>
            </View>
          </ImageBackground>
        </View>

        <View onLayout={onSectionLayout('kegiatan')} style={styles.section}>
          <Text style={styles.eyebrow}>CATAT TANGGALNYA</Text>
          <Text style={[styles.sectionTitle, isWide && styles.sectionTitleWide]}>
            Kegiatan Mendatang
          </Text>
          <Text style={styles.sectionSubtitle}>
            Persiapkan diri untuk pengalaman belajar dan kegiatan seru berikutnya.
          </Text>
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Belum ada kegiatan mendatang.</Text>
          </View>
        </View>

        <View onLayout={onSectionLayout('menu')} style={styles.section}>
          <Text style={styles.eyebrow}>SEHAT DAN LEZAT</Text>
          <Text style={[styles.sectionTitle, isWide && styles.sectionTitleWide]}>
            Menu Makanan
          </Text>
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Belum ada menu makanan.</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  flexShrink: { flexShrink: 1 },
  scrollContent: { flexGrow: 1 },

  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.cream,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  navbarWide: { paddingHorizontal: 88, paddingVertical: 16 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 },
  logoBox: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: COLORS.dark,
  },
  logoText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', fontStyle: 'italic' },
  brandName: { color: COLORS.dark, fontSize: 20, fontWeight: '800' },
  brandTagline: { color: COLORS.dark, fontSize: 10, fontWeight: '600' },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 48 },
  navLink: { color: COLORS.dark, fontSize: 15, fontWeight: '500' },
  navButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.brand,
  },
  navButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },

  hero: { justifyContent: 'center', backgroundColor: '#2B3A38' },
  heroWide: { minHeight: 640 },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(30, 20, 15, 0.50)',
  },
  heroInner: { gap: 16, paddingHorizontal: 20, paddingVertical: 40 },
  heroInnerWide: { gap: 20, paddingHorizontal: 88, paddingVertical: 64, maxWidth: 980 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  badgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  headline: { color: '#FFFFFF', fontSize: 36, fontWeight: '800', lineHeight: 42 },
  headlineWide: { fontSize: 64, lineHeight: 70 },
  headlineAccent: { color: COLORS.peach },
  lead: { color: '#FFFFFF', fontSize: 17, fontWeight: '700', lineHeight: 26 },
  body: { color: '#FFFFFF', fontSize: 15, lineHeight: 24 },
  heroButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: COLORS.brand,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  secondaryButton: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  secondaryButtonText: { color: COLORS.dark, fontSize: 15, fontWeight: '800' },
  storyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  storyCardWide: {
    position: 'absolute',
    right: 88,
    bottom: 24,
    width: 350,
    marginTop: 0,
  },
  storyIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#FBE9DE',
  },
  storyLabel: { color: COLORS.muted, fontSize: 11, fontWeight: '600' },
  storyText: { color: COLORS.dark, fontSize: 15, fontWeight: '700' },

  section: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 56,
    backgroundColor: '#FFFFFF',
  },
  eyebrow: { color: COLORS.brand, fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  sectionTitle: { color: COLORS.dark, fontSize: 32, fontWeight: '800', textAlign: 'center' },
  sectionTitleWide: { fontSize: 48 },
  sectionSubtitle: { color: COLORS.muted, fontSize: 16, textAlign: 'center' },
  emptyBox: {
    width: '100%',
    maxWidth: 1180,
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 36,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.cream,
  },
  emptyText: { color: COLORS.muted, fontSize: 14 },
});