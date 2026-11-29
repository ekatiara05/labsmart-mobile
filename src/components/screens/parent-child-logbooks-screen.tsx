import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { getApiFailure } from '@/api/errors';
import * as parentApi from '@/api/parent';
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

export function ParentChildLogbooksScreen() {
  const params = useLocalSearchParams<{ studentId: string; studentName?: string }>();
  const studentId = Number(params.studentId);
  const studentName = Array.isArray(params.studentName)
    ? params.studentName[0]
    : params.studentName;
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
    return parentApi.getChildLogbooks(studentId, 1, pageSize);
  }, [studentId]);

  useEffect(() => {
    if (!Number.isInteger(studentId) || studentId < 1) {
      return;
    }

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
          setError(getApiFailure(requestError, 'Logbook anak belum dapat dimuat.').message);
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
  }, [fetchFirstPage, studentId]);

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
      setError(getApiFailure(requestError, 'Logbook anak belum dapat dimuat.').message);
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
      const response = await parentApi.getChildLogbooks(
        studentId,
        pageRef.current + 1,
        pageSize,
      );
      setLogbooks((current) => [...current, ...response.data]);
      pageRef.current = response.meta.current_page;
      lastPageRef.current = response.meta.last_page;
    } catch (requestError) {
      setMoreError(getApiFailure(requestError, 'Logbook berikutnya belum dapat dimuat.').message);
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }

  function openLogbook(logbook: Logbook) {
    router.push({
      pathname: '/(orang-tua)/orang-tua/logbook/[logbookId]',
      params: {
        logbookId: String(logbook.id),
        logbook: JSON.stringify(logbook),
      },
    });
  }

  if (!Number.isInteger(studentId) || studentId < 1) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Logbook Anak" action={<BackButton />} />
        <EmptyView title="Data anak tidak valid" message="Kembali ke daftar anak." />
      </ScreenContainer>
    );
  }

  if (loading) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Logbook Anak" subtitle={studentName} action={<BackButton />} />
        <LoadingView message="Memuat logbook anak..." />
      </ScreenContainer>
    );
  }

  if (error && logbooks.length === 0) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Logbook Anak" subtitle={studentName} action={<BackButton />} />
        <ErrorView message={error} onRetry={() => void loadFirstPage()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader title="Logbook Anak" subtitle={studentName} action={<BackButton />} />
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
          <EmptyView
            title="Belum ada logbook"
            message="Logbook yang diisi guru akan muncul di sini."
          />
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
            <Text style={styles.date}>{formatDate(item.tanggal)}</Text>
            {item.nama_kelas ? <Text style={styles.meta}>Kelas {item.nama_kelas}</Text> : null}
            <Text numberOfLines={2} style={styles.preview}>
              {item.catatan_kegiatan?.trim() || 'Logbook harian'}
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
  date: {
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
