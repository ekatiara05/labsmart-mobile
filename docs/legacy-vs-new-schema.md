# Legacy vs skema baru — logbook

Sumber web legacy tidak ditemukan, sehingga field dan nama kolom lama tidak bisa diverifikasi. Kolom web lama di bawah ini tidak boleh dianggap tidak ada; statusnya belum diketahui.

| Makna/field yang dibandingkan | Web lama | `logbooks` backend | Catatan |
|---|---|---|---|
| Siswa | Belum diketahui | `student_id` (FK ke `students`) | Relasi siswa tersedia di backend. |
| Tanggal | Belum diketahui | `tanggal` (`date`) | Satu logbook per siswa per tanggal dibatasi unique. |
| Catatan kegiatan | Belum diketahui | `catatan_kegiatan` (nullable text) | Kecocokan nama/isi dengan web lama belum dapat diperiksa. |
| Praktik ibadah | Belum diketahui | `catatan_praktik_ibadah` (nullable text) | Kecocokan nama/isi dengan web lama belum dapat diperiksa. |
| Ekstrakurikuler | Belum diketahui | `catatan_ekskul` (nullable text) | Kecocokan nama/isi dengan web lama belum dapat diperiksa. |
| Catatan anak | Belum diketahui | `catatan_anak` (nullable text) | Kecocokan nama/isi dengan web lama belum dapat diperiksa. |
| Kelas | Belum diketahui | `school_class_id` (FK ke `school_classes`) | Kolom tambahan pada skema backend yang teramati. |
| Guru pencatat | Belum diketahui | `teacher_id` (FK ke `users`) | Kolom tambahan pada skema backend yang teramati. |
| Metadata | Belum diketahui | `id`, `created_at`, `updated_at` | Dibuat oleh skema backend. |

## Rekomendasi

Pertahankan kolom backend yang sudah ada dan petakan field web lama ke `student_id`, `tanggal`, `catatan_kegiatan`, `catatan_praktik_ibadah`, `catatan_ekskul`, dan `catatan_anak` setelah sumber legacy tersedia. Verifikasi perbedaan format/arti sebelum migrasi data; jangan menyamakan `school_class_id` atau `teacher_id` dengan kolom web lama tanpa bukti. Tidak ada migrasi yang diubah.
