-- =========================================================================
-- NegoLinks Mining & Mineral Resources ERP — Supabase schema
-- Run this in the Supabase SQL editor of your project.
-- Multi-company / multi-site architecture with Row Level Security.
-- =========================================================================

create extension if not exists "uuid-ossp";

-- Organizations (multi-company)
create table if not exists organizations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  short_name text,
  registration text,
  currency text default 'NGN',
  timezone text default 'Africa/Lagos',
  settings jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Sites / branches (multi-branch, multi-mine)
create table if not exists sites (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  name text not null,
  location text,
  created_at timestamptz default now()
);

-- Profiles bridge Supabase auth users to organizations and roles
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid references organizations(id),
  full_name text,
  role text not null default 'viewer'
    check (role in ('super_admin','admin','manager','operator','viewer')),
  created_at timestamptz default now()
);

-- Generic module records: one flexible table per deployment keeps the schema
-- aligned with the data-driven module registry in the frontend.
create table if not exists module_records (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  site_id uuid references sites(id),
  module_id text not null,           -- e.g. 'exploration', 'fleet', 'finance'
  data jsonb not null default '{}'::jsonb,
  is_demo boolean not null default false,
  deleted_at timestamptz,            -- soft delete
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_records_org_module on module_records (organization_id, module_id) where deleted_at is null;
create index if not exists idx_records_demo on module_records (organization_id, is_demo);

-- Audit trail
create table if not exists audit_log (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  actor uuid references profiles(id),
  action text not null,
  detail text,
  created_at timestamptz default now()
);

-- AI provider settings (per organization; keys stored server-side only)
create table if not exists ai_settings (
  organization_id uuid primary key references organizations(id) on delete cascade,
  active_provider text not null default 'groq',
  providers jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now()
);

-- ------------------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------------------
alter table organizations enable row level security;
alter table sites enable row level security;
alter table profiles enable row level security;
alter table module_records enable row level security;
alter table audit_log enable row level security;
alter table ai_settings enable row level security;

create or replace function current_org() returns uuid
language sql stable as $$
  select organization_id from profiles where id = auth.uid()
$$;

create or replace function current_role_() returns text
language sql stable as $$
  select role from profiles where id = auth.uid()
$$;

-- Members can read their own organization's rows
create policy org_read on organizations for select using (id = current_org());
create policy sites_rw on sites for all using (organization_id = current_org());
create policy profiles_self on profiles for select using (organization_id = current_org());

create policy records_read on module_records for select
  using (organization_id = current_org() and deleted_at is null);
create policy records_write on module_records for insert
  with check (organization_id = current_org() and current_role_() in ('super_admin','admin','manager','operator'));
create policy records_update on module_records for update
  using (organization_id = current_org() and current_role_() in ('super_admin','admin','manager','operator'));

create policy audit_read on audit_log for select using (organization_id = current_org());
create policy audit_insert on audit_log for insert with check (organization_id = current_org());

-- Only super_admin can manage AI settings and demo data
create policy ai_read on ai_settings for select using (organization_id = current_org());
create policy ai_write on ai_settings for all
  using (organization_id = current_org() and current_role_() = 'super_admin');

-- Demo data purge helper (super_admin only, via RPC)
create or replace function delete_demo_data() returns void
language plpgsql security definer as $$
begin
  if current_role_() <> 'super_admin' then
    raise exception 'Only super_admin can delete demo data';
  end if;
  delete from module_records where organization_id = current_org() and is_demo = true;
  insert into audit_log (organization_id, actor, action, detail)
  values (current_org(), auth.uid(), 'Demo data deleted', 'All demo records removed');
end;
$$;
