// Fitur tambahan. Dimuat paling akhir.
const simpan = (k, v) => {
  try {
    v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  } catch {}
};
const ambil = k => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};

// Sesi tulis: hilang saat logout, jadi login berikutnya dianggap orang baru.
const alat = perangkat.split('.')[0];
let milik = new Set();
const pakaiSesi = () => {
  const s = ambil('sesi') || crypto.randomUUID();
  simpan('sesi', s);
  perangkat = `${alat}.${s}`;
};
const muatAsli = muatObrolan;
muatObrolan = async () => {
  pakaiSesi();
  await muatAsli();
  const { data: ids } = await db.rpc('milikku', { p_sesi: perangkat });
  milik = new Set(ids || []);
};
const lockAsli = lock;
lock = pesan => {
  simpan('sesi', null);
  document.body.classList.remove('memuat');
  lockAsli(pesan);
};
utas = (foto, induk = null) =>
  data.komentar
    .filter(k => k.foto_id === foto && k.induk === induk)
    .map(k => {
      const r = Object.values(k.reaksi || {}),
        saya = milik.has(k.id);
      return `<div class="utas"><b>${esc(k.nama)}</b><small>${tgl(k.dibuat)}</small><p>${esc(k.isi)}</p>
    ${['👍', '❤️', '😂'].map(e => `<button data-reaksi="${e}" data-id="${k.id}">${e} ${r.filter(x => x === e).length || ''}</button>`).join('')}
    ${induk ? '' : `<button data-balas="${k.id}">Balas</button>`}${saya ? `<button data-edit="${k.id}">Edit</button>` : ''}
    ${user.dev ? `<button class="danger" data-buang="${k.id}">Hapus</button>` : saya ? `<button class="danger" data-hapusku="${k.id}">Hapus</button>` : ''}${utas(foto, k.id)}</div>`;
    })
    .join('');

// Hari ini atau semua hari
const semua = {};
const namaHari = () => HARI[new Date().getDay() - 1];
const saklar = h =>
  `<div class="saklar">${[
    ['', 'Hari ini'],
    ['1', 'Semua hari'],
  ]
    .map(
      ([v, t]) =>
        `<button data-semua="${v}" data-hal="${h}" class="${!!semua[h] === !!v ? 'aktif' : ''}">${t}</button>`,
    )
    .join('')}</div>`;
function harian_(h, isiBaris) {
  const hariDipakai = semua[h] ? HARI : [namaHari()].filter(Boolean);
  return (
    saklar(h) +
    add(h, 'Tambah') +
    (hariDipakai
      .map(hari => {
        const r = of(h).find(x => isi(x).hari === hari),
          b = r ? isi(r).daftar.split('\n').filter(Boolean) : [];
        return `<section class="hari pop"><h3>${hari}</h3>${b.length ? isiBaris(b) : '<p class="empty">Belum diisi.</p>'}${r && user.dev ? `<button class="ghost" ${open('konten', r.id)}>Ubah ${hari}</button>` : ''}</section>`;
      })
      .join('') || '<p class="hari">Hari ini libur. Ketuk "Semua hari" untuk melihat jadwal.</p>')
  );
}
views.piket = () =>
  harian_(
    'piket',
    b =>
      `<div class="anggota">${b.map(n => `<span><i>${esc(n.trim()[0] || '?')}</i>${esc(n)}</span>`).join('')}</div>`,
  );
views.jadwal = () =>
  harian_('jadwal', b =>
    b
      .map(x => {
        if (/^istirahat/i.test(x)) return '<div class="jeda">☕ Istirahat</div>';
        const [mapel, guru = '', jam = ''] = x.split(' - ');
        const warna = `hsl(${[...mapel].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360} 65% 50%)`;
        return `<div class="pel" style="--w:${warna}"><time>${esc(jam).replace('-', '<br>')}</time><div><b>${esc(mapel)}</b><small>${esc(guru)}</small></div></div>`;
      })
      .join(''),
  );

