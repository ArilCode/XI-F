const $ = s => document.querySelector(s);
const main = $('#main'),
  nav = $('#nav'),
  dialog = $('#dialog');
const MORE = Object.keys(PAGES).slice(4);

// Ikon garis 24x24; efek timbulnya dari CSS (.ic).
const ICONS = {
  pengaturan: 'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M8 16v4',
  beranda: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  pr: 'M5 4h11l3 3v13H5zM9 10h6M9 14h6',
  piket: 'M15 3l-4 9M7 12h9l2 9H5zM10 17v4M14 17v4',
  jadwal: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',
  galeri: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.1',
  pengumuman: 'M4 10v4h3l9 5V5l-9 5zM19 9q2 3 0 6M7 14l2 6',
  siswa: 'M9 5a3 3 0 100 6 3 3 0 000-6zM3 20q0-6 6-6t6 6M16 6a3 3 0 010 5M17 14q4 1 4 6',
  kas: 'M4 7h15v13H4zM4 7l11-3v3M15 13.500h4',
  kalender: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h.1M12 14h.1M16 14h.1',
  struktur: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  saran: 'M4 5h16v11H11l-5 4v-4H4zM8 10h8',
  profil: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21q0-7 8-7t8 7',
  lainnya: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
};
const COLORS = {
  pengaturan: '#475569',
  beranda: '#3b6cf6',
  pr: '#8b5cf6',
  piket: '#10b981',
  jadwal: '#f59e0b',
  galeri: '#ec4899',
  pengumuman: '#ef4444',
  siswa: '#06b6d4',
  kas: '#16a34a',
  kalender: '#6366f1',
  struktur: '#f97316',
  saran: '#d946ef',
  profil: '#0ea5e9',
  lainnya: '#64748b',
};
const icon = id =>
  `<i class="ic" style="--c:${COLORS[id]}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${ICONS[id]}"/></svg></i>`;
const link = (id, cls) =>
  `<a class="${cls}" href="#${id}" data-id="${id}" style="--c:${COLORS[id]}">${icon(id)}<span>${PAGES[id].title}</span></a>`;

nav.innerHTML =
  Object.keys(PAGES)
    .slice(0, 4)
    .map(id => link(id, 'tab'))
    .join('') +
  `<button class="tab" id="more" style="--c:${COLORS.lainnya}">${icon('lainnya')}<span>Lainnya</span></button>` +
  MORE.map(id => link(id, 'side')).join('');

function openDialog(html) {
  $('#dialog-body').innerHTML = html;
  if (!dialog.open) dialog.showModal();
  // Jangan langsung membuka keyboard.
  const judul = $('#dialog-body h3');
  if (judul) {
    judul.tabIndex = -1;
    judul.focus();
  }
}
const info = (title, text) => openDialog(`<h3>${title}</h3><p>${text}</p>`);
$('#more').onclick = () =>
  openDialog(
    `<h3>Lainnya</h3><div class="menu">${MORE.map(id => link(id, 'tile')).join('')}</div>`,
  );
dialog.addEventListener('click', e => {
  if (e.target === dialog || e.target.closest('a')) dialog.close();
});

let db,
  data = { konten: [], kas: [], saran: [] },
  user = null; // user: { nama, dev, sandi }
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rupiah = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const tgl = d =>
  new Date(d.slice(0, 10) + 'T00:00').toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  });
const hari = () => new Date().toLocaleDateString('sv'); // YYYY-MM-DD waktu lokal
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const SERAGAM = [
  'putih abu-abu–Lengkap Atribut',
  'Batik khusus',
  'Batik',
  'Pramuka / olahraga (jika Kamis bersih)',
  'Melayu (muslim)',
];
const MAPEL = [
  'Sejarah',
  'Ekonomi',
  'Seni Budaya',
  'MTK TL',
  'PJOK',
  'PAI',
  'MTK Wajib',
  'Prakarya',
  'B. Indonesia',
  'PPKn',
  'B. Inggris',
  'Biologi',
  'Sosiologi',
  'BMR',
];
const CONTOH = {
  judul: 'Contoh: Latihan halaman 42',
  nama: 'Contoh: Aril',
  ket: 'Contoh: kerjakan di buku tulis',
  absen: 'Contoh: 1',
  guru: 'Contoh: Bu Rina',
};
const CONTOH_DAFTAR = {
  piket: 'Aril\nAdila\nBagas',
  jadwal: 'Sejarah - Bu Rina - 07.00-08.30\nEkonomi - Pak Budi - 08.30-10.00',
};
const SLOT = [
  ['1', 'Puncak'],
  ['2', 'Kiri atas'],
  ['3', 'Kanan atas'],
  ['4', 'Kiri tengah'],
  ['5', 'Kanan tengah'],
  ['6', 'Kiri bawah'],
  ['7', 'Kanan bawah'],
];
// [kunci, label, jenis, wajib]. "judul" dan "tanggal" masuk kolom tabel, sisanya disimpan sebagai JSON di "detail".
const ket = ['ket', 'Keterangan', 'area'],
  fotoOpsional = ['foto', 'Foto (opsional)', 'file'];
