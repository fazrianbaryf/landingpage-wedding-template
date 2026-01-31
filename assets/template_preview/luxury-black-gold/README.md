# Luxury Black & Gold Wedding Template

Template undangan pernikahan digital dengan desain elegan, eksklusif, dan responsif.

## Fitur
- **One Page Scroll**: Navigasi halus dalam satu halaman.
- **Hero Animation**: Animasi masuk yang elegan.
- **Countdown Timer**: Hitung mundur waktu nyata ke hari H.
- **Music Player**: Mendukung autoplay setelah interaksi pengguna.
- **Galeri Foto**: Grid responsif (Mobile 1 kolom, Desktop 4 kolom).
- **Wedding Gift**: Fitur salin nomor rekening.
- **Buku Tamu / Ucapan**: Penyimpanan lokal (tanpa database).

## Struktur Folder
```
/assets
  /images
    - Menggunakan placeholder online jika file lokal tidak ditemukan.
    - Simpan foto Anda di sini dengan nama: gallery-1.jpg s/d gallery-8.jpg
  /icons
    - copy.svg
  /audio
    - Simpan file musik Anda di sini dengan nama: wedding.mp3
```

## Cara Mengganti Foto & Musik
1. Siapkan 8 foto terbaik Anda.
2. Rename foto menjadi `gallery-1.jpg`, `gallery-2.jpg`, dst.
3. Masukkan ke folder `assets/images`.
4. Siapkan file lagu format MP3, beri nama `wedding.mp3`, dan masukkan ke folder `assets/audio`.
5. Untuk foto mempelai, gunakan nama `groom.jpg` dan `bride.jpg` di folder images.
6. Untuk background hero, gunakan nama `hero-black-gold.jpg`.

## Cara Mengedit Data
Buka file `index.html` dan `script.js` untuk mengedit:
- Nama Mempelai
- Tanggal Pernikahan (Edit konstanta `WEDDING_DATE` di `script.js`)
- Nomor Rekening

## Lisensi
Free to use for personal or commercial projects.
