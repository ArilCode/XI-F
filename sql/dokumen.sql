-- Jalankan sekali: tempat penyimpanan dokumen PR.
insert into storage.buckets (id, name, public) values ('dokumen', 'dokumen', true) on conflict (id) do nothing;
grant usage on schema private to authenticated;
drop policy if exists "developer mengunggah dokumen" on storage.objects;
create policy "developer mengunggah dokumen" on storage.objects for insert to authenticated
  with check (bucket_id = 'dokumen' and private.peran() = 'admin');
