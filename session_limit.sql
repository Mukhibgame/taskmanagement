-- =====================================================================
-- OPSIONAL: batas sesi 24 jam yang ditegakkan DI SERVER (bukan hanya di aplikasi)
-- Setelah 24 jam sejak login, database menolak semua akses data walau token
-- di browser dimodifikasi. Jalankan di SQL Editor setelah schema.sql.
-- Uji dulu dengan akun biasa. Jika data tidak bisa dimuat, jalankan bagian ROLLBACK di bawah.
-- =====================================================================
create or replace function public.session_fresh() returns boolean
language sql stable security definer set search_path = public, auth as $$
  select coalesce((
    select s.created_at > now() - interval '24 hours'
    from auth.sessions s
    where s.id = nullif(auth.jwt() ->> 'session_id', '')::uuid
  ), false)
$$;

do $$
declare t text;
begin
  foreach t in array array['tasks','todos','settings','log'] loop
    execute format('drop policy if exists %I on public.%I', t||'_select', t);
    execute format('drop policy if exists %I on public.%I', t||'_insert', t);
    execute format('drop policy if exists %I on public.%I', t||'_update', t);
    execute format('drop policy if exists %I on public.%I', t||'_delete', t);
    execute format('create policy %I on public.%I for select to authenticated using ((owner = auth.uid() or public.is_atasan()) and public.session_fresh())', t||'_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (owner = auth.uid() and not public.is_atasan() and public.session_fresh())', t||'_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (owner = auth.uid() and not public.is_atasan() and public.session_fresh()) with check (owner = auth.uid() and not public.is_atasan() and public.session_fresh())', t||'_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (owner = auth.uid() and not public.is_atasan() and public.session_fresh())', t||'_delete', t);
  end loop;
end $$;

-- ROLLBACK (kembali tanpa batas server): jalankan blok "do $$ ... end $$;" kebijakan RLS di schema.sql
-- (bagian 3), setelah menghapus kebijakan di atas dengan drop policy yang sama.
