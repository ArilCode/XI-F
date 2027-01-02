-- Jalankan di Supabase: SQL Editor > Run. Aman dijalankan ulang, juga di proyek yang sudah memakai SQL lama.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

create table if not exists public.profil (id uuid primary key references auth.users on delete cascade,
  nama text not null, peran text not null default 'siswa' check (peran in ('siswa','pengurus','admin')));
create table if not exists public.konten (id bigint generated always as identity primary key,
  halaman text not null, judul text not null, detail text, tanggal date, urutan int not null default 0);
alter table public.konten drop constraint if exists konten_halaman_check;
alter table public.konten add constraint konten_halaman_check
  check (halaman in ('pr','piket','jadwal','pengumuman','siswa','struktur','kalender','galeri'));
create table if not exists public.kas (id bigint generated always as identity primary key,
  tanggal date not null default current_date, keterangan text not null, nominal bigint not null);
create table if not exists public.saran (id bigint generated always as identity primary key,
  pengirim uuid references auth.users on delete cascade,
  kategori text not null check (kategori in ('Kegiatan','Kebersihan','Pelajaran','Lainnya')),
  isi text not null check (char_length(trim(isi)) between 10 and 1000), dibuat timestamptz not null default now());
alter table public.saran alter column pengirim drop not null;
alter table public.saran add column if not exists nama text;
create table if not exists private.pengaturan (id int primary key default 1 check (id = 1), sandi_hash text not null);

create or replace function private.peran() returns text language sql stable security definer set search_path = ''
  as $$ select peran from public.profil where id = (select auth.uid()) $$;
grant usage on schema private to authenticated;
grant execute on function private.peran() to authenticated;

-- Bersihkan aturan versi lama.
drop trigger if exists cek_kode on auth.users;
drop trigger if exists buat_profil on auth.users;
do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies where schemaname = 'public' and tablename in ('profil','konten','kas','saran')
  loop execute format('drop policy %I on public.%I', p.policyname, p.tablename); end loop;
end $$;

alter table public.profil enable row level security;
alter table public.konten enable row level security;
alter table public.kas enable row level security;
alter table public.saran enable row level security;
revoke all on public.profil, public.konten, public.kas, public.saran from anon, authenticated;
grant select on public.profil to authenticated;
grant select, insert, update, delete on public.konten, public.kas to authenticated;
grant select, delete on public.saran to authenticated;

-- Hanya developer (admin) yang boleh mengakses tabel secara langsung.
create policy "profil sendiri" on public.profil for select to authenticated using (id = (select auth.uid()));
create policy "developer" on public.konten for all to authenticated using (private.peran() = 'admin') with check (private.peran() = 'admin');
create policy "developer" on public.kas for all to authenticated using (private.peran() = 'admin') with check (private.peran() = 'admin');
create policy "developer" on public.saran for all to authenticated using (private.peran() = 'admin');

-- Pengunjung tidak punya akun: semua lewat fungsi yang memeriksa kata sandi bersama.
create or replace function private.sandi_benar(s text) returns boolean language sql security definer set search_path = ''
  as $$ select exists (select 1 from private.pengaturan where sandi_hash = extensions.crypt(s, sandi_hash)) $$;

create or replace function public.lihat_isi(p_sandi text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not private.sandi_benar(p_sandi) then perform pg_sleep(1); return null; end if;
  return jsonb_build_object(
    'konten', (select coalesce(jsonb_agg(k order by k.urutan, k.id), '[]') from public.konten k),
    'kas', (select coalesce(jsonb_agg(c order by c.tanggal desc, c.id desc), '[]') from public.kas c));
end $$;

create or replace function public.kirim_saran(p_sandi text, p_nama text, p_kategori text, p_isi text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not private.sandi_benar(p_sandi) then return false; end if;
  insert into public.saran (nama, kategori, isi) values (left(p_nama, 40), p_kategori, p_isi);
  return true;
end $$;

create or replace function public.atur_sandi(p_baru text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if private.peran() is distinct from 'admin' then raise exception 'khusus developer'; end if;
  if char_length(p_baru) < 8 then raise exception 'minimal 8 karakter'; end if;
  insert into private.pengaturan (id, sandi_hash) values (1, extensions.crypt(p_baru, extensions.gen_salt('bf')))
    on conflict (id) do update set sandi_hash = excluded.sandi_hash;
end $$;

revoke execute on function public.lihat_isi(text), public.kirim_saran(text,text,text,text), public.atur_sandi(text) from public, anon, authenticated;
grant execute on function public.lihat_isi(text), public.kirim_saran(text,text,text,text) to anon, authenticated;
grant execute on function public.atur_sandi(text) to authenticated;

-- TERAKHIR: jadikan akunmu developer (ganti emailnya).
insert into public.profil (id, nama, peran)
select id, 'Developer', 'admin' from auth.users where email = 'emailkamu@contoh.com'
on conflict (id) do update set peran = 'admin';
