-- User Activity Table for Streaks
create table if not exists user_activity (
  user_id uuid references auth.users(id) on delete cascade primary key,
  last_active_date date not null,
  current_streak int default 0,
  max_streak int default 0,
  xp int default 0, -- Preparing for XP system
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
alter table user_activity enable row level security;

create policy "Users can read own activity"
  on user_activity for select
  using (auth.uid() = user_id);

create policy "Users can update own activity"
  on user_activity for update
  using (auth.uid() = user_id);

create policy "Users can insert own activity"
  on user_activity for insert
  with check (auth.uid() = user_id);
