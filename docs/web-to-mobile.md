# Pemetaan web ke mobile

Sumber halaman web lama tidak tersedia, sehingga nama file halaman legacy tidak dapat diverifikasi. Baris berikut memetakan tiga alur DEMO yang diminta ke layar mobile saat ini; bukan klaim bahwa halaman legacy tersebut ditemukan.

| Halaman web lama | Fungsi | Role | Layar mobile (path expo-router) | Endpoint API | Ada di backend? | Prioritas | Status |
|---|---|---|---|---|---|---|---|
| Tidak diketahui (sumber legacy tidak tersedia) | Melihat siswa di kelasnya lalu mengisi logbook | guru | `/guru` | Belum ada endpoint daftar siswa/logbook; hanya `GET /api/teacher/ping` | Sebagian: route ping ber-role ada, data siswa dan CRUD logbook belum ada | DEMO | Belum siap: layar saat ini hanya dashboard/keluar; API data belum tersedia |
| Tidak diketahui (sumber legacy tidak tersedia) | Melihat logbook anak | orang_tua | `/orang-tua` | `GET /api/me` memberi data anak; endpoint logbook anak belum ada; `GET /api/parent/ping` | Sebagian: data anak pada `/api/me` dan route ping ada, daftar logbook belum ada | DEMO | Belum siap: layar saat ini hanya dashboard/keluar; API logbook belum tersedia |
| Tidak diketahui (sumber legacy tidak tersedia) | Melihat ringkasan | admin/kepala sekolah | `/admin` | Belum ada endpoint ringkasan; hanya `GET /api/admin/ping` | Sebagian: route ping ber-role ada, endpoint ringkasan belum ada | DEMO | Belum siap: layar saat ini hanya dashboard/keluar; API ringkasan belum tersedia |

## Catatan implementasi yang teramati

- Route login tersedia di `POST /api/login`; sesi dapat diperiksa lewat `GET /api/me` dan ditutup lewat `POST /api/logout`.
- Rute mobile yang tersedia: `/` (login), `/guru`, `/orang-tua`, dan `/admin`.
- Endpoint selain autentikasi dan route `ping` untuk role belum ditemukan pada `routes/api.php`.
