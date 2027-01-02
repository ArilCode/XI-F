// Pengaturan, bahasa, pesan error, dan pasang aplikasi. Dimuat setelah main.js.
const baca = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const tulis = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
const pref = { gaya: 'klasik', mode: 'siang', bahasa: 'id', ...baca('pref', {}) };
const gelap = matchMedia('(prefers-color-scheme: dark)');
function terapkan() {
  const h = document.documentElement;
  h.dataset.gaya = pref.gaya;
  h.dataset.mode = pref.mode === 'ikut' ? (gelap.matches ? 'malam' : 'siang') : pref.mode;
  h.lang = pref.bahasa;
}
gelap.addEventListener('change', terapkan);
terapkan();

function ramah(e) {
  const t = `${e?.code || ''} ${e?.message || e}`;
  if (!navigator.onLine || /fetch|network/i.test(t))
    return 'Tidak ada koneksi internet. Sambungkan lalu coba lagi.';
  if (/PGRST202|PGRST205|42P01|42883/.test(t))
    return 'Database belum disiapkan lengkap. Hubungi developer (jalankan file SQL).';
  if (/42501|permission|security|JWT/i.test(t))
    return 'Kamu tidak punya izin, atau sesi sudah habis. Keluar lalu masuk lagi.';
  if (/413|too large/i.test(t)) return 'File terlalu besar. Pilih file yang lebih kecil.';
  if (/kata sandi|dokumen|gagal|maksimal/i.test(t)) return e.message || t.trim();
  return 'Terjadi masalah. Coba muat ulang halaman; jika masih gagal, hubungi developer.';
}
addEventListener('unhandledrejection', e => info('Ada masalah', ramah(e.reason)));

const EN = Object.fromEntries(
  `Beranda=Home|PR=Homework|Piket=Cleaning|Jadwal=Schedule|Lainnya=More|Galeri=Gallery|Pengumuman=Announcements|Data Siswa=Students|Kas Kelas=Class Fund|Kalender=Calendar|Struktur Kelas=Class Officers|Kotak Saran=Suggestions|Profil=Profile|Pengaturan=Settings|Ringkasan aktivitas=Activity summary|Menu lainnya=More menus|Informasi terbaru=Latest news|Daftar Tugas=Tasks|Struktur Organisasi=Organisation|Profil Saya=My profile|Keluar=Sign out|Tutup=Close|Simpan=Save|Ubah=Edit|Hapus=Delete|Kirim=Send|Balas=Reply|Komentar=Comments|Tampilan=Appearance|Bahasa=Language|Akun=Account|Aplikasi=App|Informasi=About|Ganti nama=Change name|Absen (scan)=Attendance (scan)|📷 Absen (scan)=📷 Attendance (scan)|Dashboard guru=Teacher dashboard|Tugas PR=Homework|Jadwal Piket=Cleaning days|Agenda=Events|Ringkasan aktivitas kelas=Class activity overview|Dokumentasi kegiatan kelas=Class activity photos|Saldo kas=Balance|Riwayat transaksi=Transactions|Senin=Monday|Selasa=Tuesday|Rabu=Wednesday|Kamis=Thursday|Jumat=Friday|Daftar tugas dan tenggat=Tasks and deadlines|Jadwal kebersihan kelas=Class cleaning schedule|Jadwal pelajaran harian=Daily lessons|Jadwal Pelajaran=Lessons|Informasi penting untuk siswa=Important news|Direktori anggota kelas=Class members|Pencatatan pemasukan dan pengeluaran=Income and expenses|Agenda dan kegiatan kelas=Class events|Susunan pengurus kelas=Class officers|Sampaikan masukan untuk kelas=Share your ideas|Informasi akun dan kelas=Account and class|Tampilan, bahasa, dan informasi=Appearance, language and info|Belum ada data.=No data yet.|Hari=Day|Anggota=Members|Perubahan log=Change log|Pasang aplikasi=Install app|Update aplikasi=Update app|Cek kesiapan aplikasi=App check|Gaya & tampilan=Style & appearance|Tentang=About|Data & aplikasi=Data & app`
    .split('|')
    .map(x => x.split('=')),
);
function terjemah(root) {
  if (pref.bahasa !== 'en') return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode()); ) {
    const t = EN[n.nodeValue.trim()];
    if (t) n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), t);
  }
}

let pasang = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  pasang = e;
  render();
});
addEventListener('appinstalled', () => {
  pasang = null;
  tulis('terpasang', true);
  render();
});
const sudahPasang = () =>
  matchMedia('(display-mode: standalone)').matches || (!pasang && baca('terpasang', false));