// Diagram: satu puncak, lalu berpasangan ke bawah sebanyak datanya.
FORMS.struktur.splice(2, 1, ['slot', 'Urutan (1 = paling atas)', 'number', 1]);
diagram = rows => {
  if (!rows.length) return '<p class="empty">Belum ada data.</p>';
  const [atas, ...lain] = [...rows].sort((a, b) => (+isi(a).slot || 99) - (+isi(b).slot || 99));
  const kotak = r => {
    const d = isi(r);
    return `<button class="node" ${open('konten', r.id)}>${gambar(d.foto)}<small>${esc(r.judul)}</small><strong>${esc(d.nama)}</strong></button>`;
  };
  const pasangan = [];
  for (let i = 0; i < lain.length; i += 2) pasangan.push(lain.slice(i, i + 2));
  return `<div class="pohon pop"><div class="puncak">${kotak(atas)}</div>${pasangan.map(p => `<div class="sepasang${p.length < 2 ? ' satu' : ''}">${p.map(kotak).join('')}</div>`).join('')}</div>`;
};

// Beranda: sambutan dan tombol bagikan
const berandaAsli = views.beranda;
views.beranda = () =>
  `<section class="hero pop"><small>Selamat datang</small><h2>Halo, ${esc(user.nama)}!</h2><p>Semoga harimu menyenangkan di XI F.</p></section>` +
  berandaAsli().replace(
    '</article>',
    '<button class="primary" data-bagikan>📋 Salin informasi</button></article>',
  );
async function bagikan() {
  const salin = $('.harian').cloneNode(true);
  salin.querySelectorAll('button').forEach(b => b.remove());
  salin.querySelectorAll('a[href^="#pr-"]').forEach(a => {
    a.textContent = `${a.textContent.replace('👉 ', '')}\n${new URL(a.getAttribute('href'), location.href)}`;
  });
  salin.style.cssText = 'position:fixed;left:-999px;box-shadow:none';
  document.body.append(salin);
  const teks = salin.innerText;
  salin.remove();
  try {
    if (navigator.share) return await navigator.share({ text: teks });
    await navigator.clipboard.writeText(teks);
    info('Disalin', 'Teks sudah disalin. Tempel di chat.');
  } catch (e) {
    if (e.name !== 'AbortError') info('Gagal membagikan', 'Coba lagi lewat Chrome.');
  }
}

// Contoh isian per formulir
const ISIAN = {
  pr: { judul: 'Latihan halaman 42', ket: 'Kerjakan nomor 1-10 di buku tulis' },
  piket: { daftar: 'Aril\nAdila\nBagas' },
  jadwal: { daftar: 'Sejarah - Rosela, S.H - 08.20-09.40\nIstirahat' },
  pengumuman: { judul: 'Rapat kelas', ket: 'Rapat sepulang sekolah di ruang kelas' },
  siswa: { absen: '1', judul: 'Ahmad Dhani', ket: 'Ketua kelompok 1' },
  struktur: { judul: 'Ketua Kelas', nama: 'Ahmad Dhani', slot: '2' },
  kalender: { judul: 'Class meeting', ket: 'Memakai baju olahraga' },
  galeri: { judul: 'Foto bersama', ket: 'Kegiatan di lapangan' },
  kas: { keterangan: 'Iuran minggu pertama', jumlah: '5000' },
};
const editAsli = edit;
edit = (t, page, row) => {
  editAsli(t, page, row);
  for (const el of $('#f').elements)
    if (ISIAN[page]?.[el.name]) el.placeholder = 'Contoh: ' + ISIAN[page][el.name];
};

// Galeri sinematik dengan musik yang dibuat langsung (tanpa file).
const galeriAsli = views.galeri;
views.galeri = () =>
  (of('galeri').length
    ? '<button class="primary add" data-sinema>▶ Lihat semua foto</button>'
    : '') + galeriAsli();
