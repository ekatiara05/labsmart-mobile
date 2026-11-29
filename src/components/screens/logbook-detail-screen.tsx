import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { ScreenHeader } from '@/components/screen-header';
import { Card, EmptyView, ScreenContainer } from '@/components/ui';
import { labsmartTheme } from '@/constants/labsmart-theme';
import { Logbook } from '@/types/teacher';
import { formatDate } from '@/utils/dates';

interface LogbookDetailScreenProps {
  logbook: Logbook | null;
  onBack: () => void;
  title?: string;
  loading?: boolean;
}

const noteSections = [
  { key: 'catatan_kegiatan', title: 'Catatan Kegiatan' },
  { key: 'catatan_praktik_ibadah', title: 'Catatan Praktik Ibadah' },
  { key: 'catatan_ekskul', title: 'Catatan Ekstrakurikuler' },
  { key: 'catatan_anak', title: 'Catatan Anak' },
] as const;

export function LogbookDetailScreen({
  logbook,
  onBack,
  title = 'Detail Logbook',
  loading = false,
}: LogbookDetailScreenProps) {
  if (loading) {
    return (
      <ScreenContainer>
        <ScreenHeader title={title} />
        <ActivityIndicator size="large" color={labsmartTheme.brand} />
      </ScreenContainer>
    );
  }

  if (!logbook) {
    return (
      <ScreenContainer>
        <ScreenHeader title={title} />
        <Text onPress={onBack} style={styles.back}>Kembali</Text>
        <EmptyView
          title="Detail tidak tersedia"
          message="Logbook tidak ditemukan atau Anda tidak berhak melihatnya."
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title={title}
        subtitle={logbook.siswa?.nama ?? `Siswa ID ${logbook.student_id}`}
        action={<Text onPress={onBack} style={styles.back}>Kembali</Text>}
      />
      <Card>
        <Text style={styles.metaLabel}>Tanggal</Text>
        <Text style={styles.metaValue}>{formatDate(logbook.tanggal)}</Text>
        {logbook.nama_kelas ? (
          <Text style={styles.className}>Kelas {logbook.nama_kelas}</Text>
        ) : null}
      </Card>
      {noteSections.map(({ key, title: sectionTitle }) => (
        <Card key={key}>
          <Text style={styles.sectionTitle}>{sectionTitle}</Text>
          <Text style={styles.note}>
            {logbook[key]?.trim() || 'Belum ada catatan.'}
          </Text>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  back: {
    alignSelf: 'flex-start',
    padding: 8,
    color: labsmartTheme.brand,
    fontSize: 14,
    fontWeight: '700',
  },
  metaLabel: {
    color: labsmartTheme.textSecondary,
    fontSize: 13,
  },
  metaValue: {
    color: labsmartTheme.text,
    fontSize: 16,
    fontWeight: '700',
  },
  className: {
    color: labsmartTheme.textSecondary,
    fontSize: 14,
  },
  sectionTitle: {
    color: labsmartTheme.brandDark,
    fontSize: 15,
    fontWeight: '700',
  },
  note: {
    color: labsmartTheme.text,
    fontSize: 15,
    lineHeight: 22,
  },
});