const FORMS = {
  pr: [
    ['mapel', 'Mata pelajaran', MAPEL, 1],
    ['judul', 'Judul PR', 'text', 1],
    ['tanggal', 'Tenggat pengumpulan', 'date'],
    ['fotos', 'Foto (bisa pilih beberapa)', 'banyak'],
    ['docs', 'File / dokumen (bisa pilih beberapa)', 'banyak'],
    ket,
  ],
  piket: [
    ['hari', 'Hari', HARI, 1],
    ['daftar', 'Anggota (satu nama per baris)', 'area', 1],
  ],
  jadwal: [
    ['hari', 'Hari', HARI, 1],
    ['daftar', 'Satu baris per mapel: Mapel - Guru - Jam', 'area', 1],
  ],
  pengumuman: [
    ['judul', 'Judul pengumuman', 'text', 1],
    ['tanggal', 'Tanggal', 'date', 1],
    ['ket', 'Isi pengumuman', 'area', 1],
    fotoOpsional,
  ],
  siswa: [
    ['absen', 'Nomor absen', 'number', 1],
    ['judul', 'Nama lengkap', 'text', 1],
    ['jk', 'Jenis kelamin', ['Laki-laki', 'Perempuan']],
    ket,
  ],
  struktur: [
    ['judul', 'Jabatan', 'text', 1],
    ['nama', 'Nama', 'text', 1],
    ['slot', 'Posisi di diagram', SLOT, 1],
    fotoOpsional,
  ],
  kalender: [['judul', 'Nama agenda', 'text', 1], ['tanggal', 'Tanggal', 'date', 1], ket],
  galeri: [
    ['judul', 'Judul foto', 'text', 1],
    ['foto', 'Foto', 'file', 1],
    ['tanggal', 'Tanggal kegiatan', 'date'],
    ket,
  ],
};
// Data lama berupa teks biasa atau foto tetap bisa dibaca.
function isi(r) {
  const t = r.detail || '';
  let d;
  try {
    d = t.startsWith('{') ? JSON.parse(t) : null;
  } catch {}
  d ||= t.startsWith('data:image/') ? { foto: t } : { ket: t };
  if (r.halaman === 'struktur') d.nama ??= d.ket;
  if (r.halaman === 'pr') {
    // Data lama hanya punya satu foto / satu dokumen.
    d.fotos ||= d.foto ? [d.foto] : [];
    d.docs ||= d.dok ? [{ url: d.dok, nama: d.namaDok }] : [];
  }
  return d;
}
const URUT = {
  pr: r => r.tanggal || '9999',
  piket: r => HARI.indexOf(isi(r).hari),
  jadwal: r => HARI.indexOf(isi(r).hari),
  siswa: r => +isi(r).absen || 999,
  kalender: r => r.tanggal || '',
};
const geser = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('sv');
};
const lewat = r => (r.tanggal && r.tanggal < geser(0)) || !!isi(r).hapus;
const sampah = () => data.konten.filter(r => r.halaman === 'pr' && lewat(r));
const of = h => {
  const rows = data.konten.filter(
    r =>
      r.halaman === h &&
      !isi(r).harian &&
      !(h === 'pr' && lewat(r)) &&
      (!['piket', 'jadwal'].includes(h) || isi(r).daftar),
  );
  if (h === 'pengumuman')
    return rows.sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || b.id - a.id);
  return URUT[h]
    ? rows.sort((a, b) =>
        String(URUT[h](a)).localeCompare(String(URUT[h](b)), 'id', { numeric: true }),
      )
    : rows;
};
const upcoming = () =>
  of('kalender')
    .filter(r => r.tanggal >= hari())
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
const gambar = src =>
  src?.startsWith('data:image/') ? `<img class="utuh" src="${esc(src)}" alt="">` : '';
// judul & sub harus sudah di-escape
const card = (page, judul, sub, i, attr = '') =>
  `<button class="card pop" style="--n:${Math.min(i, 8)}" ${attr}>${icon(page)}<span><strong>${judul}</strong><small>${sub}</small></span><em aria-hidden="true">›</em></button>`;
const open = (t, id) => `data-act="open" data-t="${t}" data-id="${id}"`;
const add = (t, label) =>
  user.dev ? `<button class="primary add" data-act="add" data-t="${t}">+ ${label}</button>` : '';
