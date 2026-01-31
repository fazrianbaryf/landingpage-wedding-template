# Panduan Template Undangan Pernikahan - Floral Garden

Terima kasih telah menggunakan template ini. Berikut adalah panduan untuk mengatur aset dan menjalankan undangan digital ini.

## Struktur File
- **index.html**: File utama HTML.
- **style.css**: File styling/desain.
- **script.js**: File logika JavaScript (Countdown, Audio, dll).
- **assets/**: Folder untuk gambar, audio, dan ikon.

## Pengaturan Aset (PENTING)
System telah membuatkan folder assets, namun karena keterbatasan sistem file, file gambar (binary) yang digenerate oleh AI tidak dapat disimpan langsung ke folder proyek Anda.

### 1. Gambar
Gambar-gambar dummy tema Floral Garden telah otomatis dimasukkan ke dalam folder `assets/images/`.

### 2. Audio
Siapkan file lagu format `.mp3` (misalnya lagu romantis) dan simpan di folder `assets/audio/` dengan nama `music.mp3`.

## Fitur
- **Countdown Timer**: Diatur untuk 14 Februari 2026 (Bisa diubah di `script.js` baris 4).
- **Wedding Gift**: Klik tombol salin untuk menyalin nomor rekening.
- **Ucapan**: Data ucapan disimpan di LocalStorage browser (tidak hilang saat refresh, tapi hilang jika cache dihapus).

Selamat mencoba!
