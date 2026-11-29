import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/auth/AuthContext';

import { getApiFailure } from '@/api/errors';
import * as adminApi from '@/api/admin';
import { LogoutButton } from '@/components/logout-button';
import { ScreenHeader } from '@/components/screen-header';
import {
  Card,
  EmptyView,
  ErrorView,
  LoadingView,
  ScreenContainer,
} from '@/components/ui';
import { labsmartTheme } from '@/constants/labsmart-theme';
import { AdminSummary, ClassSummary } from '@/types/admin';

export function AdminHomeScreen() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(() => adminApi.getSummary(), []);

  useEffect(() => {
    let active = true;

    fetchSummary()
      .then((result) => {
        if (active) {
          setSummary(result);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiFailure(requestError, 'Ringkasan belum dapat dimuat.').message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchSummary]);

  const load = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      setSummary(await fetchSummary());
    } catch (requestError) {
      setError(getApiFailure(requestError, 'Ringkasan belum dapat dimuat.').message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchSummary]);

  if (loading) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Ringkasan Sekolah" subtitle={user?.name} action={<LogoutButton />} />
        <LoadingView message="Memuat ringkasan..." />
      </ScreenContainer>
    );
  }

  if (error && !summary) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Ringkasan Sekolah" subtitle={user?.name} action={<LogoutButton />} />
        <ErrorView message={error} onRetry={() => void load()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader title="Ringkasan Sekolah" subtitle={user?.name} action={<LogoutButton />} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
            tintColor={labsmartTheme.brand}
            colors={[labsmartTheme.brand]}
          />
        }>
        {error ? <ErrorView message={error} onRetry={() => void load(true)} /> : null}
        {summary ? (
          <>
            <View style={styles.totalRow}>
              <TotalCard
                label="Jumlah siswa"
                value={summary.total.jumlah_siswa}
              />
              <TotalCard
                label="Logbook terisi hari ini"
                value={summary.total.jumlah_logbook_terisi_hari_ini}
              />
            </View>
            <Text style={styles.sectionTitle}>Ringkasan per kelas</Text>
            {summary.data.length === 0 ? (
              <EmptyView title="Belum ada kelas" message="Data kelas akan muncul di sini." />
            ) : (
              summary.data.map((schoolClass) => (
                <ClassCard key={schoolClass.nama_kelas} schoolClass={schoolClass} />
              ))
            )}
          </>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

function TotalCard({ label, value }: { label: string; value: number }) {
  return (
    <Card style={styles.totalCard}>
      <Text style={styles.totalValue}>{value}</Text>
      <Text style={styles.totalLabel}>{label}</Text>
    </Card>
  );
}

function ClassCard({ schoolClass }: { schoolClass: ClassSummary }) {
  return (
    <Card>
      <View style={styles.classHeader}>
        <Text style={styles.className}>{schoolClass.nama_kelas}</Text>
        <Text style={styles.teacherName}>{schoolClass.wali_kelas ?? 'Wali kelas belum ditentukan'}</Text>
      </View>
      <View style={styles.countRow}>
        <Count label="Siswa" value={schoolClass.jumlah_siswa} />
        <Count label="Terisi" value={schoolClass.jumlah_logbook_terisi_hari_ini} />
        <Count label="Belum terisi" value={schoolClass.jumlah_siswa_belum_terisi_hari_ini} />
      </View>
    </Card>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.count}>
      <Text style={styles.countValue}>{value}</Text>
      <Text style={styles.countLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
    gap: 12,
  },
  totalRow: {
    flexDirection: 'row',
    gap: 10,
  },
  totalCard: {
    flex: 1,
    minHeight: 116,
    justifyContent: 'center',
  },
  totalValue: {
    color: labsmartTheme.brand,
    fontSize: 28,
    fontWeight: '800',
  },
  totalLabel: {
    color: labsmartTheme.textSecondary,
    fontSize: 13,
  },
  sectionTitle: {
    marginTop: 6,
    color: labsmartTheme.text,
    fontSize: 18,
    fontWeight: '700',
  },
  classHeader: {
    gap: 4,
  },
  className: {
    color: labsmartTheme.text,
    fontSize: 17,
    fontWeight: '700',
  },
  teacherName: {
    color: labsmartTheme.textSecondary,
    fontSize: 14,
  },
  countRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: labsmartTheme.border,
  },
  count: {
    flex: 1,
    gap: 2,
  },
  countValue: {
    color: labsmartTheme.text,
    fontSize: 18,
    fontWeight: '700',
  },
  countLabel: {
    color: labsmartTheme.textSecondary,
    fontSize: 12,
  },
});
