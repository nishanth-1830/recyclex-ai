-- RecycleX Script 1: Tables

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.waste_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  image_url text,
  item_name text not null,
  material_type text,
  category text not null check (category in (
    'Plastic', 'Paper', 'Glass', 'Metal', 'Organic',
    'Electronic waste', 'Textile', 'Other', 'Unknown'
  )),
  recyclable_status text not null check (recyclable_status in (
    'Recyclable', 'Non-recyclable',
    'Depends on local recycling facilities', 'Unknown'
  )),
  recycling_instructions text,
  disposal_instructions text,
  environmental_recommendation text,
  confidence_level text,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'New conversation',
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_waste_scans_user_created
  on public.waste_scans (user_id, created_at desc);
create index if not exists idx_chat_conversations_user_created
  on public.chat_conversations (user_id, created_at desc);
create index if not exists idx_chat_messages_conversation_created
  on public.chat_messages (conversation_id, created_at);