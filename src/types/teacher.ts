export interface TeacherClass {
  id: number;
  nama_kelas: string;
  tahun_ajaran: string;
  wali_kelas_id: number | null;
}

export interface TeacherStudent {
  id: number;
  nama: string;
  nis: string;
  nama_kelas: string | null;
  status_logbook: {
    status: 'sudah' | 'belum';
    id: number | null;
  };
}

export interface Logbook {
  id: number;
  student_id: number;
  tanggal: string;
  catatan_kegiatan: string | null;
  catatan_praktik_ibadah: string | null;
  catatan_ekskul: string | null;
  catatan_anak: string | null;
  nama_kelas: string | null;
  siswa?: {
    id: number;
    nama: string;
  };
}

export interface TeacherProfileResponse {
  user: {
    id: number;
    name: string;
    username: string;
    role: 'guru';
    classes: TeacherClass[];
  };
}
