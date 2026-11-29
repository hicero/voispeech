-- Site settings + promo codes + payment-ledger placeholders (P1-8, P1-9, P0-6).
-- All operator-only RLS. Payment tables are READ-ONLY record views:
-- no charge / billing-key / refund execution is implemented anywhere.
begin;

-- P1-8: homepage notice / external links editable without redeploy.
create table if not exists public.voispeech_site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now(),
  updated_by text not null default ''
);

alter table public.voispeech_site_settings enable row level security;

drop policy if exists "voispeech_site_settings_read" on public.voispeech_site_settings;
create policy "voispeech_site_settings_read"
  on public.voispeech_site_settings for select
  using (true);

drop policy if exists "voispeech_site_settings_write" on public.voispeech_site_settings;
create policy "voispeech_site_settings_write"
  on public.voispeech_site_settings for all
  using (public.voispeech_is_admin())
  with check (public.voispeech_is_admin());

insert into public.voispeech_site_settings (key, value) values
  ('contact_url', ''),
  ('oneday_frip_url', ''),
  ('oneday_somssidang_url', ''),
  ('oneday_danggeun_url', ''),
  ('trial_notice', '')
on conflict (key) do nothing;

-- P1-9: promo codes (free-trial extensions).
create table if not exists public.voispeech_promo_codes (
  id bigint generated always as identity primary key,
  code text not null unique,
  period_days int not null default 7,
  max_uses int,
  used_count int not null default 0,
  active boolean not null default true,
  note text not null default '',
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

alter table public.voispeech_promo_codes enable row level security;

drop policy if exists "voispeech_promo_admin" on public.voispeech_promo_codes;
create policy "voispeech_promo_admin"
  on public.voispeech_promo_codes for all
  using (public.voispeech_is_admin())
  with check (public.voispeech_is_admin());

create table if not exists public.voispeech_promo_redemptions (
  id bigint generated always as identity primary key,
  code_id bigint not null references public.voispeech_promo_codes (id) on delete cascade,
  user_id uuid not null,
  redeemed_at timestamptz not null default now()
);

alter table public.voispeech_promo_redemptions enable row level security;

drop policy if exists "voispeech_promo_red_admin" on public.voispeech_promo_redemptions;
create policy "voispeech_promo_red_admin"
  on public.voispeech_promo_redemptions for select
  using (public.voispeech_is_admin());

-- P0-6: read-only ledger placeholders. Rows are written only by a future
-- trusted backend; the admin console only SELECTs (empty state until then).
create table if not exists public.voispeech_payment_records (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid,
  email text not null default '',
  order_id text not null default '',
  amount_krw int not null default 0,
  status text not null default 'pending',
  method text not null default '',
  receipt_url text not null default '',
  note text not null default ''
);

alter table public.voispeech_payment_records enable row level security;

drop policy if exists "voispeech_payments_admin_select" on public.voispeech_payment_records;
create policy "voispeech_payments_admin_select"
  on public.voispeech_payment_records for select
  using (public.voispeech_is_admin());

commit;
