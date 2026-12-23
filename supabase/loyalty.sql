-- CHEATCODE OG loyalty. Run once in Supabase SQL editor.
-- Access is server-only through Vercel API routes using the service role key.
-- Row level security stays on with no public policies, so browsers cannot
-- read or write these tables directly.

create table if not exists public.loyalty_members (
  id uuid primary key default gen_random_uuid(),
  member_code text unique not null,
  name text not null,
  phone text unique not null,
  created_at timestamptz default now()
);

create table if not exists public.loyalty_stamps (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.loyalty_members(id) on delete cascade,
  order_number text unique not null,
  status text not null default 'active' check (status in ('active', 'redeemed')),
  created_at timestamptz default now(),
  redeemed_at timestamptz
);

create index if not exists loyalty_stamps_member_idx
  on public.loyalty_stamps(member_id, status, created_at);

alter table public.loyalty_members enable row level security;
alter table public.loyalty_stamps enable row level security;

create table if not exists public.loyalty_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.loyalty_members(id) on delete cascade,
  endpoint text unique not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz default now()
);

create index if not exists loyalty_push_member_idx
  on public.loyalty_push_subscriptions(member_id);

alter table public.loyalty_push_subscriptions enable row level security;
