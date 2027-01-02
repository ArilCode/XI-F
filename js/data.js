// Judul halaman. Isi daftarnya diambil dari Supabase (lihat PANDUAN-SUPABASE.md).
const PAGES = {
  beranda: { title: 'Beranda', sub: 'Ringkasan aktivitas kelas' },
  pr: { title: 'PR', sub: 'Daftar tugas dan tenggat', heading: 'Daftar Tugas', items: [] },
  piket: {
    title: 'Piket',
    sub: 'Jadwal kebersihan kelas',
    heading: 'Jadwal Piket Mingguan',
    items: [],
  },
  jadwal: {
    title: 'Jadwal',
    sub: 'Jadwal pelajaran harian',
    heading: 'Jadwal Pelajaran',
    items: [],
  },
  galeri: {
    title: 'Galeri',
    sub: 'Dokumentasi kegiatan kelas',
    heading: 'Galeri Kelas',
    photos: [
      ['Kegiatan belajar', '#dcebff', '#2563eb'],
      ['Proyek kelompok', '#e3f4ec', '#17a34a'],
      ['Class meeting', '#fce8da', '#e59a35'],
      ['Foto kegiatan terbaru', '#ece8f9', '#7856b6'],
    ],
  },
  pengumuman: {
    title: 'Pengumuman',
    sub: 'Informasi penting untuk siswa',
    heading: 'Pengumuman Terbaru',
    items: [],
  },
  siswa: {
    title: 'Data Siswa',
    sub: 'Direktori anggota kelas',
    heading: 'Daftar Siswa',
    items: [],
  },
  kas: {
    title: 'Kas Kelas',
    sub: 'Pencatatan pemasukan dan pengeluaran',
    heading: 'Ringkasan Kas',
    items: [],
  },
  kalender: { title: 'Kalender', sub: 'Agenda dan kegiatan kelas' },
  struktur: {
    title: 'Struktur Kelas',
    sub: 'Susunan pengurus kelas',
    heading: 'Struktur Organisasi',
    items: [],
  },
  saran: {
    title: 'Kotak Saran',
    sub: 'Sampaikan masukan untuk kelas',
    heading: 'Kotak Saran',
    items: [
      'Punya ide untuk kelas?',
      'Tulis saran atau masukan...',
      'Kirim saran',
      'Saran dapat disampaikan dengan sopan',
    ],
  },
  profil: { title: 'Profil', sub: 'Informasi akun dan kelas', heading: 'Profil Saya', items: [] },
  pengaturan: { title: 'Pengaturan', sub: 'Tampilan, bahasa, dan informasi' },
};
