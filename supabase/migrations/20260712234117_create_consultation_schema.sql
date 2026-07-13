create extension if not exists btree_gist with schema extensions;

create type public.booking_status as enum (
  'pending_payment',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'refunded',
  'no_show'
);

create type public.payment_status as enum (
  'created',
  'pending',
  'paid',
  'failed',
  'refunded',
  'partially_refunded'
);

create type public.notification_channel as enum ('email', 'whatsapp');
create type public.notification_recipient as enum ('client', 'astrologer');
create type public.notification_status as enum ('queued', 'sent', 'delivered', 'failed');

create type public.recording_status as enum (
  'not_started',
  'recording',
  'processing',
  'ready',
  'failed',
  'deleted'
);

create sequence public.booking_public_ref_seq start with 100001;

create table public.astrologers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  bio text,
  photo_url text,
  years_experience integer not null default 0 check (years_experience >= 0),
  timezone text not null default 'Asia/Kolkata',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.astrologer_private_profiles (
  astrologer_id uuid primary key references public.astrologers(id) on delete cascade,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  email text not null,
  whatsapp text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.consultation_packages (
  id uuid primary key default gen_random_uuid(),
  astrologer_id uuid not null references public.astrologers(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  duration_minutes integer not null check (duration_minutes > 0),
  price_minor integer not null check (price_minor >= 0),
  currency text not null default 'INR' check (char_length(currency) = 3),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (astrologer_id, slug)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  public_ref text not null unique default (
    'JY-' || lpad(nextval('public.booking_public_ref_seq')::text, 6, '0')
  ),
  astrologer_id uuid not null references public.astrologers(id),
  package_id uuid not null references public.consultation_packages(id),
  client_name text not null,
  client_email text not null,
  client_whatsapp text not null,
  birth_date date,
  birth_time time,
  birth_place text,
  client_question text not null,
  scheduled_start timestamptz not null,
  scheduled_end timestamptz not null,
  duration_minutes integer not null check (duration_minutes > 0),
  price_minor integer not null check (price_minor >= 0),
  currency text not null default 'INR' check (char_length(currency) = 3),
  status public.booking_status not null default 'pending_payment',
  cancellation_reason text,
  confirmed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (scheduled_end > scheduled_start)
);

alter table public.bookings
  add constraint bookings_no_overlapping_sessions
  exclude using gist (
    astrologer_id with =,
    tstzrange(scheduled_start, scheduled_end, '[)') with &&
  )
  where (status in ('pending_payment', 'confirmed', 'in_progress'));

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  provider text not null,
  provider_checkout_id text,
  provider_payment_id text,
  amount_minor integer not null check (amount_minor >= 0),
  currency text not null default 'INR' check (char_length(currency) = 3),
  status public.payment_status not null default 'created',
  paid_at timestamptz,
  failure_code text,
  failure_message text,
  provider_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index payments_provider_checkout_id_key
  on public.payments (provider, provider_checkout_id)
  where provider_checkout_id is not null;

create unique index payments_provider_payment_id_key
  on public.payments (provider, provider_payment_id)
  where provider_payment_id is not null;

create table public.booking_notifications (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  recipient public.notification_recipient not null,
  channel public.notification_channel not null,
  destination text not null,
  template_key text not null,
  status public.notification_status not null default 'queued',
  provider_message_id text,
  attempts integer not null default 0 check (attempts >= 0),
  last_error text,
  sent_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.video_sessions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  room_name text not null unique,
  room_provider text not null default 'local-demo',
  client_joined_at timestamptz,
  astrologer_joined_at timestamptz,
  started_at timestamptz,
  ended_at timestamptz,
  ended_by text check (ended_by in ('client', 'astrologer', 'system')),
  client_recording_consent_at timestamptz,
  astrologer_recording_consent_at timestamptz,
  recording_status public.recording_status not null default 'not_started',
  recording_object_path text,
  recording_duration_seconds integer check (recording_duration_seconds >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ended_at is null or started_at is null or ended_at >= started_at)
);

create table public.consultation_notes (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  client_advice text,
  astrologer_private_notes text,
  shared_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index consultation_packages_astrologer_active_idx
  on public.consultation_packages (astrologer_id, active, sort_order);
create index bookings_astrologer_start_idx
  on public.bookings (astrologer_id, scheduled_start desc);
create index bookings_client_email_idx on public.bookings (lower(client_email));
create index bookings_status_start_idx on public.bookings (status, scheduled_start);
create index payments_booking_idx on public.payments (booking_id, created_at desc);
create index booking_notifications_booking_idx
  on public.booking_notifications (booking_id, status, created_at);

create function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger astrologers_set_updated_at
before update on public.astrologers
for each row execute function public.set_updated_at();

create trigger astrologer_private_profiles_set_updated_at
before update on public.astrologer_private_profiles
for each row execute function public.set_updated_at();

create trigger consultation_packages_set_updated_at
before update on public.consultation_packages
for each row execute function public.set_updated_at();

create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

create trigger payments_set_updated_at
before update on public.payments
for each row execute function public.set_updated_at();

create trigger booking_notifications_set_updated_at
before update on public.booking_notifications
for each row execute function public.set_updated_at();

create trigger video_sessions_set_updated_at
before update on public.video_sessions
for each row execute function public.set_updated_at();

create trigger consultation_notes_set_updated_at
before update on public.consultation_notes
for each row execute function public.set_updated_at();

revoke execute on function public.set_updated_at() from public, anon, authenticated;

alter table public.astrologers enable row level security;
alter table public.astrologer_private_profiles enable row level security;
alter table public.consultation_packages enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.booking_notifications enable row level security;
alter table public.video_sessions enable row level security;
alter table public.consultation_notes enable row level security;

revoke all on table public.astrologers from anon, authenticated;
revoke all on table public.astrologer_private_profiles from anon, authenticated;
revoke all on table public.consultation_packages from anon, authenticated;
revoke all on table public.bookings from anon, authenticated;
revoke all on table public.payments from anon, authenticated;
revoke all on table public.booking_notifications from anon, authenticated;
revoke all on table public.video_sessions from anon, authenticated;
revoke all on table public.consultation_notes from anon, authenticated;
revoke all on sequence public.booking_public_ref_seq from anon, authenticated;

grant select on table public.astrologers to anon, authenticated;
grant select on table public.consultation_packages to anon, authenticated;

grant all on table public.astrologers to service_role;
grant all on table public.astrologer_private_profiles to service_role;
grant all on table public.consultation_packages to service_role;
grant all on table public.bookings to service_role;
grant all on table public.payments to service_role;
grant all on table public.booking_notifications to service_role;
grant all on table public.video_sessions to service_role;
grant all on table public.consultation_notes to service_role;
grant usage, select on sequence public.booking_public_ref_seq to service_role;

create policy "Public can view active astrologers"
on public.astrologers
for select
to anon, authenticated
using (active);

create policy "Public can view active packages"
on public.consultation_packages
for select
to anon, authenticated
using (
  active
  and exists (
    select 1
    from public.astrologers
    where astrologers.id = consultation_packages.astrologer_id
      and astrologers.active
  )
);

create policy "Astrologer can view own private profile"
on public.astrologer_private_profiles
for select
to authenticated
using ((select auth.uid()) = auth_user_id);

create policy "Astrologer can update own private profile"
on public.astrologer_private_profiles
for update
to authenticated
using ((select auth.uid()) = auth_user_id)
with check ((select auth.uid()) = auth_user_id);

create policy "Astrologer can view own bookings"
on public.bookings
for select
to authenticated
using (
  exists (
    select 1
    from public.astrologer_private_profiles profile
    where profile.astrologer_id = bookings.astrologer_id
      and profile.auth_user_id = (select auth.uid())
  )
);

create policy "Astrologer can update own bookings"
on public.bookings
for update
to authenticated
using (
  exists (
    select 1
    from public.astrologer_private_profiles profile
    where profile.astrologer_id = bookings.astrologer_id
      and profile.auth_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.astrologer_private_profiles profile
    where profile.astrologer_id = bookings.astrologer_id
      and profile.auth_user_id = (select auth.uid())
  )
);

create policy "Astrologer can view own notifications"
on public.booking_notifications
for select
to authenticated
using (
  exists (
    select 1
    from public.bookings
    join public.astrologer_private_profiles profile
      on profile.astrologer_id = bookings.astrologer_id
    where bookings.id = booking_notifications.booking_id
      and profile.auth_user_id = (select auth.uid())
  )
);

create policy "Astrologer can manage own video session"
on public.video_sessions
for all
to authenticated
using (
  exists (
    select 1
    from public.bookings
    join public.astrologer_private_profiles profile
      on profile.astrologer_id = bookings.astrologer_id
    where bookings.id = video_sessions.booking_id
      and profile.auth_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.bookings
    join public.astrologer_private_profiles profile
      on profile.astrologer_id = bookings.astrologer_id
    where bookings.id = video_sessions.booking_id
      and profile.auth_user_id = (select auth.uid())
  )
);

create policy "Astrologer can manage own consultation notes"
on public.consultation_notes
for all
to authenticated
using (
  exists (
    select 1
    from public.bookings
    join public.astrologer_private_profiles profile
      on profile.astrologer_id = bookings.astrologer_id
    where bookings.id = consultation_notes.booking_id
      and profile.auth_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.bookings
    join public.astrologer_private_profiles profile
      on profile.astrologer_id = bookings.astrologer_id
    where bookings.id = consultation_notes.booking_id
      and profile.auth_user_id = (select auth.uid())
  )
);

comment on table public.bookings is
  'One paid astrology consultation, including immutable package price and duration snapshots.';
comment on table public.booking_notifications is
  'Email and WhatsApp delivery attempts for both the client and the astrologer.';
comment on table public.video_sessions is
  'Timed consultation room, participant joins, recording consent, and recording lifecycle.';