let stop = null;
function sinema() {
  const foto = of('galeri')
    .map(r => [isi(r).foto, r.judul])
    .filter(f => f[0]?.startsWith('data:image/'));
  if (!foto.length) return;
  const layar = document.createElement('div');
  layar.className = 'sinema';
  layar.innerHTML = '<p></p><button aria-label="Tutup">✕</button>';
  document.body.append(layar);
  let i = 0;
  const ganti = () => {
    const [src, judul] = foto[i % foto.length];
    const img = new Image();
    img.src = src;
    img.alt = judul;
    img.className = 'gerak' + (i++ % 3);
    layar.prepend(img);
    layar.querySelector('p').textContent = judul;
    [...layar.querySelectorAll('img')].slice(2).forEach(x => x.remove());
  };
  const audio = new AudioContext(),
    keluar = audio.createGain(),
    saring = audio.createBiquadFilter();
  keluar.gain.value = 0.18;
  saring.frequency.value = 900;
  saring.connect(keluar).connect(audio.destination);
  const AKOR = [
    [110, 220, 262, 330],
    [87, 175, 220, 262],
    [131, 196, 262, 330],
    [98, 196, 247, 294],
  ];
  let n = 0;
  const nada = () =>
    AKOR[n++ % 4].forEach((f, j) => {
      const o = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + j * 0.35;
      o.type = j ? 'triangle' : 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.4, t + 1.5);
      g.gain.linearRampToValueAtTime(0, t + 5.5);
      o.connect(g).connect(saring);
      o.start(t);
      o.stop(t + 6);
    });
  ganti();
  nada();
  const a = setInterval(ganti, 5000),
    b = setInterval(nada, 4800);
  stop = () => {
    clearInterval(a);
    clearInterval(b);
    audio.close();
    layar.remove();
    stop = null;
  };
  layar.querySelector('button').onclick = stop;
}
addEventListener('hashchange', () => stop?.());

const prAsli = views.pr;
views.pr = () => {
  if (user.dev)
    data.konten
      .filter(r => r.halaman === 'pr' && isi(r).hapus < geser(-30))
      .forEach(r =>
        db
          .from('konten')
          .delete()
          .eq('id', r.id)
          .then(() => {}),
      );
  return prAsli();
};

document.addEventListener('click', async e => {
  const b = e.target.closest(
    '[data-semua], [data-sinema], [data-bagikan], [data-edit], [data-hapusku]',
  );
  if (!b) return;
  const d = b.dataset;
  if ('semua' in d) {
    semua[d.hal] = d.semua;
    return render();
  }
  if ('sinema' in d) return sinema();
  if ('bagikan' in d) return bagikan();
  const id = +(d.edit || d.hapusku),
    foto = +b.closest('dialog, main').querySelector('form.pesan')?.dataset.foto || null;
  const teks = d.edit ? prompt('Ubah pesan', data.komentar.find(k => k.id === id)?.isi) : null;
  if (d.edit ? !teks?.trim() : !confirm('Hapus pesan ini?')) return;
  const { data: hasil, error } = await db.rpc('ubah_pesan', {
    p_sandi: user.sandi || null,
    p_id: id,
    p_isi: teks,
    p_sesi: perangkat,
  });
  if (hasil !== 'ok') return info('Gagal', error ? ramah(error) : esc(hasil));
  segarkan(foto);
});

