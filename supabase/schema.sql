-- FlowMaker owner-scoped database and private Storage setup.
-- Run in the Supabase SQL editor after creating the owner's Auth user.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_identity check (id = owner_id)
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  name text not null check (length(trim(name)) > 0),
  original_filename text not null,
  storage_bucket text not null,
  storage_path text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  media_type text not null check (media_type in ('image', 'video', 'audio', 'font')),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  duration double precision check (duration is null or duration >= 0),
  thumbnail_path text,
  tags text[] not null default '{}',
  favorite boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (storage_bucket, storage_path)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  song_asset_id uuid references public.media_assets(id) on delete set null,
  section_start double precision not null default 0 check (section_start >= 0),
  section_end double precision not null default 30 check (section_end >= section_start),
  selected_template_id text not null default 'minimal-center',
  template_settings jsonb not null default '{}'::jsonb,
  timeline_settings jsonb not null default '{}'::jsonb,
  export_settings jsonb not null default '{}'::jsonb,
  variation_settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.media_assets drop constraint if exists media_assets_project_id_fkey;
alter table public.media_assets add constraint media_assets_project_id_fkey foreign key (project_id) references public.projects(id) on delete set null;

create table if not exists public.project_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  media_asset_id uuid not null references public.media_assets(id) on delete cascade,
  sort_order integer not null default 0,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, media_asset_id)
);

create table if not exists public.saved_templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  description text,
  template_type text not null check (template_type in ('style', 'full')),
  thumbnail_asset_id uuid references public.media_assets(id) on delete set null,
  lyric_template_id text not null,
  template_settings jsonb not null default '{}'::jsonb,
  hook_settings jsonb not null default '{}'::jsonb,
  media_settings jsonb not null default '{}'::jsonb,
  transition_settings jsonb not null default '{}'::jsonb,
  export_settings jsonb not null default '{}'::jsonb,
  categories text[] not null default '{}',
  tags text[] not null default '{}',
  favorite boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.template_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid not null references public.saved_templates(id) on delete cascade,
  media_asset_id uuid not null references public.media_assets(id) on delete cascade,
  role text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (template_id, media_asset_id)
);

create table if not exists public.lyric_lines (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  text text not null default '',
  start_time double precision not null check (start_time >= 0),
  end_time double precision not null check (end_time >= start_time),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.timed_words (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  lyric_line_id uuid not null references public.lyric_lines(id) on delete cascade,
  text text not null default '',
  start_time double precision not null check (start_time >= 0),
  end_time double precision not null check (end_time >= start_time),
  confidence double precision check (confidence is null or (confidence >= 0 and confidence <= 1)),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.hooks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  name text,
  text text not null,
  start_time double precision not null default 0 check (start_time >= 0),
  end_time double precision not null default 5 check (end_time >= start_time),
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.project_variations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  seed text not null,
  variation_number integer not null check (variation_number between 1 and 20),
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, variation_number),
  unique (project_id, seed)
);

create index if not exists projects_owner_updated_idx on public.projects(owner_id, updated_at desc);
create index if not exists media_assets_owner_type_idx on public.media_assets(owner_id, media_type);
create index if not exists media_assets_owner_created_idx on public.media_assets(owner_id, created_at desc);
create index if not exists media_assets_tags_idx on public.media_assets using gin(tags);
create index if not exists project_assets_project_order_idx on public.project_assets(project_id, sort_order);
create index if not exists saved_templates_owner_updated_idx on public.saved_templates(owner_id, updated_at desc);
create index if not exists saved_templates_tags_idx on public.saved_templates using gin(tags);
create index if not exists template_assets_template_idx on public.template_assets(template_id, sort_order);
create index if not exists lyric_lines_project_order_idx on public.lyric_lines(project_id, sort_order);
create index if not exists timed_words_line_order_idx on public.timed_words(lyric_line_id, sort_order);
create index if not exists hooks_owner_project_idx on public.hooks(owner_id, project_id);
create index if not exists project_variations_project_idx on public.project_variations(project_id);

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles','projects','media_assets','project_assets','saved_templates','template_assets','lyric_lines','timed_words','hooks','project_variations']
  loop
    execute format('drop trigger if exists set_%I_updated_at on public.%I', table_name, table_name);
    execute format('create trigger set_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name, table_name);
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end $$;

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles','projects','media_assets','project_assets','saved_templates','template_assets','lyric_lines','timed_words','hooks','project_variations']
  loop
    execute format('drop policy if exists "owner select" on public.%I', table_name);
    execute format('drop policy if exists "owner insert" on public.%I', table_name);
    execute format('drop policy if exists "owner update" on public.%I', table_name);
    execute format('drop policy if exists "owner delete" on public.%I', table_name);
    execute format('create policy "owner select" on public.%I for select to authenticated using ((select auth.uid()) = owner_id)', table_name);
    execute format('create policy "owner insert" on public.%I for insert to authenticated with check ((select auth.uid()) = owner_id)', table_name);
    execute format('create policy "owner update" on public.%I for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id)', table_name);
    execute format('create policy "owner delete" on public.%I for delete to authenticated using ((select auth.uid()) = owner_id)', table_name);
  end loop;
end $$;

insert into storage.buckets (id, name, public)
values
  ('project-audio', 'project-audio', false),
  ('project-media', 'project-media', false),
  ('template-assets', 'template-assets', false),
  ('custom-fonts', 'custom-fonts', false),
  ('thumbnails', 'thumbnails', false),
  ('project-backups', 'project-backups', false)
on conflict (id) do update set public = false;

drop policy if exists "owner storage select" on storage.objects;
drop policy if exists "owner storage insert" on storage.objects;
drop policy if exists "owner storage update" on storage.objects;
drop policy if exists "owner storage delete" on storage.objects;

create policy "owner storage select" on storage.objects for select to authenticated
using (bucket_id in ('project-audio','project-media','template-assets','custom-fonts','thumbnails','project-backups') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner storage insert" on storage.objects for insert to authenticated
with check (bucket_id in ('project-audio','project-media','template-assets','custom-fonts','thumbnails','project-backups') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner storage update" on storage.objects for update to authenticated
using (bucket_id in ('project-audio','project-media','template-assets','custom-fonts','thumbnails','project-backups') and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id in ('project-audio','project-media','template-assets','custom-fonts','thumbnails','project-backups') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner storage delete" on storage.objects for delete to authenticated
using (bucket_id in ('project-audio','project-media','template-assets','custom-fonts','thumbnails','project-backups') and (storage.foldername(name))[1] = (select auth.uid())::text);
