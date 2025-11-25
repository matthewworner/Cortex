-- Spec Assistant Database Schema
-- Run this in Supabase SQL Editor

-- 1. Users table (extends auth.users)
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.users enable row level security;

create policy "Users can view own profile"
  on public.users for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update using (auth.uid() = id);

-- 2. Conversations table
create table public.conversations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  title text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.conversations enable row level security;

create policy "Users can view own conversations"
  on public.conversations for select using (auth.uid() = user_id);

create policy "Users can create conversations"
  on public.conversations for insert with check (auth.uid() = user_id);

create policy "Users can update own conversations"
  on public.conversations for update using (auth.uid() = user_id);

create policy "Users can delete own conversations"
  on public.conversations for delete using (auth.uid() = user_id);

-- 3. Messages table
create table public.messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  role text check (role in ('user', 'assistant', 'system')) not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.messages enable row level security;

create policy "Users can view messages in own conversations"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations
      where conversations.id = messages.conversation_id
      and conversations.user_id = auth.uid()
    )
  );

create policy "Users can create messages in own conversations"
  on public.messages for insert
  with check (
    exists (
      select 1 from public.conversations
      where conversations.id = messages.conversation_id
      and conversations.user_id = auth.uid()
    )
  );

-- 4. App Connections table
create table public.app_connections (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  app_type text check (app_type in ('apple_mail', 'apple_calendar', 'icloud_drive', 'bear', 'safari', 'chrome')) not null,
  status text check (status in ('connected', 'disconnected', 'error')) default 'connected' not null,
  access_token text,
  refresh_token text,
  token_expires_at timestamp with time zone,
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  unique(user_id, app_type)
);

alter table public.app_connections enable row level security;

create policy "Users can view own connections"
  on public.app_connections for select using (auth.uid() = user_id);

create policy "Users can create connections"
  on public.app_connections for insert with check (auth.uid() = user_id);

create policy "Users can update own connections"
  on public.app_connections for update using (auth.uid() = user_id);

create policy "Users can delete own connections"
  on public.app_connections for delete using (auth.uid() = user_id);

-- 5. App Data Cache table
create table public.app_data_cache (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  app_type text not null,
  data_type text not null,
  external_id text,
  data jsonb not null,
  cached_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone,
  
  unique(user_id, app_type, external_id)
);

create index app_data_cache_user_app_idx on public.app_data_cache(user_id, app_type);
create index app_data_cache_expires_idx on public.app_data_cache(expires_at);

alter table public.app_data_cache enable row level security;

create policy "Users can view own cached data"
  on public.app_data_cache for select using (auth.uid() = user_id);

create policy "Service role can manage cache"
  on public.app_data_cache for all
  using (auth.jwt()->>'role' = 'service_role');
