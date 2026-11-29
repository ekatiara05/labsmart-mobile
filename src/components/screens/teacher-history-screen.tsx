import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { getApiFailure } from '@/api/errors';
import * as teacherApi from '@/api/teacher';
import { ScreenHeader } from '@/components/screen-header';
import {
  Button,
  Card,
  EmptyView,
  ErrorView,
  LoadingView,
  ScreenContainer,
} from '@/components/ui';
import { labsmartTheme } from '@/constants/labsmart-theme';
import { Logbook } from '@/types/teacher';
import { formatDate } from '@/utils/dates';

const pageSize = 15;

export function TeacherHistoryScreen() {
  const [logbooks, setLogbooks] = useState<Logbook[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const pageRef = useRef(1);
  const lastPageRef = useRef(1);
  const loadingMoreRef = useRef(false);

  const fetchFirstPage = useCallback(async () => {
    return teacherApi.getLogbooks({ page: 1, per_page: pageSize });
  }, []);

  useEffect(() => {
    let active = true;

    fetchFirstPage()
      .then((response) => {
        if (active) {
          setLogbooks(response.data);
          pageRef.current = response.meta.current_page;
          lastPageRef.current = response.meta.last_page;
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiFailure(requestError, 'Riwayat logbook belum dapat dimuat.').message);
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
  }, [fetchFirstPage]);

  const loadFirstPage = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    setMoreError(null);

    try {
      const response = await fetchFirstPage();
      setLogbooks(response.data);
      pageRef.current = response.meta.current_page;
      lastPageRef.current = response.meta.last_page;
    } catch (requestError) {
      setError(getApiFailure(requestError, 'Riwayat logbook belum dapat dimuat.').message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchFirstPage]);

  async function loadNextPage() {
    if (loadingMoreRef.current || pageRef.current >= lastPageRef.current) {
      return;
    }

    loadingMoreRef.current = true;
    setLoadingMore(true);
    setMoreError(null);

    try {
      const response = await teacherApi.getLogbooks({
        page: pageRef.current + 1,
        per_page: pageSize,
      });
      setLogbooks((current) => [...current, ...response.data]);
      pageRef.current = response.meta.current_page;
      lastPageRef.current = response.meta.last_page;
    } catch (requestError) {
      setMoreError(getApiFailure(requestError, 'Riwayat berikutnya belum dapat dimuat.').message);
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }

  function openLogbook(logbook: Logbook) {
    router.push({
      pathname: '/(guru)/guru/riwayat/[logbookId]',
      params: {
        logbookId: String(logbook.id),
        logbook: JSON.stringify(logbook),
      },
    });
  }

  if (loading) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Riwayat Logbook" action={<BackButton />} />
        <LoadingView message="Memuat riwayat..." />
      </ScreenContainer>
    );
  }

  if (error && logbooks.length === 0) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Riwayat Logbook" action={<BackButton />} />
        <ErrorView message={error} onRetry={() => void loadFirstPage()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader title="Riwayat Logbook" action={<BackButton />} />
      {error ? <ErrorView message={error} onRetry={() => void loadFirstPage(true)} /> : null}
      <FlatList
        data={logbooks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={logbooks.length === 0 ? styles.emptyList : styles.list}
        onEndReached={() => void loadNextPage()}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadFirstPage(true)}
            tintColor={labsmartTheme.brand}
            colors={[labsmartTheme.brand]}
          />
        }
        ListEmptyComponent={
          <EmptyView title="Belum ada logbook" message="Logbook yang Anda isi akan tampil di sini." />
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator style={styles.footer} color={labsmartTheme.brand} />
          ) : moreError ? (
            <View style={styles.footer}>
              <Text style={styles.moreError}>{moreError}</Text>
              <Button title="Coba lagi" onPress={() => void loadNextPage()} variant="secondary" />
            </View>
          ) : (
            <View style={styles.footerSpacer} />
          )
        }
        renderItem={({ item }) => (
          <Card onPress={() => openLogbook(item)}>
            <Text style={styles.studentName}>{item.siswa?.nama ?? `Siswa ${item.student_id}`}</Text>
            <Text style={styles.meta}>{formatDate(item.tanggal)} · Kelas {item.nama_kelas ?? '-'}</Text>
            <Text numberOfLines={2} style={styles.preview}>
              {item.catatan_kegiatan?.trim() || 'Tidak ada catatan kegiatan.'}
            </Text>
          </Card>
        )}
      />
    </ScreenContainer>
  );
}

function BackButton() {
  return <Text onPress={() => router.back()} style={styles.back}>Kembali</Text>;
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 20,
    gap: 10,
  },
  emptyList: {
    flexGrow: 1,
  },
  studentName: {
    color: labsmartTheme.text,
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    color: labsmartTheme.textSecondary,
    fontSize: 13,
  },
  preview: {
    color: labsmartTheme.text,
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  footerSpacer: {
    height: 8,
  },
  moreError: {
    color: labsmartTheme.danger,
    fontSize: 13,
    textAlign: 'center',
  },
  back: {
    padding: 8,
    color: labsmartTheme.brand,
    fontSize: 14,
    fontWeight: '700',
  },
});
