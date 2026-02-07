-- 1. Profiles Table (Users)
create table profiles (
  id uuid references auth.users not null,
  email text,
  full_name text,
  avatar_url text,
  updated_at timestamp with time zone,
  
  primary key (id),
  constraint username_length check (char_length(full_name) >= 3)
);

-- Enable Row Level Security (RLS)
alter table profiles enable row level security;

-- Policies for Profiles
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update their own profile."
  on profiles for update
  using ( auth.uid() = id );

-- 2. Gameplans Table
create table gameplans (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  title text not null default 'My Gameplan',
  nodes jsonb not null default '[]'::jsonb,
  edges jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table gameplans enable row level security;

-- Policies for Gameplans
create policy "Users can create their own gameplans."
  on gameplans for insert
  with check ( auth.uid() = user_id );

create policy "Users can view their own gameplans."
  on gameplans for select
  using ( auth.uid() = user_id );

create policy "Users can update their own gameplans."
  on gameplans for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own gameplans."
  on gameplans for delete
  using ( auth.uid() = user_id );
