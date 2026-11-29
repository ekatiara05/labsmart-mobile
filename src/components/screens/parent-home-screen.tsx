import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';

import { getApiFailure } from '@/api/errors';
import * as parentApi from '@/api/parent';
import { useAuth } from '@/auth/AuthContext';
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
import { Child } from '@/types/parent';

export function ParentHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchChildren = useCallback(async () => parentApi.getChildren(), []);

  useEffect(() => {
    let active = true;

    fetchChildren()
      .then((response) => {
        if (active) {
          setChildren(response.data);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiFailure(requestError, 'Daftar anak belum dapat dimuat.').message);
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
  }, [fetchChildren]);

  const load = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await fetchChildren();
      setChildren(response.data);
    } catch (requestError) {
      setError(getApiFailure(requestError, 'Daftar anak belum dapat dimuat.').message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchChildren]);

  useEffect(() => {
    if (!loading && !error && children.length === 1) {
      router.push({
        pathname: '/(orang-tua)/orang-tua/anak/[studentId]',
        params: {
          studentId: String(children[0].id),
          studentName: children[0].nama,
        },
      });
    }
  }, [children, error, loading, router]);

  if (loading) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Beranda Orang Tua" subtitle={user?.name} action={<LogoutButton />} />
        <LoadingView message="Memuat daftar anak..." />
      </ScreenContainer>
    );
  }

  if (error && children.length === 0) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Beranda Orang Tua" subtitle={user?.name} action={<LogoutButton />} />
        <ErrorView message={error} onRetry={() => void load()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader title="Beranda Orang Tua" subtitle={user?.name} action={<LogoutButton />} />
      <Text style={styles.intro}>Pilih anak untuk melihat logbook hariannya.</Text>
      {error ? <ErrorView message={error} onRetry={() => void load(true)} /> : null}
      <FlatList
        data={children}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={children.length === 0 ? styles.emptyList : styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
            tintColor={labsmartTheme.brand}
            colors={[labsmartTheme.brand]}
          />
        }
        ListEmptyComponent={
          <EmptyView
            title="Belum ada anak terhubung"
            message="Hubungi sekolah jika data anak belum tercantum."
          />
        }
        renderItem={({ item }) => (
          <Card
            onPress={() =>
              router.push({
                pathname: '/(orang-tua)/orang-tua/anak/[studentId]',
                params: { studentId: String(item.id), studentName: item.nama },
              })
            }>
            <Text style={styles.childName}>{item.nama}</Text>
            <Text style={styles.meta}>
              Kelas {item.kelas ?? 'Belum ditentukan'} ·{' '}
              {item.jenis_kelamin === 'L'
                ? 'Laki-laki'
                : item.jenis_kelamin === 'P'
                  ? 'Perempuan'
                  : 'Jenis kelamin belum diisi'}
            </Text>
          </Card>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: 12,
    color: labsmartTheme.textSecondary,
    fontSize: 14,
  },
  list: {
    paddingBottom: 20,
    gap: 10,
  },
  emptyList: {
    flexGrow: 1,
  },
  childName: {
    color: labsmartTheme.text,
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    color: labsmartTheme.textSecondary,
    fontSize: 14,
  },
});