const renderLama = render;
render = () => {
  if (!user) return;
  pakaiSesi();
  document.body.classList.remove('memuat');
  const pr = location.hash.match(/^#pr-(\d+)$/);
  if (pr) history.replaceState(history.state, '', '#pr');
  renderLama();
  if (pr && data.konten.some(r => String(r.id) === pr[1])) show('konten', pr[1]);
};
if (db && !ambil('tamu'))
  db.auth.getSession().then(({ data: d }) => {
    if (!d.session) document.body.classList.remove('memuat');
  });

// Teks bagikan: format WhatsApp persis seperti contoh kelas.
function teksHarian() {
  const d = besok(),
    i = d.getDay() - 1,
    hari = HARI[i],
    khusus = harian(d.toLocaleDateString('sv')),
    x = khusus ? isi(khusus) : {};
  const jam = new Date().getHours(),
    waktu = jam < 11 ? 'pagi' : jam < 15 ? 'siang' : jam < 18 ? 'sore' : 'malam';
  const baris = h => {
    const r = of(h).find(y => isi(y).hari === hari);
    return r
      ? isi(r)
          .daftar.split('\n')
          .map(s => s.trim())
          .filter(Boolean)
      : [];
  };
  const daftar = a => (a.length ? a : ['-']).map(v => `- ${v}`).join('\n');
  const mapel = [
    ...new Set(
      baris('jadwal')
        .filter(b => !/^istirahat/i.test(b))
        .map(b => b.split(' - ')[0]),
    ),
  ];
  const pr = of('pr').map(
    r => `${isi(r).mapel || 'PR'}: ${r.judul}\n${location.origin}/#pr-${r.id}`,
  );
  return `*xɪ ꜰ ꜱᴍᴀɴᴅᴀ ʙᴅꜱ*

assalamualaikum
selamat ${waktu} semuanya....

🗓️ BESOK :
- ${d.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}

👔 SERAGAM :
- ${x.seragam || SERAGAM[i]}

📖 MAPEL :
${daftar(mapel)}

📝 PR :
${daftar(pr)}

🧹Piket :
${daftar(baris('piket'))}

Note: ${x.note || '-'}
sekian terima gaji💸💸
wassalamualaikum
${' '.repeat(32)}_*xɪ ꜰ_`;
}
async function salinTeks(teks) {
  try {
    await navigator.clipboard.writeText(teks);
  } catch {
    const t = Object.assign(document.createElement('textarea'), { value: teks });
    document.body.append(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    if (!ok) return info('Gagal menyalin', 'Coba buka lewat Chrome.');
  }
  info('Disalin', 'Teks sudah disalin. Tempel di chat.');
}
bagikan = () => salinTeks(teksHarian());

// Terjemahan lanjutan. Pesan kelas di Beranda tetap bahasa Indonesia.
Object.assign(
  EN,
  Object.fromEntries(
    `Selamat datang=Welcome|Semoga harimu menyenangkan di XI F.=Have a nice day at XI F.|Bagikan info=Share info|📋 Salin informasi=📋 Copy information|📋 Salin teks=📋 Copy text|📤 Kirim ke aplikasi lain=📤 Send to another app|Disalin=Copied|Teks sudah disalin. Tempel di chat.=Text copied. Paste it in a chat.|Hari ini=Today|Semua hari=All days|Belum diisi.=Not filled yet.|Istirahat=Break|☕ Istirahat=☕ Break|+ Tambah=+ Add|+ Tambah PR=+ Add homework|+ Tambah jadwal=+ Add schedule|+ Tambah piket=+ Add cleaning|+ Tambah foto=+ Add photo|+ Tambah agenda=+ Add event|+ Tambah transaksi=+ Add transaction|+ Tambah pengurus=+ Add officer|▶ Lihat semua foto=▶ Play all photos|Mata pelajaran=Subject|Judul PR=Homework title|Tenggat pengumpulan=Due date|Foto (opsional)=Photo (optional)|Dokumen (Word, Excel, PDF, PPT, maks. 2 MB)=Document (Word, Excel, PDF, PPT, max 2 MB)|Keterangan=Notes|Anggota (satu nama per baris)=Members (one name per line)|Satu baris per mapel: Mapel - Guru - Jam=One line per subject: Subject - Teacher - Time|Judul pengumuman=Announcement title|Tanggal=Date|Isi pengumuman=Content|Nomor absen=Roll number|Nama lengkap=Full name|Jenis kelamin=Gender|Jabatan=Position|Nama=Name|Urutan (1 = paling atas)=Order (1 = top)|Nama agenda=Event name|Judul foto=Photo title|Foto=Photo|Tanggal kegiatan=Activity date|Jenis=Type|Pemasukan=Income|Pengeluaran=Expense|Jumlah (Rp)=Amount (Rp)|Pilih=Choose|Laki-laki=Male|Perempuan=Female|Pemasukan bulan ini=Income this month|Pengeluaran bulan ini=Expenses this month|Total seluruh transaksi=All transactions|Saldo saat ini=Current balance|Kosong=Empty|Belum ada foto.=No photos yet.|Agenda terdekat=Upcoming events|Semua agenda=All events|Pulihkan (tenggat +7 hari)=Restore (due +7 days)|Tulis saran (maks. 3 per perangkat)=Write a suggestion (max 3 per device)|Tulis komentar...=Write a comment...|Tulis balasan...=Write a reply...|Edit=Edit|Pesan mengandung kata kasar, jadi tidak ditampilkan.=Message contains rude words, so it was not posted.|Perangkat ini sudah mengirim 3 saran.=This device already sent 3 suggestions.|Tersimpan=Saved|Atur kata sandi siswa=Set student password|Kata sandi untuk masuk dengan username=Password for username login|Akhiri sesi=End session|Ganti nama=Change name|Nama baru=New name|Gaya=Style|Siang=Light|Malam=Dark|Ikuti perangkat=Follow device|Sampah PR=Homework bin|Server=Server|Kegunaan, cara pakai, keamanan=Purpose, how to use, safety|Kegunaan dan fungsi=Purpose|Cara menggunakan=How to use|Aman atau berbahaya?=Is it safe?|Kekurangan=Limitations|Pusat informasi kelas XI F: PR, piket, jadwal, galeri, pengumuman, data siswa, kas, kalender, struktur, dan saran.=Class XI F information hub: homework, cleaning, schedule, gallery, announcements, students, fund, calendar, officers and suggestions.|Masuk dengan username bebas dan kata sandi dari developer. Pilih menu di bawah. Menu lain ada di Lainnya.=Sign in with any username and the developer's password. Use the bottom menu; the rest is under More.|Web ini tidak meminta akses kontak atau lokasi. Isi dilindungi kata sandi bersama, jadi siapa pun yang tahu sandinya bisa melihatnya. Jangan bagikan sandi ke luar kelas dan jangan menulis data rahasia.=No contact or location access is requested. Content is protected by a shared password, so anyone who knows it can see it. Don't share it outside class or post secrets.|Butuh internet untuk memuat data. Username tidak diverifikasi. Filter kata kasar dan batas saran bisa diakali. Ukuran foto dan dokumen terbatas.=Needs internet. Usernames are not verified. The word filter and limits can be bypassed. Photo and file sizes are limited.|Masuk ke KELAS XI F=Sign in to KELAS XI F|Login dulu untuk melihat informasi kelas.=Sign in to see class information.|Kata sandi=Password|Masuk=Sign in|Memuat…=Loading…|Tidak ada koneksi internet. Sambungkan lalu coba lagi.=No internet connection. Connect and try again.|Kata sandi salah.=Wrong password.|Email atau kata sandi salah.=Wrong email or password.|Hapus data ini?=Delete this item?|Hapus pesan ini?=Delete this message?|Ubah pesan=Edit message`
      .split('|')
      .map(x => x.split('=')),
  ),
);
const terjemahAsli = terjemah;
terjemah = root => {
  if (pref.bahasa !== 'en') return;
  terjemahAsli(root);
  root.querySelectorAll('[placeholder]').forEach(el => {
    const p = el.placeholder;
    el.placeholder = EN[p] || p.replace(/^Contoh:/, 'Example:');
  });
};
for (const nama of ['confirm', 'prompt']) {
  const asli = window[nama].bind(window);
  window[nama] = (t, ...a) => asli((pref.bahasa === 'en' && EN[t]) || t, ...a);
}
terjemah(document.body);

// Diagram sesuai sketsa: garis digambar dari posisi kotak yang sebenarnya.
const urutan = r => {
  if (+isi(r).slot) return +isi(r).slot;
  const i = [/wali|guru/i, /^ketua/i, /wakil/i, /sekretaris/i, /bendahara/i].findIndex(x =>
    x.test(r.judul),
  );
  return i < 0 ? 99 : i + 1;
};
diagram = rows => {
  if (!rows.length) return '<p class="empty">Belum ada data.</p>';
  const kotak = (r, i) => {
    const d = isi(r);
    return `<button class="node${i ? '' : ' puncak'}" ${open('konten', r.id)}>${gambar(d.foto)}<small>${esc(r.judul)}</small><strong>${esc(d.nama)}</strong></button>`;
  };
  return `<div class="bagan"><svg aria-hidden="true"><path/></svg>${[...rows]
    .sort((a, b) => urutan(a) - urutan(b))
    .map(kotak)
    .join('')}</div>`;
};
function gambarGaris(bagan) {
  const [atas, ...lain] = [...bagan.querySelectorAll('.node')].map(n => ({
    x: n.offsetLeft,
    y: n.offsetTop,
    w: n.offsetWidth,
    h: n.offsetHeight,
    cx: n.offsetLeft + n.offsetWidth / 2,
    cy: n.offsetTop + n.offsetHeight / 2,
  }));
  const bawah = atas.y + atas.h;
  let d = '';
  lain.slice(0, 2).forEach((k, i) => {
    d += `M${atas.cx + (i ? 1 : -1) * atas.w * 0.3} ${bawah}L${k.cx} ${k.y}`;
  });
  for (let i = 2; i < lain.length; i++)
    d += `M${lain[i - 2].cx} ${lain[i - 2].y + lain[i - 2].h}V${lain[i].y}`;
  for (let i = 2; i < lain.length; i += 2)
    d += `M${lain[i].x + lain[i].w} ${lain[i].cy}H${lain[i + 1] ? lain[i + 1].x : atas.cx}`;
  if (lain.length > 2) d += `M${atas.cx} ${bawah}V${lain[(lain.length - 1) & ~1].cy}`;
  bagan.querySelector('path').setAttribute('d', d);
}
const pengamat = new ResizeObserver(es => es.forEach(e => gambarGaris(e.target.closest('.bagan'))));
const renderBagan = render;
render = () => {
  renderBagan();
  pengamat.disconnect();
  const bagan = $('main .bagan');
  if (bagan) [bagan, ...bagan.querySelectorAll('.node')].forEach(el => pengamat.observe(el));
};

// Simpanan di perangkat supaya aplikasi langsung tampil saat dibuka lagi.
const idb = (mode, fn) =>
  new Promise(ok => {
    try {
      const r = indexedDB.open('xif', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('s');
      r.onsuccess = () => {
        const q = fn(r.result.transaction('s', mode).objectStore('s'));
        q.onsuccess = () => ok(q.result);
        q.onerror = () => ok();
      };
      r.onerror = () => ok();
    } catch {
      ok();
    }
  });
const cacheSimpan = () => user && idb('readwrite', s => s.put({ user, data }, 'data'));
function toast(teks) {
  let el = $('#toast');
  if (!el)
    document.body.append(
      (el = Object.assign(document.createElement('p'), { id: 'toast', role: 'status' })),
    );
  el.textContent = (pref.bahasa === 'en' && EN[teks]) || teks;
  el.className = 'muncul';
  clearTimeout(el.t);
  el.t = setTimeout(() => (el.className = ''), 2200);
}
Object.assign(EN, {
  'Menyimpan…': 'Saving…',
  Tersimpan: 'Saved',
  'Sebentar, masih disimpan…': 'Still saving…',
});
addEventListener('beforeunload', e => {
  if (menunggu) e.preventDefault();
});
const lockLama = lock;
lock = pesan => {
  idb('readwrite', s => s.delete('data'));
  lockLama(pesan);
};
const masukAsli = enter;
enter = async next => {
  const c = await idb('readonly', s => s.get('data'));
  if (!c || c.user.dev !== next.dev || (!next.dev && c.user.sandi !== next.sandi)) {
    await masukAsli(next);
    return cacheSimpan();
  }
  user = next;
  data = c.data;
  document.body.classList.remove('locked');
  render();
  try {
    await load();
    if (!dialog.open && !menunggu) render();
    cacheSimpan();
  } catch (e) {
    if (/Kata sandi salah/.test(e.message)) lock(e.message);
    else toast(ramah(e));
  }
};
const devAsli = developer;
developer = async account => {
  const c = await idb('readonly', s => s.get('data'));
  return c?.user.dev ? enter(c.user) : devAsli(account);
};

// Developer bisa membersihkan sampah PR langsung.
const prSampah = views.pr;
views.pr = () => {
  const html = prSampah();
  if (!user.dev || !sampah().length) return html;
  return (
    html.replace(
      /<button class="ghost" data-pulih="(\d+)">[^<]*<\/button>/g,
      '$&<button class="ghost danger" data-musnah="$1">Hapus permanen</button>',
    ) + '<button class="ghost danger" data-musnah="semua">🗑️ Kosongkan sampah</button>'
  );
};
async function musnahkan(ids) {
  const hilang = data.konten.filter(r => ids.includes(r.id));
  data.konten = data.konten.filter(r => !ids.includes(r.id));
  render();
  toast('Menghapus…');
  menunggu++;
  let hasil;
  try {
    hasil = await db.from('konten').delete().in('id', ids).select();
  } catch (error) {
    hasil = { error };
  }
  menunggu--;
  if (hasil.error || !hasil.data.length) {
    data.konten.push(...hilang);
    urutkan('konten');
    render();
    return info('Gagal menghapus', 'Cek koneksi internet, lalu coba lagi.');
  }
  toast('Sampah dibersihkan');
  cacheSimpan();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-musnah]');
  if (!b || !user?.dev) return;
  const ids = b.dataset.musnah === 'semua' ? sampah().map(r => r.id) : [+b.dataset.musnah];
  if (confirm(`Hapus permanen ${ids.length} PR? Tidak bisa dipulihkan.`)) musnahkan(ids);
});
Object.assign(EN, {
  'Hapus permanen': 'Delete forever',
  '🗑️ Kosongkan sampah': '🗑️ Empty bin',
  'Menghapus…': 'Deleting…',
  'Sampah dibersihkan': 'Bin cleared',
});

// Riwayat tidak menumpuk: dari halaman mana pun, "kembali" ke Beranda, lalu sekali lagi keluar.
function pindah(tujuan) {
  const kini = location.hash.slice(1) || 'beranda';
  if (tujuan === kini) return;
  if (tujuan === 'beranda' && history.state === 'sub') return history.back();
  if (kini === 'beranda') location.hash = tujuan;
  else location.replace('#' + tujuan);
  history.replaceState(tujuan === 'beranda' ? null : 'sub', '');
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  pindah(a.getAttribute('href').slice(1));
});

Object.assign(EN, {
  'Foto (bisa pilih beberapa)': 'Photos (select several)',
  'File / dokumen (bisa pilih beberapa)': 'Files / documents (select several)',
});

// Ketuk foto di jendela detail untuk layar penuh; ketuk lagi untuk ukuran asli.
const penuh = Object.assign(document.createElement('dialog'), { id: 'penuh' });
penuh.innerHTML = '<button aria-label="Tutup">✕</button><div><img alt=""></div>';
document.body.append(penuh);
dialog.addEventListener('click', e => {
  const foto = e.target.closest('img.utuh');
  if (!foto || foto.closest('label')) return;
  penuh.classList.remove('asli');
  penuh.querySelector('img').src = foto.src;
  penuh.showModal();
});
penuh.addEventListener('click', e => {
  if (e.target.tagName === 'IMG') penuh.classList.toggle('asli');
  else penuh.close();
});
addEventListener('hashchange', () => penuh.close());
