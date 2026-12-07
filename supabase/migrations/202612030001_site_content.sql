-- Public content is read-only. Writes require an allowlisted Supabase Auth user.
-- Never place a service-role key in browser code or a VITE_ variable.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

revoke all on table public.admin_users from anon, authenticated;
alter table public.admin_users enable row level security;

create or replace function public.has_admin_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.has_admin_access() from public;
grant execute on function public.has_admin_access() to authenticated;

create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  collection text not null check (collection in (
    'projects', 'skills', 'experience', 'education', 'apps', 'socials', 'resume', 'profile'
  )),
  slug text not null,
  title text not null,
  description text not null default '',
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (collection, slug),
  check (
    case collection
      when 'projects' then
        coalesce(jsonb_typeof(data->'category') = 'string', false)
        and coalesce(jsonb_typeof(data->'technologies') = 'array', false)
        and coalesce(data->>'repository' like 'https://%', false)
        and coalesce(jsonb_typeof(data->'featured') = 'boolean', false)
      when 'skills' then coalesce(jsonb_typeof(data->'items') = 'array', false)
      when 'apps' then
        coalesce(jsonb_typeof(data->'version') = 'string', false)
        and coalesce(data->>'file_path' like '/%' or data->>'file_path' like 'https://%', false)
        and coalesce(data->>'sha256' ~ '^[A-Fa-f0-9]{64}$', false)
        and coalesce(data->>'file_bytes' ~ '^[0-9]+$', false)
      when 'socials' then
        coalesce(data->>'url' like 'https://%', false)
        and coalesce(jsonb_typeof(data->'verified') = 'boolean', false)
      when 'resume' then
        coalesce(data->>'file_path' like '/%' or data->>'file_path' like 'https://%', false)
        and coalesce(jsonb_typeof(data->'file_name') = 'string', false)
      when 'profile' then
        coalesce(jsonb_typeof(data->'email') = 'string', false)
        and coalesce(jsonb_typeof(data->'phone') = 'string', false)
        and coalesce(jsonb_typeof(data->'location') = 'string', false)
      when 'education' then
        coalesce(jsonb_typeof(data->'period') = 'string', false)
        and coalesce(jsonb_typeof(data->'result') = 'string', false)
        and coalesce(jsonb_typeof(data->'place') = 'string', false)
      when 'experience' then
        coalesce(jsonb_typeof(data->'organization') = 'string', false)
        and coalesce(jsonb_typeof(data->'period') = 'string', false)
        and coalesce(jsonb_typeof(data->'arrangement') = 'string', false)
      else true
    end
  )
);

create index if not exists site_content_public_order_idx
  on public.site_content (collection, published, sort_order);

create or replace function public.touch_site_content_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_content_updated_at on public.site_content;
create trigger site_content_updated_at
  before update on public.site_content
  for each row execute function public.touch_site_content_updated_at();

alter table public.site_content enable row level security;
revoke all on table public.site_content from anon, authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;

drop policy if exists "Public reads published content" on public.site_content;
create policy "Public reads published content"
  on public.site_content for select to anon, authenticated
  using (published);

drop policy if exists "Admins read drafts" on public.site_content;
create policy "Admins read drafts"
  on public.site_content for select to authenticated
  using ((select public.has_admin_access()));

drop policy if exists "Admins insert content" on public.site_content;
create policy "Admins insert content"
  on public.site_content for insert to authenticated
  with check ((select public.has_admin_access()));

drop policy if exists "Admins update content" on public.site_content;
create policy "Admins update content"
  on public.site_content for update to authenticated
  using ((select public.has_admin_access()))
  with check ((select public.has_admin_access()));

drop policy if exists "Admins delete content" on public.site_content;
create policy "Admins delete content"
  on public.site_content for delete to authenticated
  using ((select public.has_admin_access()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'public-assets', 'public-assets', true, 26214400,
  array['application/vnd.android.package-archive', 'application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public URLs can be downloaded from this public bucket. Upload and mutation
-- still require an authenticated, allowlisted admin and a UID-prefixed path.
drop policy if exists "Admins upload public assets" on storage.objects;
create policy "Admins upload public assets"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'public-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.has_admin_access())
  );

drop policy if exists "Admins update public assets" on storage.objects;
create policy "Admins update public assets"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'public-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.has_admin_access())
  )
  with check (
    bucket_id = 'public-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.has_admin_access())
  );

drop policy if exists "Admins delete public assets" on storage.objects;
create policy "Admins delete public assets"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'public-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.has_admin_access())
  );
