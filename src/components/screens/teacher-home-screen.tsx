import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { getApiFailure } from '@/api/errors';
import * as teacherApi from '@/api/teacher';
import { useAuth } from '@/auth/AuthContext';
import { LogoutButton } from '@/components/logout-button';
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
import { TeacherStudent } from '@/types/teacher';
import { formatDate, getTodayDate } from '@/utils/dates';

export function TeacherHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [students, setStudents] = useState<TeacherStudent[]>([]);
  const [className, setClassName] = useState('Kelas belum ditentukan');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
      const [studentResponse, profile] = await Promise.all([
        teacherApi.getStudents(getTodayDate()),
        teacherApi.getProfile(),
      ]);

      return {
        students: studentResponse.data,
        className:
          profile.user.classes[0]?.nama_kelas ??
          studentResponse.data[0]?.nama_kelas ??
          'Kelas belum ditentukan',
      };
  }, []);

  useEffect(() => {
    let active = true;

    fetchDashboard()
      .then(({ students: result, className: resultClassName }) => {
        if (active) {
          setStudents(result);
          setClassName(resultClassName);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiFailure(requestError, 'Daftar siswa belum dapat dimuat.').message);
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
  }, [fetchDashboard]);

  const load = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const result = await fetchDashboard();
      setStudents(result.students);
      setClassName(result.className);
    } catch (requestError: unknown) {
      setError(getApiFailure(requestError, 'Daftar siswa belum dapat dimuat.').message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchDashboard]);

  function openStudent(student: TeacherStudent) {
    router.push({
      pathname: '/(guru)/guru/logbook/[studentId]',
      params: {
        studentId: String(student.id),
        studentName: student.nama,
      },
    });
  }

  if (loading) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Beranda Guru" subtitle={user?.name} action={<LogoutButton />} />
        <LoadingView message="Memuat daftar siswa..." />
      </ScreenContainer>
    );
  }

  if (error && students.length === 0) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Beranda Guru" subtitle={user?.name} action={<LogoutButton />} />
        <ErrorView message={error} onRetry={() => void load()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader title="Beranda Guru" subtitle={user?.name} action={<LogoutButton />} />
      <View style={styles.classRow}>
        <View>
          <Text style={styles.classLabel}>Kelas wali</Text>
          <Text style={styles.className}>{className}</Text>
        </View>
        <Text style={styles.date}>{formatDate(getTodayDate())}</Text>
      </View>
      <Button
        title="Riwayat logbook"
        variant="secondary"
        onPress={() => router.push('/(guru)/guru/riwayat/index')}
        style={styles.historyButton}
      />
      {error ? <ErrorView message={error} onRetry={() => void load(true)} /> : null}
      <FlatList
        data={students}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={students.length === 0 ? styles.emptyList : styles.list}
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
            title="Belum ada siswa"
            message="Siswa kelas yang Anda walikan akan muncul di sini."
          />
        }
        renderItem={({ item }) => (
          <Card onPress={() => openStudent(item)}>
            <View style={styles.studentRow}>
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{item.nama}</Text>
                <Text style={styles.studentMeta}>
                  {item.nis} · {item.nama_kelas ?? className}
                </Text>
              </View>
              <Text
                style={[
                  styles.status,
                  item.status_logbook.status === 'sudah' ? styles.done : styles.pending,
                ]}>
                {item.status_logbook.status === 'sudah' ? 'Sudah diisi' : 'Belum diisi'}
              </Text>
            </View>
          </Card>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  classRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  classLabel: {
    color: labsmartTheme.textSecondary,
    fontSize: 13,
  },
  className: {
    color: labsmartTheme.text,
    fontSize: 18,
    fontWeight: '700',
  },
  date: {
    color: labsmartTheme.textSecondary,
    fontSize: 13,
  },
  historyButton: {
    marginBottom: 12,
  },
  list: {
    paddingBottom: 20,
    gap: 10,
  },
  emptyList: {
    flexGrow: 1,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  studentInfo: {
    flex: 1,
    gap: 5,
  },
  studentName: {
    color: labsmartTheme.text,
    fontSize: 16,
    fontWeight: '700',
  },
  studentMeta: {
    color: labsmartTheme.textSecondary,
    fontSize: 13,
  },
  status: {
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: '700',
  },
  done: {
    backgroundColor: '#E4F3EF',
    color: labsmartTheme.brandDark,
  },
  pending: {
    backgroundColor: labsmartTheme.warningBackground,
    color: labsmartTheme.warningText,
  },
});
