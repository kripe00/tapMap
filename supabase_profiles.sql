-- Create Profiles Table
create table if not exists profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  weight_class text, -- e.g. "Rooster", "Light", "Ultra Heavy"
  height text,       -- e.g. "180cm"
  style text,        -- e.g. "Guard Player", "Wrestler"
  skill_level text,  -- e.g. "White Belt", "Purple Belt"
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update their own profile."
  on profiles for update
  using ( auth.uid() = id );