if (location.protocol.startsWith('http') && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('sw.js').catch(() => {});

const GAYA = [
  [
    'klasik',
    'Klasik 3D',
    'Tampilan bawaan XI F: terang, ikon timbul.',
    ['#f3f6fb', '#2563eb', '#8b5cf6'],
  ],
  [
    'kaca',
    'Liquid Glass',
    'Kaca bening di atas cahaya biru, jingga, dan ungu.',
    ['#0d1230', '#3b5bff', '#b45309'],
  ],
  ['kertas', 'Hand-drawn', 'Kertas bergaris dan coretan pena.', ['#fffdf3', '#2b50c8', '#fde047']],
  [
    'manga',
    'Manga',
    'Panel hitam-putih, titik screentone, bayangan keras.',
    ['#fff', '#888', '#111'],
  ],
  ['neon', 'Neon', 'Garis menyala cyan dan magenta.', ['#00f0ff', '#ff2bd6', '#b6ff3b']],
  [
    'brutal',
    'Neo-Brutalism',
    'Blok terang, garis tebal, bayangan keras.',
    ['#ffe14d', '#ff8cc6', '#b6f23c'],
  ],
  ['terminal', 'Terminal', 'Layar hitam, teks hijau menyala.', ['#031204', '#4dff74', '#0f5c22']],
];
const MODE = { siang: 'Siang', malam: 'Malam', ikut: 'Ikuti perangkat' };
Object.assign(ICONS, {
  gaya: 'M12 3a9 9 0 100 18c2 0 1-3 3-3h3q3 0 3-3c0-7-4-12-9-12zM8 10h.1M12 7h.1M16 10h.1',
  bahasa: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3q-6 9 0 18q6-9 0-18',
  pasang: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  update: 'M19 8a8 8 0 10.5 7M20 3v6h-6',
  siap: 'M5 13l4 4L19 7',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7h.1',
  log: 'M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1',
  server: 'M4 5h16v6H4zM4 13h16v6H4zM8 8h.1M8 16h.1',
  sampah: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
});
let bagian = null;
addEventListener('hashchange', () => {
  bagian = null;
});
const baris = (id, judul, sub) => {
  COLORS[id] ||= '#3b5bff';
  return `<button class="card baris" data-buka="${id}">${icon(id)}<span><strong>${judul}</strong><small>${sub}</small></span><em>›</em></button>`;
};
const grup = (judul, ...b) => `<h2>${judul}</h2><div class="list">${b.join('')}</div>`;
const tanya = (q, a) => `<details class="grup"><summary>${q}</summary><p>${a}</p></details>`;
const kotak = h => `<section class="grup">${h}</section>`;
const HALAMAN = {
  gaya: [
    'Gaya & tampilan',
    () =>
      `<label class="grup">Mode<select data-pref="mode">${Object.entries(MODE)
        .map(([v, t]) => `<option value="${v}"${pref.mode === v ? ' selected' : ''}>${t}</option>`)
        .join('')}</select></label>` +
      `<div class="list">${GAYA.map(([id, n, d, w]) => `<button class="card gayaku${pref.gaya === id ? ' dipilih' : ''}" data-pilih="${id}" aria-pressed="${pref.gaya === id}"><span>${w.map(c => `<i style="background:${c}"></i>`).join('')}<strong>${n}</strong><small>${d}</small></span></button>`).join('')}</div>`,
  ],
  bahasa: [
    'Bahasa',
    () =>
      `<label class="grup">Bahasa / Language<select data-pref="bahasa"><option value="id">Indonesia</option><option value="en"${pref.bahasa === 'en' ? ' selected' : ''}>English</option></select></label>`,
  ],
  siap: [
    'Cek kesiapan aplikasi',
    () =>
      kotak(
        [
          ['Internet tersambung', navigator.onLine],
          ['Alamat https', location.protocol === 'https:'],
          ['Siap offline', !!navigator.serviceWorker?.controller],
          ['Sudah dipasang', sudahPasang()],
        ]
          .map(([t, ok]) => `<p>${ok ? '✅' : '❌'} ${t}</p>`)
          .join(''),
      ),
  ],
  info: [
    'Informasi',
    () =>
      tanya(
        'Kegunaan dan fungsi',
        'Pusat informasi kelas XI F: PR, piket, jadwal, galeri, pengumuman, data siswa, kas, kalender, struktur, dan saran.',
      ) +
      tanya(
        'Cara menggunakan',
        'Masuk dengan username bebas dan kata sandi dari developer. Pilih menu di bawah. Menu lain ada di Lainnya.',
      ) +
      tanya(
        'Aman atau berbahaya?',
        'Web ini tidak meminta akses kontak atau lokasi. Isi dilindungi kata sandi bersama, jadi siapa pun yang tahu sandinya bisa melihatnya. Jangan bagikan sandi ke luar kelas dan jangan menulis data rahasia.',
      ) +
      tanya(
        'Kekurangan',
        'Butuh internet untuk memuat data. Username tidak diverifikasi. Filter kata kasar dan batas saran bisa diakali. Ukuran foto dan dokumen terbatas.',
      ),
  ],
  server: [
    'Server',
    () =>
      kotak(
        `<p>${esc(SUPABASE_URL)}</p><p>${data.konten.length} konten, ${data.kas.length} kas, ${data.komentar.length} pesan</p><p>Ukuran data: ${(JSON.stringify(data).length / 1048576).toFixed(2)} MB</p><p id="status">Status: belum dicek</p><button class="ghost" data-cek>Cek server</button><a class="ghost tautan" href="https://supabase.com/dashboard" target="_blank" rel="noopener">Buka Supabase</a>`,
      ),
  ],
};
views.pengaturan = () => {
  if (bagian)
    return `<div class="kepala"><button class="ghost" data-buka="" aria-label="Kembali">‹</button><h2>${HALAMAN[bagian][0]}</h2><a class="ghost tautan" href="#beranda" aria-label="Tutup">✕</a></div>${HALAMAN[bagian][1]()}`;
  return (
    grup(
      'Tampilan',
      baris(
        'gaya',
        'Gaya & tampilan',
        `${GAYA.find(g => g[0] === pref.gaya)?.[1]} · ${MODE[pref.mode]}`,
      ),
      baris('bahasa', 'Bahasa', pref.bahasa === 'en' ? 'English' : 'Indonesia'),
    ) +
    grup(
      'Akun',
      baris('profil', 'Ganti nama', esc(user.nama)),
      ...(user.dev
        ? [
            baris('sampah', 'Sampah PR', `${sampah().length || 'Kosong'} · hilang setelah 30 hari`),
            baris('server', 'Server', 'Status dan ukuran data'),
          ]
        : []),
    ) +
    grup(
      'Data & aplikasi',
      baris(
        'pasang',
        'Pasang aplikasi',
        sudahPasang() ? 'Sudah terpasang' : 'Tambahkan ke layar utama',
      ),
      baris('update', 'Update aplikasi', 'Muat file terbaru'),
    ) +
    grup('Tentang', baris('info', 'Informasi', 'Kegunaan, cara pakai, keamanan')) +
    `<p class="kredit"><b>XI F</b><br>Kredit: <b>ACE</b> · <a href="mailto:arilhidayat202@gmail.com">arilhidayat202@gmail.com</a></p>`
  );
};
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-buka], [data-pilih]');
  if (!b) return;
  const { buka, pilih } = b.dataset;
  if (pilih) {
    pref.gaya = pilih;
    tulis('pref', pref);
    terapkan();
    return render();
  }
  if (buka === 'profil') return pindah('profil');
  if (buka === 'sampah') return pindah('pr');
  if (buka === 'pasang') {
    if (sudahPasang()) return info('Pasang aplikasi', 'Aplikasi sudah terpasang.');
    if (!pasang)
      return info(
        'Pasang aplikasi',
        'Buka lewat alamat https di Chrome, lalu menu ⋮ > Tambahkan ke layar utama.',
      );
    pasang.prompt();
    await pasang.userChoice;
    pasang = null;
    return render();
  }
  if (buka === 'update') {
    if (!navigator.onLine) return info('Update aplikasi', 'Sambungkan internet dulu.');
    if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
    return location.reload();
  }
  bagian = buka || null;
  render();
  scrollTo(0, 0);
});

