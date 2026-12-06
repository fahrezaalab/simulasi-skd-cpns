-- =====================================================================
-- Tahap 2: Profil peserta & role
-- Tabel "users" memakai auth.users bawaan Supabase Auth (password di-hash
-- oleh Supabase). Data tambahan disimpan di public.profiles.
-- =====================================================================

create type public.user_role as enum ('peserta', 'admin');

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 3 and 100),
  role        public.user_role not null default 'peserta',
  is_active   boolean not null default true,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'Profil peserta/admin, 1:1 dengan auth.users.';

-- ---------------------------------------------------------------------
-- updated_at otomatis
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Buat profil otomatis saat user mendaftar.
-- Role SELALU 'peserta' (tidak diambil dari metadata yang dikirim client).
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := trim(coalesce(new.raw_user_meta_data ->> 'full_name', ''));
begin
  if char_length(v_name) < 3 then
    v_name := split_part(new.email, '@', 1);
  end if;
  if char_length(v_name) < 3 then
    v_name := 'Peserta';
  end if;

  insert into public.profiles (id, full_name)
  values (new.id, left(v_name, 100));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Helper role (security definer agar tidak rekursif terhadap RLS)
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin' and is_active
  );
$$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy "Peserta membaca profil sendiri"
on public.profiles for select
to authenticated
using (id = (select auth.uid()));

create policy "Admin membaca semua profil"
on public.profiles for select
to authenticated
using ((select public.is_admin()));

create policy "Peserta mengubah profil sendiri"
on public.profiles for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Admin mengubah semua profil"
on public.profiles for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Peserta hanya boleh mengubah kolom nama & avatar, bukan role/is_active.
-- (Admin mengubah role/is_active lewat server memakai service role di Tahap 8.)
revoke update on public.profiles from authenticated, anon;
grant update (full_name, avatar_url) on public.profiles to authenticated;

-- Tidak ada akses insert/delete langsung dari client.
revoke insert, delete on public.profiles from authenticated, anon;