const list = html => `<div class="list">${html || '<p class="empty">Belum ada data.</p>'}</div>`;
const gabung = (...x) => x.filter(Boolean).join('  •  ');
function kartu(r, i) {
  const d = isi(r),
    h = r.halaman;
  const judul = r.judul;
  const sub = {
    piket: d.daftar?.split('\n').join(', '),
    jadwal: d.daftar?.split('\n').join(' • '),
    pr: gabung(d.mapel, r.tanggal && 'Tenggat ' + tgl(r.tanggal), d.ket),
    siswa: gabung(d.absen && 'Absen ' + d.absen, d.jk),
    pengumuman: gabung(r.tanggal && tgl(r.tanggal), d.ket),
    kalender: gabung(r.tanggal && tgl(r.tanggal), d.ket),
  }[h];
  return card(
    h,
    esc(judul),
    esc(sub || 'Ketuk untuk melihat') +
      gambar(d.fotos?.[0] ?? d.foto) +
      (d.fotos?.length > 1 || d.docs?.length
        ? `<small>${gabung(d.fotos?.length > 1 && d.fotos.length + ' foto', d.docs?.length && d.docs.length + ' file')}</small>`
        : ''),
    i,
    open('konten', r.id),
  );
}
const rowsList = (page, rows) => list(rows.map(kartu).join(''));
const perHari = h =>
  HARI.map((hari, i) => {
    const r = of(h).find(x => isi(x).hari === hari);
    const baris = r ? isi(r).daftar.split('\n').filter(Boolean) : [];
    return `<${r && user.dev ? `button ${open('konten', r.id)}` : 'section'} class="hari pop" style="--n:${i}"><h3>${hari}</h3>${baris.length ? `<ol>${baris.map(b => `<li${b === 'Istirahat' ? ' class="rehat"' : ''}>${esc(b)}</li>`).join('')}</ol>` : '<p class="empty">Belum diisi.</p>'}</${r && user.dev ? 'button' : 'section'}>`;
  }).join('');
const POS = [
  [50, 10],
  [20, 35],
  [80, 35],
  [20, 62],
  [80, 62],
  [20, 89],
  [80, 89],
];
function diagram(rows) {
  const slot = Array(7).fill(null),
    sisa = [];
  rows.forEach(r => {
    const i = isi(r).slot - 1;
    if (i >= 0 && !slot[i]) slot[i] = r;
    else sisa.push(r);
  });
  slot.forEach((x, i) => {
    if (!x) slot[i] = sisa.shift() || null;
  });
  const kotak = (r, i) => {
    const [x, y] = POS[i],
      gaya = `style="left:${x}%;top:${y}%"`;
    if (!r) return `<div class="node kosong" ${gaya}>Kosong</div>`;
    const d = isi(r);
    return `<button class="node" ${gaya} ${open('konten', r.id)}>${gambar(d.foto)}<small>${esc(r.judul)}</small><strong>${esc(d.nama)}</strong></button>`;
  };
  return `<div class="org pop"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 10L20 35V89H80V35L50 10V89M20 62H80"/></svg>${slot.map(kotak).join('')}</div>${sisa.length ? rowsList('struktur', sisa) : ''}`;
}

// Info harian: selalu untuk hari sekolah berikutnya (Sabtu dan Minggu dilewati).
function besok() {
  const d = new Date();
  do d.setDate(d.getDate() + 1);
  while (d.getDay() % 6 === 0);
  return d;
}
const harian = tanggal => data.konten.find(r => isi(r).harian && r.tanggal === tanggal);
function infoHarian() {
  const d = besok(),
    tanggal = d.toLocaleDateString('sv'),
    i = d.getDay() - 1,
    hari = HARI[i];
  const khusus = harian(tanggal),
    x = khusus ? isi(khusus) : {};
  const jam = new Date().getHours(),
    waktu = jam < 11 ? 'pagi' : jam < 15 ? 'siang' : jam < 18 ? 'sore' : 'malam';
  const daftar = h => of(h).find(r => isi(r).hari === hari);
  const ul = a => `<ul>${(a.length ? a : ['-']).map(v => `<li>${esc(v)}</li>`).join('')}</ul>`;
  const baris = h => (daftar(h) ? isi(daftar(h)).daftar.split('\n').filter(Boolean) : []);
  return `<article class="harian pop"><p><b>xɪ ꜰ ꜱᴍᴀɴᴅᴀ ʙᴅꜱ</b></p><p>assalamualaikum<br>selamat ${waktu} semuanya....</p>
    <p><b>📅 Hari ini:</b> ${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</p>
    <h3>🗓️ BESOK :</h3>${ul([d.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })])}
    <h3>👔 SERAGAM :</h3>${ul([x.seragam || SERAGAM[i]])}
    <h3>📖 MAPEL :</h3>${ul([
      ...new Set(
        baris('jadwal')
          .map(b => b.split(' - ')[0])
          .filter(b => b !== 'Istirahat'),
      ),
    ])}
    <h3>📝 PR :</h3><ul>${
      of('pr')
        .map(
          r =>
            `<li><a class="kepr" href="#pr-${r.id}">👉 ${esc(isi(r).mapel || 'PR')}: ${esc(r.judul)}</a></li>`,
        )
        .join('') || '<li>-</li>'
    }</ul>
    <h3>🧹 PIKET :</h3>${ul(baris('piket'))}
    <p>Note: ${esc(x.note || '-')}<br>sekian terima gaji💸💸<br>wassalamualaikum</p><p class="ttd"><i>xɪ ꜰ</i></p>
    ${user.dev ? '<button class="ghost" data-act="harian">Ubah seragam / note</button>' : ''}</article>`;
}
function harianForm() {
  const tanggal = besok().toLocaleDateString('sv'),
    row = harian(tanggal),
    x = row ? isi(row) : {};
  form(
    'Seragam dan note',
    field(
      'Seragam (kosong = sesuai jadwal)',
      'seragam',
      x.seragam,
      'placeholder="Contoh: Baju olahraga"',
    ) + area('Note (opsional)', 'note', x.note, 'placeholder="Contoh: bawa buku paket"'),
    f => {
      const v = {
        halaman: 'pengumuman',
        judul: 'Info harian',
        tanggal,
        detail: JSON.stringify({
          harian: 1,
          seragam: f.seragam.value.trim(),
          note: f.note.value.trim(),
        }),
      };
      void write(
        'konten',
        row ? db.from('konten').update(v).eq('id', row.id) : db.from('konten').insert(v),
        null,
        { ...row, ...v, id: row?.id ?? ++nomorSementara },
      );
    },
  );
}

