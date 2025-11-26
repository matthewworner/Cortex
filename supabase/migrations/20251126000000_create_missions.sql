-- Create missions table for agent tasks
create table public.missions (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  title text not null,
  description text not null,
  status text not null default 'pending', -- pending, in_progress, completed, failed
  result text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint missions_pkey primary key (id)
);

-- Enable RLS
alter table public.missions enable row level security;

-- Create policies
create policy "Users can view their own missions"
  on public.missions for select
  using (auth.uid() = user_id);

create policy "Users can create their own missions"
  on public.missions for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own missions"
  on public.missions for update
  using (auth.uid() = user_id);

-- Create realtime publication
alter publication supabase_realtime add table public.missions;
