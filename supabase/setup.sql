-- Run once in a NEW Supabase project's SQL editor. No service-role key is needed.
begin;
create table public.garments (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (category in ('Camisas','Poleras','Pantalones','Shorts','Vestidos','Abrigos','Zapatos','Accesorios')),
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  formality text not null check (formality in ('casual','versátil','elegante')),
  audience text not null check (audience in ('Todos','Mujer','Hombre')),
  available boolean not null default true,
  image_path text not null check (image_path = user_id::text || '/' || id::text || '.jpg'),
  created_at timestamptz not null default now()
);
create index garments_user_id_idx on public.garments(user_id);
alter table public.garments enable row level security;
create policy "Read own garments" on public.garments for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own garments" on public.garments for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own garments" on public.garments for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own garments" on public.garments for delete to authenticated using ((select auth.uid()) = user_id);
create table public.looks (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  explanation text not null check (char_length(explanation) <= 600),
  garment_ids uuid[] not null check (cardinality(garment_ids) between 1 and 6),
  occasion text not null check (char_length(occasion) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index looks_user_id_idx on public.looks(user_id);
alter table public.looks enable row level security;
create policy "Read own looks" on public.looks for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own looks" on public.looks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Delete own looks" on public.looks for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.garments,public.looks from anon;
grant select,insert,update,delete on public.garments to authenticated;
grant select,insert,delete on public.looks to authenticated;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('garments','garments',false,5242880,array['image/jpeg']);
create policy "Read own photos" on storage.objects for select to authenticated using (bucket_id='garments' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Upload own photos" on storage.objects for insert to authenticated with check (bucket_id='garments' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Delete own photos" on storage.objects for delete to authenticated using (bucket_id='garments' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
