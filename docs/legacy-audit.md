# Audit legacy-web

## Cakupan dan batasan

Direktori `legacy-web/` dan landing page `index.php` tidak ditemukan di `C:\projects\labsmart-mobile` maupun di direktori proyek sibling yang ditemukan (`C:\projects\logbook-api`). Karena sumber legacy tidak tersedia, daftar halaman, implementasi form, query database, alur submit, validasi, dan keamanan legacy tidak dapat dipastikan. Tidak ada halaman yang diasumsikan atau direka.

## Daftar halaman

| File halaman | Fungsi | Role |
|---|---|---|
| Tidak dapat ditentukan — sumber `legacy-web/` tidak tersedia | Belum dapat diaudit | Belum dapat ditentukan |

## Detail yang diminta

| Area | Field form | Tabel dan kolom database | Alur setelah submit | Validasi |
|---|---|---|---|---|
| LOGBOOK | Belum dapat ditentukan tanpa halaman legacy | Belum dapat ditentukan tanpa kode/query legacy | Belum dapat ditentukan | Belum dapat ditentukan |
| SISWA | Belum dapat ditentukan tanpa halaman legacy | Belum dapat ditentukan tanpa kode/query legacy | Belum dapat ditentukan | Belum dapat ditentukan |
| KELAS | Belum dapat ditentukan tanpa halaman legacy | Belum dapat ditentukan tanpa kode/query legacy | Belum dapat ditentukan | Belum dapat ditentukan |
| LOGIN | Belum dapat ditentukan tanpa halaman legacy | Belum dapat ditentukan tanpa kode/query legacy | Belum dapat ditentukan | Belum dapat ditentukan |

## Catatan keamanan

Kode legacy tidak tersedia untuk diperiksa; SQL injection, penyimpanan password polos, dan celah lain tidak dapat dinilai. Ini bukan konfirmasi bahwa kode legacy aman.

## Referensi backend baru (bukan temuan legacy)

API login yang ditemukan menerima `username` dan `password`, memvalidasi keduanya sebagai wajib/string/maksimal 255 karakter, memeriksa password memakai `Hash::check`, dan mengembalikan 422 untuk kredensial tidak valid. Temuan ini hanya berlaku untuk backend Laravel yang tersedia, bukan web legacy.
