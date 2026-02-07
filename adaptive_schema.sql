-- 1. Add ai_context to profiles
alter table profiles 
add column if not exists ai_context jsonb default '{}'::jsonb;

-- 2. Create suggestion_feedback table
create type feedback_type as enum ('accepted', 'rejected');

create table if not exists suggestion_feedback (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  suggested_technique_name text not null,
  suggested_technique_type text not null,
  feedback feedback_type not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS
alter table suggestion_feedback enable row level security;

create policy "Users can insert their own feedback."
  on suggestion_feedback for insert
  with check ( auth.uid() = user_id );

create policy "Users can view their own feedback."
  on suggestion_feedback for select
  using ( auth.uid() = user_id );
