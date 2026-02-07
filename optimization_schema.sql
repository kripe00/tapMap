-- 1. Cached Suggestions
create table if not exists cached_suggestions (
  position_name text primary key,
  suggestions_json jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS: Only server logic usually accesses this, but if exposed:
alter table cached_suggestions enable row level security;
create policy "Read access for cache" on cached_suggestions for select using (true);

-- 2. User Usage (Rate Limiting)
create table if not exists user_usage (
  user_id uuid references auth.users on delete cascade not null,
  date_logged date default CURRENT_DATE not null,
  request_count int default 1 not null,
  primary key (user_id, date_logged)
);

-- RLS
alter table user_usage enable row level security;
create policy "Users manage own usage logs" 
  on user_usage 
  for all 
  using (auth.uid() = user_id) 
  with check (auth.uid() = user_id);
