-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create Profiles Table (extends default auth.users)
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  company_id text, -- Users with the same company_id can share data
  role text default 'member', -- 'admin' or 'member'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Projects Table
create table projects (
  id uuid default uuid_generate_v4() primary key,
  company_id text not null, -- Links project to a company group
  user_id uuid references auth.users(id), -- Creator
  
  -- Project Data Fields
  name text not null,
  province text,
  city text,
  capacity numeric,
  installation_type text,
  status text,
  business_model text,
  electricity_mode text,
  self_use_ratio numeric,
  electricity_discount numeric,
  
  -- JSONB fields for complex nested data
  equipment jsonb default '{}'::jsonb,
  cost_revenue jsonb default '{}'::jsonb,
  images jsonb default '[]'::jsonb,
  files jsonb default '[]'::jsonb,
  
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create Custom Prices Table (Knowledge Base)
create table custom_prices (
  id uuid default uuid_generate_v4() primary key,
  company_id text not null,
  
  brand text,
  power numeric,
  price_per_watt numeric,
  category text,
  installation_type text,
  
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Enable Row Level Security (RLS)
alter table profiles enable row level security;
alter table projects enable row level security;
alter table custom_prices enable row level security;

-- 5. RLS Policies

-- Profiles: Users can read profiles in the same company
create policy "Users can view own profile"
  on profiles for select
  using ( auth.uid() = id );

create policy "Users can update own profile"
  on profiles for update
  using ( auth.uid() = id );

-- Projects: Users can read/write projects where company_id matches their own
-- Note: We need a helper function to get current user's company_id to avoid infinite recursion or complex joins in policies
create or replace function get_my_company_id()
returns text as $$
  select company_id from profiles where id = auth.uid();
$$ language sql security definer;

create policy "Users can view team projects"
  on projects for select
  using ( company_id = get_my_company_id() );

create policy "Users can insert team projects"
  on projects for insert
  with check ( company_id = get_my_company_id() );

create policy "Users can update team projects"
  on projects for update
  using ( company_id = get_my_company_id() );

create policy "Users can delete team projects"
  on projects for delete
  using ( company_id = get_my_company_id() );

-- Custom Prices: Same logic
create policy "Users can view team prices"
  on custom_prices for select
  using ( company_id = get_my_company_id() );

create policy "Users can insert team prices"
  on custom_prices for insert
  with check ( company_id = get_my_company_id() );

create policy "Users can update team prices"
  on custom_prices for update
  using ( company_id = get_my_company_id() );

-- 6. Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, company_id)
  values (new.id, new.email, new.raw_user_meta_data->>'company_id');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