const profilAsli = views.profil;
views.profil = () =>
  profilAsli() +
  '<button class="ghost" data-nama>Ganti nama</button>' +
  (sudahPasang() ? '' : '<button class="primary" data-pasang>Pasang aplikasi</button>');

const renderAsli = render;
render = () => {
  if (!user) return;
  const simpanan = baca(user.dev ? 'namaDev' : 'namaTamu', null);
  if (simpanan) user.nama = simpanan;
  renderAsli();
  $('.avatar').textContent = user.nama.charAt(0).toUpperCase();
  terjemah(document.body);
};
new MutationObserver(() => terjemah(dialog)).observe($('#dialog-body'), {
  childList: true,
  subtree: true,
});

document.addEventListener('change', e => {
  const k = e.target.dataset?.pref;
  if (!k) return;
  pref[k] = e.target.value;
  tulis('pref', pref);
  if (k === 'bahasa') location.reload();
  else terapkan();
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-nama], [data-pasang], [data-cek]');
  if (!b) return;
  if ('nama' in b.dataset)
    return form(
      'Ganti nama',
      field('Nama baru', 'nama', user.nama, 'maxlength="40" required placeholder="Contoh: Aril"'),
      async f => {
        const n = f.nama.value.trim();
        if (!n) throw new Error('Gagal: nama tidak boleh kosong.');
        user.nama = n;
        tulis(user.dev ? 'namaDev' : 'namaTamu', n);
        if (!user.dev) simpanSesi(user);
        dialog.close();
        render();
      },
    );
  if ('pasang' in b.dataset) {
    if (!pasang)
      return info(
        'Pasang aplikasi',
        'Buka web ini lewat alamat https di Chrome, lalu pilih menu ⋮ > Tambahkan ke layar utama. Di iPhone: tombol Bagikan > Tambah ke Layar Utama.',
      );
    pasang.prompt();
    await pasang.userChoice;
    pasang = null;
    return render();
  }
  const mulai = performance.now();
  const { error } = await db.from('konten').select('id').limit(1);
  $('#status').textContent = error
    ? 'Status: ' + ramah(error)
    : `Status: normal (${Math.round(performance.now() - mulai)} ms)`;
});
// Nama pengunjung baru menimpa nama yang tersimpan.
$('#login-form').addEventListener('submit', e => {
  if (!e.target.elements.nama.value.includes('@')) tulis('namaTamu', null);
});
