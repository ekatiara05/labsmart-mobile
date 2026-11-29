# LABSMART Mobile

Aplikasi Expo untuk login LABSMART. Token pada Android/iOS disimpan menggunakan `expo-secure-store`.
Untuk web, token hanya disimpan di memori selama halaman terbuka karena SecureStore tidak tersedia di browser.

## Mengatur alamat API

Ubah `API_URL` di `src/config.ts`:

- Android Emulator: `http://10.0.2.2:8000/api`
- HP fisik dengan Expo Go: `http://<IP-LAN-komputer>:8000/api`, misalnya `http://192.168.1.5:8000/api`.
  Pastikan HP dan komputer satu jaringan, Laravel menerima koneksi dari jaringan LAN, dan firewall mengizinkan port 8000.
- Browser web: `http://localhost:8000/api` jika browser dan Laravel berjalan di komputer yang sama.
  Jika berbeda perangkat, gunakan alamat yang dapat dijangkau browser, termasuk konfigurasi CORS backend.

## Menjalankan aplikasi

```bash
npm install
npx expo start
```

Tekan `a` untuk Android Emulator, pindai QR dengan Expo Go pada HP, atau tekan `w` untuk membuka versi web.

Login menggunakan `POST /api/login`, pemulihan sesi menggunakan `GET /api/me`, dan keluar menggunakan `POST /api/logout`.
