-- Jalankan sekali di SQL Editor (setelah lanjut.sql).
-- Batas saran tetap dihitung per perangkat, bukan per sesi login.
do $$ begin
  execute replace(pg_get_functiondef('public.kirim(text,text,text,bigint,bigint,text)'::regprocedure),
    'where perangkat = p_perangkat', 'where split_part(perangkat, ''.'', 1) = split_part(p_perangkat, ''.'', 1)');
end $$;

create or replace function public.milikku(p_sesi text) returns bigint[] language sql security definer set search_path = '' as $$
  select coalesce(array_agg(id), '{}') from public.komentar where perangkat = p_sesi and p_sesi like '%.%' $$;

-- p_isi kosong (null) berarti hapus. Hanya penulis di sesi yang sama.
create or replace function public.ubah_pesan(p_sandi text, p_id bigint, p_isi text, p_sesi text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.boleh(p_sandi) or not exists (select 1 from public.komentar where id = p_id and perangkat = p_sesi and p_sesi like '%.%')
    then return 'Hanya penulisnya yang bisa mengubah.'; end if;
  if p_isi is null then delete from public.komentar where id = p_id; return 'ok'; end if;
  if char_length(trim(p_isi)) not between 2 and 300 then return 'Tulis 2 sampai 300 huruf.'; end if;
  if lower(p_isi) ~ '\m(anjing|anjg|anj|babi|bangsat|bajingan|kontol|memek|pepek|ngentot|goblok|tolol|bego|idiot|kampret|brengsek|tai|asu|jancok|fuck|shit|bitch)\M'
    then return 'Pesan mengandung kata kasar.'; end if;
  update public.komentar set isi = trim(p_isi) where id = p_id;
  return 'ok';
end $$;
grant execute on function public.milikku(text), public.ubah_pesan(text,bigint,text,text) to anon, authenticated;
