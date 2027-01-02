-- Jalankan SEKALI di SQL Editor untuk mengisi jadwal dan piket awal. Setelah itu ubah dari web.
insert into public.konten (halaman, judul, detail)
select h, hari, jsonb_build_object('hari', hari, 'daftar', replace(daftar, ', ', chr(10)))::text
from (values
 ('jadwal','Senin','Sejarah, Ekonomi, Seni Budaya, MTK TL, PJOK'),
 ('jadwal','Selasa','PAI, MTK Wajib, Prakarya, B. Indonesia, PPKn'),
 ('jadwal','Rabu','MTK TL, B. Inggris, Seni Budaya, B. Indonesia'),
 ('jadwal','Kamis','Ekonomi, Biologi, Sosiologi, BMR'),
 ('jadwal','Jumat','Sosiologi, MTK Wajib, Biologi'),
 ('piket','Senin','Andre, Mayya, Resa, Meta, Yuda, Selvia'),
 ('piket','Selasa','Aril, Adila, Bagas, Aini, Jona'),
 ('piket','Rabu','Rivaldo, Annisa, Sandi, Olvi, Agri'),
 ('piket','Kamis','Keyla, Fandi, Petra, Rafi, Meisya'),
 ('piket','Jumat','Nur Aini, Irsyad, Anggun, Seno, Santiya')
) v(h, hari, daftar);
