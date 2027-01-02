# KELAS XI F

| Folder    | Isi                                                             |
| --------- | --------------------------------------------------------------- |
| `css/`    | Tampilan                                                        |
| `js/`     | Semua JavaScript (`config.js` berisi alamat dan kunci Supabase) |
| `images/` | Favicon, ikon aplikasi, gambar OG                               |
| `fonts/`  | Font cadangan                                                   |
| `sql/`    | Skrip database                                                  |

`index.html`, `sw.js`, dan `manifest.webmanifest` harus tetap di folder utama.

## Database

Proyek yang sudah berjalan **tidak perlu** menjalankan SQL lagi.
Untuk proyek baru, jalankan berurutan: `setup`, `isi-awal`, `lanjut`, `ubah`, `dokumen`.
Catatan: `lanjut.sql` mengganti seluruh isi jadwal.

## Online di Vercel

Alamat: https://xi-f.vercel.app

Unggah seluruh folder ini. `.vercelignore` menahan folder `sql/` supaya nama siswa dan guru di
dalamnya tidak bisa dibuka publik. Kalau memakai GitHub, buat repositorinya **private**.
