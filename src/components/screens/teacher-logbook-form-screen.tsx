import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import { getApiFailure } from '@/api/errors';
import * as teacherApi from '@/api/teacher';
import { ScreenHeader } from '@/components/screen-header';
import {
  Button,
  Card,
  ErrorView,
  LoadingView,
  ScreenContainer,
  TextField,
} from '@/components/ui';
import { labsmartTheme } from '@/constants/labsmart-theme';
import { Logbook } from '@/types/teacher';
import { getTodayDate, isValidIsoDate } from '@/utils/dates';

type NoteKey =
  | 'catatan_kegiatan'
  | 'catatan_praktik_ibadah'
  | 'catatan_ekskul'
  | 'catatan_anak';

type NoteValues = Record<NoteKey, string>;

const emptyNotes: NoteValues = {
  catatan_kegiatan: '',
  catatan_praktik_ibadah: '',
  catatan_ekskul: '',
  catatan_anak: '',
};

const noteFields: { key: NoteKey; label: string }[] = [
  { key: 'catatan_kegiatan', label: 'Catatan kegiatan' },
  { key: 'catatan_praktik_ibadah', label: 'Catatan praktik ibadah' },
  { key: 'catatan_ekskul', label: 'Catatan ekstrakurikuler' },
  { key: 'catatan_anak', label: 'Catatan anak' },
];

export function TeacherLogbookFormScreen() {
  const params = useLocalSearchParams<{
    studentId: string;
    studentName?: string;
  }>();
  const studentId = Number(params.studentId);
  const studentName = Array.isArray(params.studentName)
    ? params.studentName[0]
    : params.studentName;
  const [tanggal, setTanggal] = useState(getTodayDate());
  const [notes, setNotes] = useState<NoteValues>(emptyNotes);
  const [existing, setExisting] = useState<Logbook | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupRetry, setLookupRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const dateError = isValidIsoDate(tanggal)
    ? undefined
    : 'Gunakan tanggal dengan format YYYY-MM-DD.';

  useEffect(() => {
    if (!Number.isInteger(studentId) || studentId < 1 || dateError) {
      return;
    }

    let active = true;

    teacherApi
      .getLogbooks({ student_id: studentId, tanggal, per_page: 1 })
      .then((response) => {
        if (!active) {
          return;
        }

        const found = response.data.find(
          (logbook) => logbook.student_id === studentId && logbook.tanggal === tanggal,
        );
        setExisting(found ?? null);
        if (found) {
          setNotes({
            catatan_kegiatan: found.catatan_kegiatan ?? '',
            catatan_praktik_ibadah: found.catatan_praktik_ibadah ?? '',
            catatan_ekskul: found.catatan_ekskul ?? '',
            catatan_anak: found.catatan_anak ?? '',
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLookupError(getApiFailure(error, 'Logbook belum dapat diperiksa.').message);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingExisting(false);
        }
      });

    return () => {
      active = false;
    };
  }, [dateError, lookupRetry, studentId, tanggal]);

  const updateNote = useCallback((key: NoteKey, value: string) => {
    setNotes((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: '' }));
    setMessage(null);
  }, []);

  async function save() {
    if (dateError) {
      setMessage(dateError);
      return;
    }

    const hasNote = Object.values(notes).some((value) => value.trim().length > 0);
    if (!hasNote) {
      setMessage('Minimal satu catatan harus diisi.');
      return;
    }

    setSaving(true);
    setMessage(null);
    setFieldErrors({});

    const payload = {
      catatan_kegiatan: notes.catatan_kegiatan.trim() || null,
      catatan_praktik_ibadah: notes.catatan_praktik_ibadah.trim() || null,
      catatan_ekskul: notes.catatan_ekskul.trim() || null,
      catatan_anak: notes.catatan_anak.trim() || null,
    };

    try {
      if (existing) {
        await teacherApi.updateLogbook(existing.id, payload);
      } else {
        await teacherApi.createLogbook({
          student_id: studentId,
          tanggal,
          ...payload,
        });
      }

      router.replace('/guru');
    } catch (error: unknown) {
      const failure = getApiFailure(error, 'Logbook belum dapat disimpan.');
      setMessage(failure.message);
      setFieldErrors(failure.fieldErrors);
    } finally {
      setSaving(false);
    }
  }

  if (!Number.isInteger(studentId) || studentId < 1) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Logbook Siswa" action={<BackButton />} />
        <Text style={styles.message}>Data siswa tidak valid. Kembali ke daftar siswa.</Text>
      </ScreenContainer>
    );
  }

  if (loadingExisting) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Logbook Siswa" subtitle={studentName} action={<BackButton />} />
        <LoadingView message="Memeriksa logbook pada tanggal ini..." />
      </ScreenContainer>
    );
  }

  if (lookupError) {
    return (
      <ScreenContainer>
        <ScreenHeader title="Logbook Siswa" subtitle={studentName} action={<BackButton />} />
        <ErrorView
          message={lookupError}
          onRetry={() => {
            setLoadingExisting(true);
            setLookupError(null);
            setLookupRetry((current) => current + 1);
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title={existing ? 'Perbarui Logbook' : 'Isi Logbook'}
        subtitle={studentName}
        action={<BackButton />}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}>
        <ScrollView contentContainerStyle={styles.formScroll}>
          <Card style={styles.formCard}>
            <TextField
              label="Tanggal"
              value={tanggal}
              onChangeText={(value) => {
                setTanggal(value);
                setLoadingExisting(isValidIsoDate(value));
                setExisting(null);
                setNotes(emptyNotes);
                setLookupError(null);
              }}
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
              error={dateError}
            />
            {noteFields.map(({ key, label }) => (
              <TextField
                key={key}
                label={label}
                value={notes[key]}
                onChangeText={(value) => updateNote(key, value)}
                multiline
                placeholder={`Tulis ${label.toLowerCase()}...`}
                error={fieldErrors[key]}
              />
            ))}
            {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
            <Button
              title={existing ? 'Perbarui' : 'Simpan'}
              onPress={() => void save()}
              loading={saving}
              disabled={Boolean(dateError) || loadingExisting}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

function BackButton() {
  return <Text onPress={() => router.back()} style={styles.back}>Kembali</Text>;
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  formScroll: {
    paddingBottom: 24,
  },
  formCard: {
    marginBottom: 24,
  },
  back: {
    padding: 8,
    color: labsmartTheme.brand,
    fontSize: 14,
    fontWeight: '700',
  },
  message: {
    marginVertical: 12,
    color: labsmartTheme.danger,
    fontSize: 14,
  },
});