const views = {
  pr: () =>
    `<h2>Daftar Tugas</h2>${add('pr', 'Tambah PR')}${rowsList('pr', of('pr'))}` +
    (user.dev && sampah().length
      ? `<h2>🗑️ Sampah (dihapus permanen setelah 30 hari)</h2><div class="list">${sampah()
          .map(
            r =>
              `<div class="utas"><b>${esc(r.judul)}</b><small>Tenggat ${tgl(r.tanggal)}</small><button class="ghost" data-pulih="${r.id}">Pulihkan (tenggat +7 hari)</button></div>`,
          )
          .join('')}</div>`
      : ''),
  beranda: () => {
    const p = of('pengumuman')[0];
    const terbaru = p
      ? `<h2>Informasi terbaru</h2><a class="note" href="#pengumuman"><strong>${esc(p.judul)}</strong><p>${esc(isi(p).ket)}</p></a>`
      : '';
    const menu = `<h2>Menu lainnya</h2><div class="menu">${MORE.map(id => link(id, 'tile')).join('')}</div>`;
    return `${infoHarian()}
    <a class="primary tautan" href="https://absensi-ac.vercel.app/" target="_blank" rel="noopener">📷 Absen (scan)</a>
    ${user.dev ? '<a class="ghost tautan" href="https://dashboard-guru-ac.vercel.app/" target="_blank" rel="noopener">Dashboard guru</a>' : ''}
    <h2>Ringkasan aktivitas</h2>
    <div class="stats">${[
      [of('pr').length, 'Tugas PR', 'pr'],
      [of('piket').length, 'Jadwal Piket', 'piket'],
      [of('pengumuman').length, 'Pengumuman', 'pengumuman'],
      [upcoming().length, 'Agenda', 'kalender'],
    ]
      .map(
        ([n, t, id], i) =>
          `<a class="pop" href="#${id}" style="--n:${i + 1};--c:${COLORS[id]}">${icon(id)}<b>${n}</b><span>${t}</span></a>`,
      )
      .join('')}</div>
    ${terbaru}${menu}`;
  },
  galeri: () =>
    add('galeri', 'Tambah foto') +
    `<div class="gallery">${
      of('galeri')
        .map(
          (r, i) =>
            `<button class="pop" style="--n:${i}" ${open('konten', r.id)}>${gambar(isi(r).foto)}<span>${esc(r.judul)}</span></button>`,
        )
        .join('') || '<p class="empty">Belum ada foto.</p>'
    }</div>`,
  jadwal: () => add('jadwal', 'Tambah jadwal') + perHari('jadwal'),
  piket: () => add('piket', 'Tambah piket') + perHari('piket'),
  struktur: () =>
    `<h2>Struktur Organisasi</h2>${add('struktur', 'Tambah pengurus')}${diagram(of('struktur'))}`,
  kalender: () => {
    const now = new Date(),
      y = now.getFullYear(),
      m = now.getMonth();
    const blank = (new Date(y, m, 1).getDay() + 6) % 7;
    return `<section class="calendar pop"><h2>${now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h2><div>${[...'SSRKJSM'].map(d => `<b>${d}</b>`).join('')}${'<span></span>'.repeat(blank)}${Array.from(
      { length: new Date(y, m + 1, 0).getDate() },
      (_, i) => `<span${i + 1 === now.getDate() ? ' class="today"' : ''}>${i + 1}</span>`,
    ).join('')}</div></section>
      <h2>${user.dev ? 'Semua agenda' : 'Agenda terdekat'}</h2>${add('kalender', 'Tambah agenda')}
      ${rowsList('kalender', user.dev ? of('kalender') : upcoming())}`;
  },
  kas: () => {
    const sum = f => data.kas.filter(f).reduce((t, r) => t + Number(r.nominal), 0);
    const bulan = r => r.tanggal.startsWith(hari().slice(0, 7));
    return (
      list(
        [
          ['Saldo kas', 'Total seluruh transaksi'],
          [rupiah(sum(() => true)), 'Saldo saat ini'],
          ['Pemasukan bulan ini', rupiah(sum(r => bulan(r) && r.nominal > 0))],
          ['Pengeluaran bulan ini', rupiah(-sum(r => bulan(r) && r.nominal < 0))],
        ]
          .map(([a, b], i) => card('kas', a, b, i))
          .join(''),
      ) +
      `<h2>Riwayat transaksi</h2>${add('kas', 'Tambah transaksi')}` +
      list(
        data.kas
          .map((r, i) =>
            card(
              'kas',
              esc(r.keterangan),
              `${tgl(r.tanggal)}  •  ${rupiah(r.nominal)}`,
              i,
              open('kas', r.id),
            ),
          )
          .join(''),
      )
    );
  },
  saran: () =>
    `<h2>Kotak Saran</h2>${formPesan(null, 'Tulis saran (maks. 3 per perangkat)')}${utas(null)}`,
  profil: () =>
    `<h2>Profil Saya</h2>` +
    list(
      card(
        'profil',
        esc(user.nama),
        user.dev ? 'Developer: bisa mengelola semua isi' : 'Pengunjung: hanya melihat',
        0,
      ) +
        (user.dev
          ? card(
              'profil',
              'Atur kata sandi siswa',
              'Kata sandi untuk masuk dengan username',
              1,
              'data-act="sandi"',
            )
          : '') +
        card('profil', 'Keluar', 'Akhiri sesi', 2, 'data-act="keluar"'),
    ),
};

