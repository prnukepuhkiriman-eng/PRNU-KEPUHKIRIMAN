-- Jalankan sekali di Supabase SQL Editor. Aman dijalankan ulang untuk memperbarui bucket/policy.
create table if not exists public.site_content (
 id integer primary key default 1 check (id=1),
 content jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content" on public.site_content for select using (true);
drop policy if exists "Authenticated admins can update site content" on public.site_content;
create policy "Authenticated admins can update site content" on public.site_content for all to authenticated using (true) with check (true);
insert into public.site_content(id,content) values(1,'{
 "tagline":"Merawat Tradisi, Menguatkan Khidmah.",
 "hero_description":"Wadah khidmah, silaturahmi, dan penguatan kehidupan keagamaan serta kemasyarakatan warga Nahdliyin di Kepuhkiriman.",
 "about":"Pengurus Ranting Nahdlatul Ulama (PRNU) Kepuhkiriman menjadi bagian dari khidmah Nahdlatul Ulama di tingkat ranting. Website ini menjadi pusat informasi organisasi, publikasi kegiatan, dan komunikasi dengan warga.",
 "program1_title":"Keagamaan","program1_text":"Pengajian, istighotsah, tahlil, sholawat, dan kegiatan ibadah bersama.",
 "program2_title":"Sosial & Kemasyarakatan","program2_text":"Kepedulian sosial, gotong royong, santunan, dan pelayanan warga.",
 "program3_title":"Pendidikan & Kaderisasi","program3_text":"Pembelajaran ke-NU-an, penguatan kader, dan pembinaan generasi muda.",
 "contact_address":"Desa Kepuhkiriman, Kecamatan Waru, Kabupaten Sidoarjo","whatsapp":"","email":""
}'::jsonb) on conflict(id) do nothing;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('prnu-media','prnu-media',true,52428800,array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'])
on conflict(id) do update set public=true,file_size_limit=52428800,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Public can view PRNU media" on storage.objects;
create policy "Public can view PRNU media" on storage.objects for select using(bucket_id='prnu-media');
drop policy if exists "Admins can upload PRNU media" on storage.objects;
create policy "Admins can upload PRNU media" on storage.objects for insert to authenticated with check(bucket_id='prnu-media');
drop policy if exists "Admins can update PRNU media" on storage.objects;
create policy "Admins can update PRNU media" on storage.objects for update to authenticated using(bucket_id='prnu-media') with check(bucket_id='prnu-media');
drop policy if exists "Admins can delete PRNU media" on storage.objects;
create policy "Admins can delete PRNU media" on storage.objects for delete to authenticated using(bucket_id='prnu-media');