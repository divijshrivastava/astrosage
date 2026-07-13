insert into public.astrologers (
  id,
  slug,
  name,
  bio,
  years_experience,
  timezone,
  active
)
values (
  '11111111-1111-4111-8111-111111111111',
  'acharya-aarav-sharma',
  'Acharya Aarav Sharma',
  'Traditional Vedic chart reading with calm, practical guidance.',
  14,
  'Asia/Kolkata',
  true
)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  bio = excluded.bio,
  years_experience = excluded.years_experience,
  timezone = excluded.timezone,
  active = excluded.active;

insert into public.astrologer_private_profiles (
  astrologer_id,
  email,
  whatsapp
)
values (
  '11111111-1111-4111-8111-111111111111',
  'aarav@jyotir.local',
  '+919000000000'
)
on conflict (astrologer_id) do update set
  email = excluded.email,
  whatsapp = excluded.whatsapp;

insert into public.consultation_packages (
  id,
  astrologer_id,
  slug,
  name,
  description,
  duration_minutes,
  price_minor,
  currency,
  active,
  sort_order
)
values
  (
    '22222222-2222-4222-8222-000000000015',
    '11111111-1111-4111-8111-111111111111',
    'clarity-call',
    'Clarity call',
    'One focused question and clear, practical guidance.',
    15,
    79900,
    'INR',
    true,
    10
  ),
  (
    '22222222-2222-4222-8222-000000000030',
    '11111111-1111-4111-8111-111111111111',
    'deep-dive',
    'Deep dive',
    'Explore a situation, its timing, and the next steps.',
    30,
    139900,
    'INR',
    true,
    20
  ),
  (
    '22222222-2222-4222-8222-000000000060',
    '11111111-1111-4111-8111-111111111111',
    'full-reading',
    'Full reading',
    'A complete chart-led consultation across life areas.',
    60,
    249900,
    'INR',
    true,
    30
  )
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  description = excluded.description,
  duration_minutes = excluded.duration_minutes,
  price_minor = excluded.price_minor,
  currency = excluded.currency,
  active = excluded.active,
  sort_order = excluded.sort_order;
