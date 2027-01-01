-- Aura Mobile Solutions — Versioned Migration 0001
-- Complete RLS-enforced schema covering auth profiles, server-controlled roles,
-- reference plans, idempotent payment events, separated append-only ledger,
-- custodian-sourced portfolio snapshots, task caps, referral eligibility,
-- auditable withdrawal requests, and privileged audit logs.
--
-- IMPORTANT: Run ONLY on your own dev/test Supabase project first.
-- Financial writes remain disabled until compliance approval is documented.

create extension if not exists "pgcrypto";

-- 1. Reference membership plans (read-only to clients; NO fixed daily earnings column!)
create table if not exists public.plans (
  id text primary key check (id in ('basic', 'plus', 'premium', 'growth', 'elite')),
  display_name text not null,
  reference_contribution_ngn integer not null check (reference_contribution_ngn > 0),
  investment_theme text not null,
  ticker text not null,
  performance_status text not null default 'unavailable_pending_verified_source',
  is_active_for_checkout boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.plans enable row level security;

create policy "Public can read reference plans"
  on public.plans
  for select
  to anon, authenticated
  using (true);

-- Seed reference plan amounts only (checkout disabled by default).
insert into public.plans (id, display_name, reference_contribution_ngn, investment_theme, ticker)
values
  ('basic', 'Basic', 5000, 'Dangote Cement', 'DANGCEM'),
  ('plus', 'Plus', 10000, 'MTN Nigeria', 'MTNN'),
  ('premium', 'Premium', 20000, 'Airtel Africa', 'AIRTELAFRI'),
  ('growth', 'Growth', 50000, 'Tesla', 'TSLA'),
  ('elite', 'Elite', 100000, 'Dangote IPO', 'IPO REF')
on conflict (id) do nothing;

-- 2. User profiles (non-sensitive contact fields only; never bank passwords, PINs, or roles)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  phone text not null default '' check (char_length(phone) <= 32),
  country text not null default 'Nigeria' check (char_length(country) <= 64),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read own profile"
  on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Users can update own allowed profile fields"
  on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- 3. Server-controlled role assignments (NO client write policies)
create table if not exists public.role_assignments (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('member', 'owner_verified')),
  granted_at timestamptz not null default now(),
  granted_by text not null
);

alter table public.role_assignments enable row level security;

create policy "Users can read own role only"
  on public.role_assignments for select to authenticated using (auth.uid() = user_id);

-- 4. Raw idempotent payment events (server-only writes; separated from ledger!)
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  plan_id text not null references public.plans (id),
  provider text not null check (provider in ('paystack_test', 'paystack_live')),
  status text not null check (status in ('initialized', 'verified_success', 'failed', 'ignored_duplicate')),
  amount_kobo bigint not null check (amount_kobo > 0),
  currency text not null default 'NGN' check (currency = 'NGN'),
  webhook_verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.payment_events enable row level security;

create policy "Users can read own payment events"
  on public.payment_events for select to authenticated using (auth.uid() = user_id);

-- 5. Append-only settled ledger entries (server-only writes; NO client balance updates!)
create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  entry_type text not null check (entry_type in ('contribution_settled', 'fee', 'realized_adjustment', 'withdrawal_debit', 'referral_credit_approved')),
  amount_ngn numeric(14, 2) not null,
  source_reference text not null unique,
  settled boolean not null default false,
  note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.ledger_entries enable row level security;

create policy "Users can read own ledger entries"
  on public.ledger_entries for select to authenticated using (auth.uid() = user_id);

-- 6. Verified custodian portfolio snapshots (distinguishes realized, unrealized, fees, pending)
create table if not exists public.portfolio_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  source_name text not null,
  realized_performance_ngn numeric(14, 2),
  unrealized_market_value_ngn numeric(14, 2),
  fees_ngn numeric(14, 2),
  pending_items_ngn numeric(14, 2) not null default 0,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.portfolio_snapshots enable row level security;

create policy "Users can read own portfolio snapshots"
  on public.portfolio_snapshots for select to authenticated using (auth.uid() = user_id);

-- 7. Daily task completions (max 5 slots per WAT date; no automatic cash credits)
create table if not exists public.task_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  wat_date date not null,
  slot_id smallint not null check (slot_id between 1 and 5),
  completion_type text not null check (completion_type in ('educational_quiz', 'ad_placeholder_inactive')),
  cash_credit_ngn numeric(14, 2) not null default 0 check (cash_credit_ngn = 0),
  completed_at timestamptz not null default now(),
  unique (user_id, wat_date, slot_id)
);

alter table public.task_completions enable row level security;

create policy "Users can read own task completions"
  on public.task_completions for select to authenticated using (auth.uid() = user_id);

-- 8. Referrals (self-referral & duplicate prevention; server-only eligibility decisions)
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users (id) on delete restrict,
  referred_id uuid not null unique references auth.users (id) on delete restrict,
  status text not null default 'pending_verification' check (status in ('pending_verification', 'ineligible', 'eligible_payout_disabled')),
  source_payment_reference text unique,
  created_at timestamptz not null default now(),
  check (referrer_id <> referred_id)
);

alter table public.referrals enable row level security;

create policy "Users can read own referrals"
  on public.referrals for select to authenticated using (auth.uid() = referrer_id);

-- 9. Auditable withdrawal requests (1 per window; server-enforced balance & approval rules)
create table if not exists public.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  window_key text not null,
  requested_amount_ngn numeric(14, 2) not null check (requested_amount_ngn > 0 and requested_amount_ngn <= 2000),
  status text not null default 'pending_review' check (status in ('pending_review', 'approved_payout_disabled', 'rejected', 'cancelled')),
  review_note text,
  created_at timestamptz not null default now(),
  unique (user_id, window_key)
);

alter table public.withdrawal_requests enable row level security;

create policy "Users can read own withdrawal requests"
  on public.withdrawal_requests for select to authenticated using (auth.uid() = user_id);

-- 10. Privileged audit log (append-only from server-side trusted service)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Only verified owners can read audit logs"
  on public.audit_logs
  for select
  to authenticated
  using (
    exists (
      select 1 from public.role_assignments ra
      where ra.user_id = auth.uid()
        and ra.role = 'owner_verified'
    )
  );
