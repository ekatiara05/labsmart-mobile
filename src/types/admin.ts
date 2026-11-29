export interface ClassSummary {
  nama_kelas: string;
  wali_kelas: string | null;
  jumlah_siswa: number;
  jumlah_logbook_terisi_hari_ini: number;
  jumlah_siswa_belum_terisi_hari_ini: number;
}

export interface AdminSummary {
  data: ClassSummary[];
  total: {
    jumlah_kelas: number;
    jumlah_siswa: number;
    jumlah_logbook_terisi_hari_ini: number;
    jumlah_siswa_belum_terisi_hari_ini: number;
  };
}
