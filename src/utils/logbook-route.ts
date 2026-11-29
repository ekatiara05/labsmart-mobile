import { Logbook } from '@/types/teacher';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNullableString(value: unknown): value is string | null {
  return typeof value === 'string' || value === null;
}

export function parseLogbookRoute(value: string | string[] | undefined): Logbook | null {
  const serialized = Array.isArray(value) ? value[0] : value;
  if (!serialized) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (
      !isRecord(parsed) ||
      typeof parsed.id !== 'number' ||
      typeof parsed.student_id !== 'number' ||
      typeof parsed.tanggal !== 'string' ||
      !isNullableString(parsed.catatan_kegiatan) ||
      !isNullableString(parsed.catatan_praktik_ibadah) ||
      !isNullableString(parsed.catatan_ekskul) ||
      !isNullableString(parsed.catatan_anak) ||
      !(typeof parsed.nama_kelas === 'string' || parsed.nama_kelas === null)
    ) {
      return null;
    }

    const rawStudent = parsed.siswa;
    let siswa: { id: number; nama: string } | undefined;
    if (rawStudent !== undefined) {
      if (
        !isRecord(rawStudent) ||
        typeof rawStudent.id !== 'number' ||
        typeof rawStudent.nama !== 'string'
      ) {
        return null;
      }

      siswa = { id: rawStudent.id, nama: rawStudent.nama };
    }

    return {
      id: parsed.id,
      student_id: parsed.student_id,
      tanggal: parsed.tanggal,
      catatan_kegiatan: parsed.catatan_kegiatan,
      catatan_praktik_ibadah: parsed.catatan_praktik_ibadah,
      catatan_ekskul: parsed.catatan_ekskul,
      catatan_anak: parsed.catatan_anak,
      nama_kelas: parsed.nama_kelas,
      ...(siswa ? { siswa } : {}),
    };
  } catch {
    return null;
  }
}
