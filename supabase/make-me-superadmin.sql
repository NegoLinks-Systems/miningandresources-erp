-- =========================================================================
-- NegoLinks Mining ERP — make yourself Super Admin
--
-- HOW TO USE
--   1. In Supabase: Authentication -> Users -> Add user.
--      Enter your email and a password. Tick "Auto Confirm User".
--   2. Change the email on the line marked CHANGE THIS below to that email.
--   3. Open the SQL Editor, paste this whole file, and press Run.
--   4. Sign in at https://mining.negolinks.com with that email and password.
--
-- Safe to run more than once.
-- =========================================================================

-- Step 1 — auto-create a profile whenever a new auth user signs up.
-- Without this, new users can authenticate but have no role, and the app
-- will refuse the sign-in with "This account has no profile yet".
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, organization_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'viewer',                                   -- new users start with no privileges
    (select id from public.organizations order by created_at limit 1)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Step 2 — create your organization if you don't have one yet.
insert into public.organizations (name, short_name, currency, timezone)
select 'Your Organization Name', 'YourOrg', 'NGN', 'Africa/Lagos'
where not exists (select 1 from public.organizations);

-- Step 3 — promote your account to Super Admin and attach it to the org.
do $$
declare
  target_email text := 'nego714@gmail.com';   -- <<< CHANGE THIS to your email
  target_id uuid;
  org_id uuid;
begin
  select id into target_id from auth.users where lower(email) = lower(target_email);
  if target_id is null then
    raise exception 'No auth user found for %. Create the user first: Authentication -> Users -> Add user.', target_email;
  end if;

  select id into org_id from public.organizations order by created_at limit 1;

  insert into public.profiles (id, full_name, role, organization_id)
  values (target_id, 'Engr. Nego Ojobo', 'super_admin', org_id)
  on conflict (id) do update
    set role = 'super_admin',
        organization_id = excluded.organization_id,
        full_name = coalesce(public.profiles.full_name, excluded.full_name);

  raise notice 'Super Admin set for % (user %, org %)', target_email, target_id, org_id;
end $$;

-- Step 4 — confirm it worked. You should see one row with role = super_admin.
select u.email, p.full_name, p.role, o.name as organization
from public.profiles p
join auth.users u on u.id = p.id
left join public.organizations o on o.id = p.organization_id
order by p.created_at;
