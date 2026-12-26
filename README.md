# JNTU Manthani Cricket Series Poll

Mobile-first, campus-IPL themed voting website for **JNTUH College of Engineering, Manthani** built with **Next.js (App Router)**, **Tailwind CSS**, **Framer Motion**, and **Supabase PostgreSQL**.

Reuses CinePoll's established roll-number validation (`^(24|25|26)VD(1|5)A(66|05|01|03|25|02)(0[1-9]|[1-6][0-9]|7[01])$`), HMAC-signed post-vote receipt tokens, and strict `service_role`-only Supabase RLS security.

## Features

- **Exact Campus IPL Opening**: Preserves the informal Telugu slang announcement from CSM.
- **Event Rules Noticeboard**: Highlights all 6 participating branches (`CSM`, `CSE`, `EEE`, `Civil`, `Mechanical`, `Mining`) and prominent `VENUE: MANA JNTU GROUND EY.`
- **One-Student-One-Vote Security**:
  - Roll number + unique one-time voting token verification.
  - Only SHA-256 token hashes are stored in `public.students`.
  - Atomic PostgreSQL RPC (`cast_cricket_vote`) locks the student row (`FOR UPDATE`), checks poll window/status, verifies token hash, marks `token_used = TRUE`, and inserts the vote with `UNIQUE(roll_number)` in one transaction.
  - Direct anonymous / authenticated access to all tables and RPCs is revoked via RLS.
- **Custom Cricket Confirmation Animations**:
  - **YES**: Batsman swings and hits a massive six across the stadium boundary rope → `"SHOT! THAT'S A SIX"` / `"Your vote has been recorded, mama!"`
  - **NO**: Cricket umpire stands upright and raises **one arm with the index finger extended vertically** to signal **OUT** → `"Next innings lo kaluddam mama."` / `"Your vote has been recorded!"`
- **Live Scoreboard**: Hidden until after voting. Vertical green/red neon bars with dynamic heights, vote counts, percentages, zero-vote support, and 10s auto-refresh.
- **Protected Admin Portal (`/admin`)**: Password login with HMAC-signed HttpOnly session cookie. Open/close voting, toggle token requirement, control results visibility, bulk import roll numbers & token hashes (or auto-generate one-time tokens), and export aggregate CSV results.

## Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`) and configure the same keys in Vercel:

| Variable | Scope | Description |
| --- | --- | --- |
| `SUPABASE_URL` | Server | Supabase project URL (`NEXT_PUBLIC_SUPABASE_URL` also accepted server-side) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Service-role key (**never** prefix with `NEXT_PUBLIC_`) |
| `VOTE_RECEIPT_SECRET` | Server only | Random 64-hex secret for HMAC post-vote receipt tokens |
| `ADMIN_PASSWORD` | Server only | Password for `/admin` portal |
| `ADMIN_SESSION_SECRET` | Server only | Random 64-hex secret for HMAC admin session cookies |

## Database Setup (Supabase)

Run `supabase/schema.sql` (or push `supabase/migrations/20261226000000_init_cricket_poll.sql`) in the Supabase SQL Editor.

## Local Development

```bash
npm install
npm run typecheck
npm run test:validation
npm run build
npm run dev
```

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Add all environment variables listed above in **Project Settings → Environment Variables**.
4. Deploy.
