-- Jalankan sekali di SQL Editor (setelah setup.sql).
delete from public.konten where halaman = 'jadwal';
insert into public.konten (halaman, judul, detail)
select 'jadwal', hari, jsonb_build_object('hari', hari, 'daftar', replace(daftar, '; ', chr(10)))::text from (values
('Senin','Sejarah - Rosela, S.H - 08.20-09.40; Ekonomi - Anita Saputri, S.E - 09.40-10.20; Istirahat; Ekonomi - Anita Saputri, S.E - 10.35-11.10; Seni Budaya - Sunarni, S.Pd - 11.10-11.45; MTK TL - Meri Andayani, S.Pd - 11.45-12.20; Istirahat; MTK TL - Meri Andayani, S.Pd - 13.10-13.45; PJOK - Bonika, S.Pd - 13.45-15.30'),
('Selasa','PAI - Aci Winarti, S.Pd.I - 07.45-09.45; MTK Wajib - Meri Andayani, S.Pd - 09.45-10.20; Istirahat; MTK Wajib - Meri Andayani, S.Pd - 10.35-11.10; Prakarya - Sunarni, S.Pd - 11.10-12.20; Istirahat; B. Indonesia - Anita Saputri, S.E - 13.10-14.20; PPKn - Rosela, S.H - 14.20-15.30'),
('Rabu','MTK TL - Meri Andayani, S.Pd - 07.45-09.45; Istirahat; B. Inggris - Yuni Puspitasari, S.Pd - 10.00-12.00; Istirahat; Seni Budaya - Sunarni, S.Pd - 13.00-13.40; B. Indonesia - Anita Saputri, S.E - 13.40-15.00'),
('Kamis','Ekonomi - Anita Saputri, S.E - 08.20-10.20; Istirahat; Biologi - Fauzul Azmi, S.Sos - 10.35-12.20; Istirahat; Sosiologi - Deswa Yodi Eka Putra, S.Pd - 13.10-14.55; BMR - Irza Liana Pitri, S.Sos - 14.55-15.30'),
('Jumat','Sosiologi - Deswa Yodi Eka Putra, S.Pd - 07.00-09.00; Istirahat; MTK Wajib - Meri Andayani, S.Pd - 09.00-10.00; Istirahat; Biologi - Fauzul Azmi, S.Sos - 10.15-11.15')) v(hari, daftar);

create table if not exists public.komentar (
  id bigint generated always as identity primary key,
  foto_id bigint references public.konten on delete cascade,  -- kosong = kotak saran
  induk bigint references public.komentar on delete cascade,
  nama text not null, isi text not null check (char_length(isi) between 2 and 300),
  kategori text, perangkat text not null, reaksi jsonb not null default '{}', dibuat timestamptz not null default now());
insert into public.komentar (nama, isi, kategori, perangkat, dibuat)
select coalesce(nama,'Tanpa nama'), left(isi,300), kategori, 'lama', dibuat from public.saran
where not exists (select 1 from public.komentar);
alter table public.komentar enable row level security;
revoke all on public.komentar from anon, authenticated;
grant select, delete on public.komentar to authenticated;
drop policy if exists "developer" on public.komentar;
create policy "developer" on public.komentar for all to authenticated using (private.peran() = 'admin');

create or replace function private.boleh(s text) returns boolean language sql security definer set search_path = ''
  as $$ select coalesce(private.peran() = 'admin', false) or private.sandi_benar(coalesce(s, '')) $$;

create or replace function public.isi_obrolan(p_sandi text) returns jsonb language sql security definer set search_path = '' as $$
  select case when private.boleh(p_sandi) then coalesce(jsonb_agg(to_jsonb(k) - 'perangkat' order by k.id), '[]') end from public.komentar k $$;

create or replace function public.kirim(p_sandi text, p_nama text, p_isi text, p_foto bigint, p_induk bigint, p_perangkat text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if not private.boleh(p_sandi) then return 'Kata sandi sudah berubah. Silakan masuk lagi.'; end if;
  if char_length(trim(p_isi)) not between 2 and 300 then return 'Tulis 2 sampai 300 huruf.'; end if;
  if lower(p_nama || ' ' || p_isi) ~ '\m(anjing|anjg|anj|babi|bangsat|bajingan|kontol|memek|pepek|ngentot|goblok|tolol|bego|idiot|kampret|brengsek|tai|asu|jancok|fuck|shit|bitch)\M'
    then return 'Pesan mengandung kata kasar, jadi tidak ditampilkan.'; end if;
  if coalesce(private.peran(), '') <> 'admin' then
    if p_foto is null and p_induk is null and (select count(*) from public.komentar where perangkat = p_perangkat and foto_id is null and induk is null) >= 3
      then return 'Perangkat ini sudah mengirim 3 saran.'; end if;
    if (p_foto is not null or p_induk is not null) and (select count(*) from public.komentar where foto_id is not distinct from p_foto and (foto_id is not null or induk is not null)) >= 50
      then return 'Komentar di sini sudah penuh.'; end if;
  end if;
  insert into public.komentar (foto_id, induk, nama, isi, perangkat) values (p_foto, p_induk, left(p_nama, 40), trim(p_isi), p_perangkat);
  return 'ok';
end $$;

-- Satu reaksi per perangkat; ketuk emoji yang sama untuk membatalkan.
create or replace function public.reaksi(p_sandi text, p_id bigint, p_emoji text, p_perangkat text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.boleh(p_sandi) or p_emoji not in ('👍','❤️','😂') then return; end if;
  update public.komentar set reaksi = case when reaksi->>p_perangkat = p_emoji then reaksi - p_perangkat
    else reaksi || jsonb_build_object(p_perangkat, p_emoji) end where id = p_id;
end $$;
grant execute on function public.isi_obrolan(text), public.kirim(text,text,text,bigint,bigint,text), public.reaksi(text,bigint,text,text) to anon, authenticated;
