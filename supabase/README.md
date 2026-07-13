# Local Supabase database

AstroSage uses its own local port range so it can run beside other Supabase
projects without conflicts.

## One-time setup

Create a localhost-only Docker network:

```sh
docker network create \
  -o com.docker.network.bridge.host_binding_ipv4=127.0.0.1 \
  astrosage-local
```

## Daily commands

```sh
npm run supabase:start
npm run supabase:status
npm run supabase:stop
```

Rebuild the database from migrations and seed data (the script preserves the
localhost-only Docker network):

```sh
npm run supabase:reset
```

## Local services

- Supabase API: <http://127.0.0.1:55421>
- PostgreSQL: `postgresql://postgres:postgres@127.0.0.1:55422/postgres`
- Supabase Studio: <http://127.0.0.1:55423>
- Local email viewer: <http://127.0.0.1:55424>

Use `supabase status` to retrieve the current local publishable and secret keys.
Local keys are development-only and must never be used in production.

## Schema

- `astrologers` and `astrologer_private_profiles`
- `consultation_packages`
- `bookings` with overlapping-session protection
- `payments`
- `booking_notifications`
- `video_sessions` with recording consent and lifecycle fields
- `consultation_notes`

The seed creates Acharya Aarav Sharma and the 15, 30, and 60-minute packages.
Anonymous API access is limited to the active astrologer and package catalogue;
booking, contact, payment, notification, recording, and advice data remain
private.
