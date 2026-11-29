-- Admin audit log for subscription changes (P0-2).
-- Operator-only: select/insert via voispeech_is_admin() gate.
begin;

create table if not exists public.voispeech_admin_audit_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  operator_email text not null default '',
  target_user_id uuid not null,
  target_email text not null default '',
  action text not null,
  before_status text,
  after_status text,
  period_days int,
  expires_at timestamptz,
  reason text not null default ''
);

alter table public.voispeech_admin_audit_logs enable row level security;

drop policy if exists "voispeech_admin_audit_select" on public.voispeech_admin_audit_logs;
create policy "voispeech_admin_audit_select"
  on public.voispeech_admin_audit_logs for select
  using (public.voispeech_is_admin());

drop policy if exists "voispeech_admin_audit_insert" on public.voispeech_admin_audit_logs;
create policy "voispeech_admin_audit_insert"
  on public.voispeech_admin_audit_logs for insert
  with check (public.voispeech_is_admin());

drop policy if exists "voispeech_admin_audit_delete" on public.voispeech_admin_audit_logs;
create policy "voispeech_admin_audit_delete"
  on public.voispeech_admin_audit_logs for delete
  using (false);

-- Extend the admin subscription RPC: optional reason + explicit expiry.
-- Old 2..3-arg calls keep working (new params have defaults).
create or replace function public.voispeech_admin_set_subscription(
  p_user_id uuid,
  p_status text,
  p_period_days int default 30,
  p_reason text default '',
  p_expires_at timestamptz default null
)
returns public.voispeech_subscriptions
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.voispeech_subscriptions;
  days int := greatest(coalesce(p_period_days, 30), 1);
  prev_status text;
begin
  if not public.voispeech_is_admin() then
    raise exception 'not authorized';
  end if;

  if p_user_id is null then
    raise exception 'user id required';
  end if;

  if p_status not in ('inactive', 'active', 'past_due', 'expired', 'revoked') then
    raise exception 'unknown status %', p_status;
  end if;

  select s.status into prev_status
  from public.voispeech_subscriptions s
  where s.user_id = p_user_id;

  if p_status = 'active' then
    insert into public.voispeech_subscriptions as s
      (user_id, status, current_period_start, current_period_end, cancel_at_period_end, updated_at)
    values (
      p_user_id, 'active', now(),
      coalesce(p_expires_at, now() + make_interval(days => days)),
      false, now()
    )
    on conflict (user_id) do update set
      status = 'active',
      current_period_start = now(),
      current_period_end = coalesce(p_expires_at, now() + make_interval(days => days)),
      cancel_at_period_end = false,
      updated_at = now()
    returning * into row;
  else
    insert into public.voispeech_subscriptions as s
      (user_id, status, cancel_at_period_end, updated_at)
    values (p_user_id, p_status, false, now())
    on conflict (user_id) do update set
      status = excluded.status,
      cancel_at_period_end = false,
      updated_at = now()
    returning * into row;
  end if;

  insert into public.voispeech_admin_audit_logs
    (operator_email, target_user_id, target_email, action, before_status, after_status, period_days, expires_at, reason)
  select
    coalesce((select u.email from auth.users u where u.id = (select auth.uid())), ''),
    p_user_id,
    coalesce((select u.email from auth.users u where u.id = p_user_id), ''),
    'subscription.change',
    prev_status,
    p_status,
    case when p_status = 'active' then days else null end,
    case when p_status = 'active' then coalesce(p_expires_at, now() + make_interval(days => days)) else null end,
    coalesce(p_reason, '');

  return row;
end;
$$;

commit;