function render() {
  if (!user) return;
  const id = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'beranda';
  const p = PAGES[id];
  document.title = `${p.title} | KELAS XI F`;
  main.dataset.page = id;
  main.style.setProperty('--c', COLORS[id]);
  main.innerHTML =
    `<div class="title pop">${icon(id)}<div><h1>${p.title}</h1><p>${p.sub}</p></div></div>` +
    (views[id]
      ? views[id]()
      : `<h2>${p.heading}</h2>${id === 'siswa' ? '<input type="search" id="cari" placeholder="Cari nama siswa..." aria-label="Cari nama siswa">' : ''}${add(id, 'Tambah')}${rowsList(id, of(id))}`);
  $('#cari')?.addEventListener('input', e =>
    main
      .querySelectorAll('.card')
      .forEach(
        c =>
          (c.hidden = !c
            .querySelector('strong')
            .textContent.toLowerCase()
            .includes(e.target.value.toLowerCase())),
      ),
  );
  nav.querySelectorAll('.tab, .side').forEach(el => {
    const on = el.dataset.id === id || (el.id === 'more' && MORE.includes(id));
    el.classList.toggle('active', on);
    on ? el.setAttribute('aria-current', 'page') : el.removeAttribute('aria-current');
  });
}

async function muatObrolan() {
  const { data: d, error } = await db.rpc('isi_obrolan', { p_sandi: user.sandi || null });
  data.komentar = error ? [] : d || [];
}
async function load() {
  await muatObrolan();
  const obrolan = data.komentar;
  if (!user.dev) {
    const { data: isi, error } = await db.rpc('lihat_isi', { p_sandi: user.sandi });
    if (error) throw new Error(`Gagal memuat: ${error.message}`);
    if (!isi) throw new Error('Kata sandi salah.');
    data = { ...isi, komentar: obrolan };
  } else {
    await db.from('konten').delete().eq('halaman', 'pr').lt('tanggal', geser(-30));
    const res = await Promise.all([
      db.from('konten').select('*').order('urutan').order('id'),
      db.from('kas').select('*').order('tanggal', { ascending: false }),
    ]);
    const bad = res.find(r => r.error);
    if (bad) throw new Error(`Gagal memuat: ${bad.error.message}`);
    data = { konten: res[0].data, kas: res[1].data, komentar: obrolan };
  }
}

// Kecilkan foto sebelum disimpan supaya ringan.
async function kecilkan(file, maks = 900) {
  const img = await createImageBitmap(file),
    k = Math.min(1, maks / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), {
    width: img.width * k,
    height: img.height * k,
  });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}

const field = (label, name, value = '', attr = '') =>
  `<label>${label}<input name="${name}" value="${esc(value)}" ${attr}></label>`;
const area = (label, name, value = '', attr = '') =>
  `<label>${label}<textarea name="${name}" rows="3" ${attr}>${esc(value)}</textarea></label>`;
function form(title, fields, save) {
  openDialog(
    `<h3>${title}</h3><form id="f">${fields}<p id="err" role="alert"></p><button class="primary">Simpan</button></form>`,
  );
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const button = e.target.querySelector('button');
    button.disabled = true;
    try {
      await save(e.target.elements);
    } catch (error) {
      $('#err').textContent = ramah(error);
      button.disabled = false;
    }
  };
}
let menunggu = 0,
  nomorSementara = 1e13;
const urutkan = t =>
  data[t].sort((a, b) => (t === 'kas' ? b.tanggal.localeCompare(a.tanggal) : a.id - b.id));
