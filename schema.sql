-- =====================================================================
-- Rekap Kas & Bank - skema Supabase
-- Jalankan SEKALI di: Supabase > SQL Editor > New query > Run
-- Model: staf hanya melihat & mengubah catatannya sendiri.
--        atasan bisa MELIHAT catatan semua staf, tetapi tidak bisa mengubah.
-- =====================================================================

-- 1) Profil pengguna (username, nama tampilan, peran)
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  username     text unique not null,
  display_name text,
  role         text not null default 'staf' check (role in ('staf','atasan'))
);

create or replace function public.is_atasan() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'atasan')
$$;

-- Profil dibuat otomatis saat admin menambah user di dashboard.
-- username = bagian sebelum @ pada email internal (mis. budi@kas.local -> budi)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name)
  values (new.id, split_part(new.email, '@', 1),
          coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) Data aplikasi (semua punya kolom owner = pemilik catatan)
create table public.tasks (          -- catatan Kas & Bank per rekening-bulan
  owner   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id      text not null,
  account text not null,
  year    int  not null,
  month   int  not null check (month between 0 and 11),
  status  text not null default 'belum' check (status in ('belum','proses','selesai')),
  note    text not null default '',
  pending int[] not null default '{}',
  done    int[] not null default '{}',
  updated bigint,
  primary key (owner, id)
);

create table public.todos (          -- Tugas Lain
  owner   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id      text not null,
  title   text not null,
  cat     text default '',
  due     text default '',
  acct    text default '',
  mon     int  default -1,
  yr      int,
  items   jsonb not null default '[]',
  note    text default '',
  done    boolean default false,
  created bigint,
  primary key (owner, id)
);

create table public.settings (       -- pengaturan per pengguna (daftar rekening)
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key   text not null,
  value jsonb not null,
  primary key (owner, key)
);

create table public.log (            -- riwayat perubahan
  owner   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id      text not null,
  at      bigint not null,
  by_name text,
  body    text,
  primary key (owner, id)
);
create index log_owner_at on public.log (owner, at desc);

-- 3) Keamanan tingkat baris (RLS)
alter table public.profiles enable row level security;
alter table public.tasks    enable row level security;
alter table public.todos    enable row level security;
alter table public.settings enable row level security;
alter table public.log      enable row level security;

-- profil: lihat milik sendiri; atasan melihat semua. Tidak ada yang bisa mengubah lewat aplikasi.
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_atasan());

do $$
declare t text;
begin
  foreach t in array array['tasks','todos','settings','log'] loop
    execute format('create policy %I on public.%I for select to authenticated using (owner = auth.uid() or public.is_atasan())', t||'_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (owner = auth.uid() and not public.is_atasan())', t||'_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (owner = auth.uid() and not public.is_atasan()) with check (owner = auth.uid() and not public.is_atasan())', t||'_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (owner = auth.uid() and not public.is_atasan())', t||'_delete', t);
  end loop;
end $$;

revoke all on public.profiles, public.tasks, public.todos, public.settings, public.log from anon;

-- 4) Sinkron langsung antar perangkat
alter publication supabase_realtime add table public.tasks, public.todos, public.settings, public.log;
