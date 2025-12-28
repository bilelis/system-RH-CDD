-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create user_role enum type (only if it doesn't exist)
do $$ begin
  create type user_role as enum ('employee', 'secretary', 'manager', 'director', 'admin');
exception
  when duplicate_object then null;
end $$;

-- PROFILES: Linked to Supabase Auth (required for authentication)
create table if not exists profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  full_name text,
  role user_role default 'employee',
  created_at timestamp with time zone default now()
);

-- SALARIE: Employee data (matches your legacy 'salarie' table)
create table if not exists salarie (
  id uuid default uuid_generate_v4() primary key,
  sal_nom text not null,
  sal_prenom text not null,
  sal_adresse text,
  sal_tel text,
  sal_date_naissance date,
  sal_niveau_etude text,
  sal_specialite text,
  sal_service_rattachement text,
  sal_mission text,
  email text unique, -- Added for linking to auth
  created_at timestamp with time zone default now()
);

-- CONTRAT: Contract data (matches your legacy 'contrat' table)
create table if not exists contrat (
  id uuid default uuid_generate_v4() primary key,
  salarie_id uuid references salarie(id),
  contrat_date_debut date not null,
  contrat_date_fin date, -- Added end date
  contrat_duree text,
  contrat_salaire numeric,
  contrat_statut_signature boolean default false,
  contrat_type text default 'CDD',
  pdf_url text, -- Added for PDF storage
  created_at timestamp with time zone default now()
);

-- RENOUVELLEMENT: Renewal requests (matches your legacy 'renouvellement' table)
create table if not exists renouvellement (
  id uuid default uuid_generate_v4() primary key,
  salarie_id uuid references salarie(id),
  dem_renouvellement_id text unique,
  dem_date_souhaitee date,
  dem_motif text, -- Added reason field
  chef_avis text, -- Manager's opinion
  statut text default 'pending', -- pending, approved, refused
  created_at timestamp with time zone default now()
);

-- CHEF_SERVICE: Service managers (matches your legacy table)
create table if not exists chef_service (
  id uuid default uuid_generate_v4() primary key,
  chef_nom text not null,
  chef_prenom text not null,
  chef_adresse text,
  chef_email text unique, -- Added for linking to auth
  created_at timestamp with time zone default now()
);

-- DIRECTEUR_SRH: HR Directors (matches your legacy table)
create table if not exists directeur_srh (
  id uuid default uuid_generate_v4() primary key,
  dir_nom text not null,
  dir_prenom text not null,
  dir_date_naissance date,
  dir_adresse text,
  dir_tel text,
  dir_email text unique, -- Added for linking to auth
  created_at timestamp with time zone default now()
);

-- ADMINISTRATEUR: System administrators (matches your legacy table)
create table if not exists administrateur (
  id uuid default uuid_generate_v4() primary key,
  adm_login text not null unique,
  adm_email text unique, -- Added for linking to auth
  created_at timestamp with time zone default now()
  -- Note: Password is handled by Supabase Auth, not stored here
);

-- SESSION: User sessions (matches your legacy table)
create table if not exists session (
  id uuid default uuid_generate_v4() primary key,
  session_id text not null unique,
  salarie_id uuid references salarie(id),
  last_login timestamp with time zone default now()
);

-- RLS POLICIES ------------------------------------------------

-- Enable RLS
alter table profiles enable row level security;
alter table salarie enable row level security;
alter table contrat enable row level security;
alter table renouvellement enable row level security;
alter table chef_service enable row level security;
alter table directeur_srh enable row level security;
alter table administrateur enable row level security;

-- PROFILES Policies
create policy "Public profiles are viewable by everyone" on profiles
  for select using (true);

create policy "Users can insert their own profile" on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- SALARIE Policies
create policy "HR staff can view all salaries" on salarie
  for select using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role in ('secretary', 'manager', 'director', 'admin')
    )
  );

create policy "Salaries can view own record" on salarie
  for select using (
    email = auth.email()
  );

create policy "HR staff can insert salaries" on salarie
  for insert with check (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role in ('secretary', 'manager', 'director', 'admin')
    )
  );

create policy "HR staff can update salaries" on salarie
  for update using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role in ('secretary', 'manager', 'director', 'admin')
    )
  );

-- CONTRAT Policies
create policy "HR staff can view all contrats" on contrat
  for select using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role in ('secretary', 'manager', 'director', 'admin')
    )
  );

create policy "Salaries can view own contrats" on contrat
  for select using (
    exists (
      select 1 from salarie
      where salarie.id = contrat.salarie_id
      and salarie.email = auth.email()
    )
  );

create policy "HR staff can manage contrats" on contrat
  for all using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role in ('secretary', 'manager', 'director', 'admin')
    )
  );

-- RENOUVELLEMENT Policies
create policy "HR staff can view all renouvellements" on renouvellement
  for select using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role in ('secretary', 'manager', 'director', 'admin')
    )
  );

create policy "Salaries can view own renouvellements" on renouvellement
  for select using (
    exists (
      select 1 from salarie
      where salarie.id = renouvellement.salarie_id
      and salarie.email = auth.email()
    )
  );

create policy "Salaries can create renouvellements" on renouvellement
  for insert with check (
    exists (
      select 1 from salarie
      where salarie.id = renouvellement.salarie_id
      and salarie.email = auth.email()
    )
  );

create policy "HR staff can update renouvellements" on renouvellement
  for update using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role in ('secretary', 'manager', 'director', 'admin')
    )
  );

-- CHEF_SERVICE, DIRECTEUR_SRH, ADMINISTRATEUR Policies
create policy "Authenticated users can view chef_service" on chef_service
  for select using (auth.role() = 'authenticated');

create policy "Authenticated users can view directeur_srh" on directeur_srh
  for select using (auth.role() = 'authenticated');

create policy "Admins can view administrateur" on administrateur
  for select using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );

-- SESSION Policies
create policy "Users can view own sessions" on session
  for select using (
    exists (
      select 1 from salarie
      where salarie.id = session.salarie_id
      and salarie.email = auth.email()
    )
  );

create policy "Admins can view all sessions" on session
  for select using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );

-- STORAGE -----------------------------------------------------
insert into storage.buckets (id, name, public) 
values ('contracts', 'contracts', true)
on conflict (id) do nothing;

create policy "Contract Access" on storage.objects
  for select using ( bucket_id = 'contracts' );

create policy "HR Upload Contracts" on storage.objects
  for insert with check (
    bucket_id = 'contracts' 
    and auth.role() = 'authenticated'
  );

-- TRIGGERS ----------------------------------------------------
create or replace function public.handle_new_user()
returns trigger 
language plpgsql 
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name',
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'employee')
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- VIEWS for backward compatibility (optional) ----------------
-- Create views with English names that map to French table names
-- Using SECURITY INVOKER to respect the querying user's permissions
create or replace view employees 
with (security_invoker = true)
as select * from salarie;

create or replace view contracts 
with (security_invoker = true)
as select * from contrat;

create or replace view renewals 
with (security_invoker = true)
as select * from renouvellement;