async function write(t, query, hapus, lokal) {
  const id = hapus ?? lokal.id,
    lama = data[t].find(r => r.id === id);
  const pasang = baris => {
    data[t] = data[t].filter(r => r.id !== id && r.id !== baris?.id);
    if (baris) data[t].push(baris);
    urutkan(t);
  };
  pasang(hapus == null ? lokal : null);
  dialog.close();
  render();
  toast('Menyimpan…');
  menunggu++;
  let hasil;
  try {
    hasil = await query.select();
  } catch (error) {
    hasil = { error };
  }
  menunggu--;
  if (hasil.error || !hasil.data.length) {
    pasang(lama);
    render();
    return info('Gagal menyimpan', 'Perubahan dibatalkan. Cek koneksi internet, lalu coba lagi.');
  }
  if (hapus == null) {
    pasang(hasil.data[0]);
    if (!dialog.open) render();
  }
  toast('Tersimpan');
  cacheSimpan();
}

async function unggah(file) {
  const jalur = `${crypto.randomUUID()}.${file.name
    .split('.')
    .pop()
    .replace(/[^a-z0-9]/gi, '')}`;
  const { error } = await db.storage.from('dokumen').upload(jalur, file);
  if (error)
    throw new Error(
      /exceeded|large|413/i.test(error.message)
        ? `Gagal: ${file.name} melebihi batas ukuran Supabase.`
        : `Gagal mengunggah ${file.name}. Pastikan dokumen.sql sudah dijalankan.`,
    );
  return {
    nama: file.name,
    url: db.storage.from('dokumen').getPublicUrl(jalur, { download: file.name }).data.publicUrl,
  };
}
function edit(t, page, row) {
  const simpan = values =>
    void write(
      t,
      row ? db.from(t).update(values).eq('id', row.id) : db.from(t).insert(values),
      null,
      { ...row, ...values, id: row?.id ?? ++nomorSementara },
    );
  const judul = `${row ? 'Ubah' : 'Tambah'} ${PAGES[page].title}`;
  if (t === 'kas')
    return form(
      judul,
      field('Tanggal', 'tanggal', row?.tanggal || hari(), 'type="date" required') +
        field('Keterangan', 'keterangan', row?.keterangan, 'required') +
        `<label>Jenis<select name="jenis"><option value="1">Pemasukan</option><option value="-1"${row?.nominal < 0 ? ' selected' : ''}>Pengeluaran</option></select></label>` +
        field(
          'Jumlah (Rp)',
          'jumlah',
          row ? Math.abs(row.nominal) : '',
          'type="number" min="1" step="1" required',
        ),
      f =>
        simpan({
          tanggal: f.tanggal.value,
          keterangan: f.keterangan.value.trim(),
          nominal: f.jenis.value * f.jumlah.value,
        }),
    );
  const d = row ? isi(row) : {};
  const nilai = k => (k === 'judul' ? row?.judul : k === 'tanggal' ? row?.tanggal : d[k]);
  form(
    judul,
    FORMS[page]
      .map(([k, label, jenis, wajib]) => {
        const v = nilai(k),
          req = wajib ? 'required' : '';
        if (Array.isArray(jenis))
          return `<label>${label}<select name="${k}" ${req}><option value="">Pilih</option>${jenis
            .map(o => {
              const [val, teks] = Array.isArray(o) ? o : [o, o];
              return `<option value="${val}"${v === val ? ' selected' : ''}>${teks}</option>`;
            })
            .join('')}</select></label>`;
        if (jenis === 'banyak') {
          const lama = (v || [])
            .map(
              (x, i) =>
                `<label class="lama"><input type="checkbox" name="hapus-${k}" value="${i}"> Hapus ${k === 'fotos' ? `foto ${i + 1} ${gambar(x)}` : esc(x.nama)}</label>`,
            )
            .join('');
          return (
            lama +
            field(label, k, '', `type="file" multiple ${k === 'fotos' ? 'accept="image/*"' : ''}`)
          );
        }
        if (jenis === 'area')
          return area(
            label,
            k,
            v,
            `${req} placeholder="${(k === 'daftar' && CONTOH_DAFTAR[page]) || CONTOH[k] || ''}"`,
          );
        if (jenis === 'file')
          return field(
            v ? 'Ganti foto (kosongkan jika tetap)' : label,
            k,
            '',
            `type="file" accept="image/*" ${v ? '' : req}`,
          );
        return field(label, k, v, `type="${jenis}" ${req} placeholder="${CONTOH[k] || ''}"`);
      })
      .join(''),
    async f => {
      const kolom = { halaman: page, ...(f.hari && { judul: f.hari.value }) },
        extra = {};
      for (const [k, , jenis] of FORMS[page]) {
        if (jenis === 'file') {
          const file = f[k].files[0];
          const src = file ? await kecilkan(file, page === 'galeri' ? 1600 : 900) : d[k];
          if (src) extra[k] = src;
        } else if (jenis === 'banyak') {
          const buang = [...$('#f').querySelectorAll(`[name="hapus-${k}"]:checked`)].map(
            c => +c.value,
          );
          const daftar = (d[k] || []).filter((_, i) => !buang.includes(i));
          for (const [i, file] of [...f[k].files].entries()) {
            $('#err').textContent = `Mengunggah ${i + 1} dari ${f[k].files.length}…`;
            daftar.push(k === 'fotos' ? await kecilkan(file) : await unggah(file));
          }
          if (d[k]?.length || daftar.length) extra[k] = daftar;
        } else if (k === 'judul') kolom.judul = f[k].value.trim();
        else if (k === 'tanggal') kolom.tanggal = f[k].value || null;
        else extra[k] = f[k].value.trim();
      }
      await simpan({ ...kolom, detail: JSON.stringify(extra) });
    },
  );
}

