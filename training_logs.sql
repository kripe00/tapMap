-- Create Training Logs Table
create table if not exists training_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  duration_minutes int default 0,
  notes text,
  type text check (type in ('gi', 'nogi', 'wrestling', 'judo', 'conditioning', 'other')) default 'gi',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table training_logs enable row level security;

-- Policies
create policy "Users can view own logs"
  on training_logs for select
  using (auth.uid() = user_id);

create policy "Users can insert own logs"
  on training_logs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own logs"
  on training_logs for update
  using (auth.uid() = user_id);

create policy "Users can delete own logs"
  on training_logs for delete
  using (auth.uid() = user_id);
