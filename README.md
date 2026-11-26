# Wishmas 🎄

Room-based Christmas wishlists and Secret Santa draws, built on Supabase. No accounts, no passwords: guests join with a room code and a name.

## Stack

- **Frontend:** React 19, JavaScript, Vite, Tailwind CSS v4, React Router, Lucide icons, shadcn-style UI primitives.
- **Backend:** Supabase only: PostgreSQL, Anonymous Auth, Row Level Security, Storage, Realtime, and PL/pgSQL RPC functions for the trusted server-side logic.

## 1. Create the Supabase project

1. Create a project at https://supabase.com.
2. **Authentication → Sign In / Providers → Anonymous sign-ins:** enable it. Wishmas depends on this.
3. Apply the migrations in `supabase/migrations/`, in filename order. Either:
   - Run them in the SQL Editor, one file at a time, or
   - Use the CLI: `supabase link --project-ref <ref>` then `supabase db push`.
4. Confirm the `wishlists` bucket exists under **Storage** (the migration creates it, private, 5 MB limit, JPG/PNG/WEBP only).

## 2. Run the app

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (Project Settings → API)
npm run dev
```

Only the **anon (public) key** goes in the frontend. Never put the `service_role` key in this project.

## How it works

| Concern | Implementation |
|---|---|
| Guest identity | `signInAnonymously()` runs silently on first visit. The session persists in local storage. |
| Create / join room | `create_room` and `join_room` RPCs. `join_room` locks the room row, so capacity cannot be exceeded. |
| Room status | `WAITING → FULL → DRAW_READY`, maintained by database triggers. `DRAW_COMPLETED` and `CLOSED` are set by the draw and the organizer. |
| Wishlists | RLS: everyone in the room can read; only the owner can write, and only while the room is open. |
| Images | Stored at `wishlists/{room_id}/{participant_id}/{uuid}.webp`. Compressed to WebP in the browser. Served through short-lived signed URLs. |
| Secret Santa | `start_secret_santa` RPC. Locks the room row, runs Sattolo's algorithm with `pgcrypto` randomness (a cyclic derangement, so no self-assignments), and is idempotent. |
| Privacy | `assignments` RLS only exposes rows where `giver_id` is the caller's own participant. The organizer sees only aggregate reveal counts. `assignments` is not in the Realtime publication. |

## Project layout

```
src/
  components/   layout, room, participants, wishlist, secret-santa, ui
  pages/        route-level screens
  hooks/        session context, live room data, my assignment
  services/     Supabase calls (rooms, participants, wishlists, secret santa)
  lib/          supabase client, session, RPC helper, rules, image tools
  types/        shared constants and JSDoc typedefs
  routes/       AppRoutes
supabase/
  migrations/   schema + RLS, RPC functions, storage bucket and policies
```

## Notes

- Business logic lives in Postgres RPC functions, which Supabase allows as "protected PostgreSQL functions" for the draw. They are called straight from the client with the guest JWT, so RLS and `auth.uid()` checks always apply.
- Image signed URLs last one hour and are refreshed automatically while the page is open.