function show(t, id) {
  const row = data[t].find(r => String(r.id) === id);
  if (row.id > 1e12) return toast('Sebentar, masih disimpan…');
  const page = t === 'konten' ? row.halaman : t;
  const title = esc(row.judul || row.keterangan || row.kategori);
  let badan;
  if (t === 'konten') {
    const d = isi(row);
    badan =
      (d.fotos || [d.foto]).map(gambar).join('') +
      (d.docs || [])
        .filter(x => /^(data:|https:)/.test(x.url))
        .map(
          x =>
            `<a class="ghost tautan" href="${esc(x.url)}" download="${esc(x.nama)}">📎 ${esc(x.nama)}</a>`,
        )
        .join('') +
      FORMS[page]
        .filter(
          ([k]) => k !== 'judul' && k !== 'foto' && k !== 'fotos' && k !== 'docs' && k !== 'slot',
        )
        .map(([k, label]) => {
          const v = k === 'tanggal' ? row.tanggal && tgl(row.tanggal) : d[k];
          return v ? `<p class="isi"><b>${label.replace(/ \(.*/, '')}</b>\n${esc(v)}</p>` : '';
        })
        .join('');
  } else
    badan = `<p class="isi">${esc(t === 'kas' ? `${tgl(row.tanggal)}  •  ${rupiah(row.nominal)}` : `${row.isi}\n— ${row.nama || 'Tanpa nama'}`)}</p>`;
  if (page === 'galeri')
    badan += `<h3>Komentar</h3>${utas(row.id)}${formPesan(row.id, 'Tulis komentar...')}`;
  openDialog(
    `<h3>${title}</h3>${badan}${user.dev ? `${t === 'saran' ? '' : '<button class="primary" id="ubah">Ubah</button>'}<button class="ghost danger" id="hapus">Hapus</button>` : ''}`,
  );
  $('#ubah')?.addEventListener('click', () => edit(t, page, row));
  $('#hapus')?.addEventListener('click', async () => {
    if (!confirm('Hapus data ini?')) return;
    try {
      const detail = JSON.stringify({ ...isi(row), hapus: geser(0) });
      await (page === 'pr' && !isi(row).hapus
        ? write(t, db.from(t).update({ detail }).eq('id', row.id), null, { ...row, detail })
        : write(t, db.from(t).delete().eq('id', row.id), row.id));
    } catch (error) {
      info('Gagal', esc(error.message));
    }
  });
}

let perangkat;
try {
  perangkat = localStorage.getItem('perangkat') || crypto.randomUUID();
  localStorage.setItem('perangkat', perangkat);
} catch {
  perangkat = 'tanpa-simpan';
}
const formPesan = (foto, contoh) =>
  `<form class="pesan" data-foto="${foto ?? ''}"><input name="isi" maxlength="300" placeholder="${contoh}" aria-label="${contoh}" required><button class="primary">Kirim</button><p role="alert"></p></form>`;
function utas(foto, induk = null) {
  return data.komentar
    .filter(k => k.foto_id === foto && k.induk === induk)
    .map(k => {
      const r = Object.values(k.reaksi || {});
      return `<div class="utas"><b>${esc(k.nama)}</b><small>${tgl(k.dibuat)}</small><p>${esc(k.isi)}</p>
      ${['👍', '❤️', '😂'].map(e => `<button data-reaksi="${e}" data-id="${k.id}">${e} ${r.filter(x => x === e).length || ''}</button>`).join('')}
      ${induk ? '' : `<button data-balas="${k.id}">Balas</button>`}${user.dev ? `<button class="danger" data-buang="${k.id}">Hapus</button>` : ''}${utas(foto, k.id)}</div>`;
    })
    .join('');
}
async function segarkan(foto) {
  await muatObrolan();
  if (foto) show('konten', String(foto));
  else render();
}
document.addEventListener('submit', async e => {
  const f = e.target.closest('form.pesan');
  if (!f) return;
  e.preventDefault();
  const button = f.querySelector('button'),
    foto = +f.dataset.foto || null;
  button.disabled = true;
  const { data: hasil, error } = await db.rpc('kirim', {
    p_sandi: user.sandi || null,
    p_nama: user.nama,
    p_isi: f.elements.isi.value,
    p_foto: foto,
    p_induk: +f.dataset.induk || null,
    p_perangkat: perangkat,
  });
  if (hasil === 'ok') return segarkan(foto);
  f.querySelector('p').textContent = error ? 'Pesan gagal dikirim. Cek koneksi internet.' : hasil;
  button.disabled = false;
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-reaksi], [data-balas], [data-buang], [data-pulih]');
  if (!b) return;
  const kotak = b.closest('dialog, main'),
    f = kotak.querySelector('form.pesan');
  const foto = +f?.dataset.foto || null;
  if (b.dataset.pulih) {
    const row = data.konten.find(r => r.id === +b.dataset.pulih),
      ubah = { tanggal: geser(7), detail: JSON.stringify({ ...isi(row), hapus: undefined }) };
    return write('konten', db.from('konten').update(ubah).eq('id', row.id), null, {
      ...row,
      ...ubah,
    });
  }
  if (b.dataset.balas) {
    f.dataset.induk = b.dataset.balas;
    f.elements.isi.placeholder = 'Tulis balasan...';
    return f.elements.isi.focus();
  }
  if (b.dataset.reaksi)
    await db.rpc('reaksi', {
      p_sandi: user.sandi || null,
      p_id: +b.dataset.id,
      p_emoji: b.dataset.reaksi,
      p_perangkat: perangkat,
    });
  else if (confirm('Hapus pesan ini?'))
    await db.from('komentar').delete().eq('id', +b.dataset.buang);
  else return;
  segarkan(foto);
});

const sandiForm = () =>
  form(
    'Atur kata sandi siswa',
    field('Kata sandi baru (min. 8 karakter)', 'sandi', '', 'minlength="8" required'),
    async f => {
      const { error } = await db.rpc('atur_sandi', { p_baru: f.sandi.value });
      if (error) throw new Error(error.message);
      info('Tersimpan', 'Bagikan kata sandi baru ini ke teman sekelas.');
    },
  );

main.onclick = e => {
  const el = e.target.closest('button[data-act]');
  if (!el) return;
  const { act, t, id } = el.dataset;
  if (act === 'open') show(t, id);
  if (act === 'add') edit(t === 'kas' ? 'kas' : 'konten', t, null);
  if (act === 'sandi') sandiForm();
  if (act === 'harian') harianForm();
  if (act === 'keluar') logout();
};

const simpanSesi = v => {
  try {
    v ? localStorage.setItem('tamu', JSON.stringify(v)) : localStorage.removeItem('tamu');
  } catch {}
};

function lock(message = '') {
  user = null;
  data = { konten: [], kas: [], saran: [] };
  simpanSesi(null);
  document.body.classList.add('locked');
  dialog.close();
  main.innerHTML = '';
  $('#login-error').textContent = message;
  document.title = 'Masuk | KELAS XI F';
}
async function logout() {
  if (user?.dev) await db.auth.signOut();
  history.replaceState(null, '', location.pathname);
  lock();
}
async function enter(next) {
  user = next;
  try {
    await load();
    if (!user.dev) simpanSesi(user); // diingat di perangkat ini, tidak disimpan di Supabase
    document.body.classList.remove('locked');
    $('#login-form').reset();
    $('#login-error').textContent = '';
    $('.avatar').textContent = user.nama.charAt(0).toUpperCase();
  } catch (error) {
    if (next.dev) await db.auth.signOut();
    console.error(error);
    return lock(ramah(error));
  }
  render();
}
async function developer(account) {
  const { data: p } = await db
    .from('profil')
    .select('nama, peran')
    .eq('id', account.id)
    .maybeSingle();
  if (p?.peran !== 'admin') {
    await db.auth.signOut();
    return lock('Akun ini bukan developer. Jalankan baris terakhir setup.sql.');
  }
  return enter({ nama: p.nama, dev: true });
}

addEventListener('hashchange', () => {
  dialog.close();
  render();
  scrollTo(0, 0);
});

if (!window.supabase || SUPABASE_URL.includes('GANTI')) {
  lock(
    window.supabase
      ? 'Supabase belum diatur. Isi config.js dulu.'
      : 'Gagal memuat Supabase. Cek koneksi internet.',
  );
  $('#login-form').onsubmit = e => e.preventDefault();
} else {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  $('#login-form').onsubmit = async e => {
    e.preventDefault();
    const f = e.target.elements,
      button = $('#login-form .primary');
    button.disabled = true;
    $('#login-error').textContent = '';
    const nama = f.nama.value.trim();
    // Isian berbentuk email = developer (diverifikasi Supabase), selain itu pengunjung.
    if (nama.includes('@')) {
      const { data: res, error } = await db.auth.signInWithPassword({
        email: nama,
        password: f.password.value,
      });
      if (error)
        $('#login-error').textContent =
          error.status === 400 ? 'Email atau kata sandi salah.' : error.message;
      else await developer(res.user);
    } else await enter({ nama: nama || 'Tamu', dev: false, sandi: f.password.value });
    button.disabled = false;
  };
  addEventListener('DOMContentLoaded', async () => {
    let tamu = null;
    try {
      tamu = JSON.parse(localStorage.getItem('tamu'));
    } catch {}
    if (tamu) return enter(tamu);
    const {
      data: { session },
    } = await db.auth.getSession();
    if (session) await developer(session.user);
  });
}
