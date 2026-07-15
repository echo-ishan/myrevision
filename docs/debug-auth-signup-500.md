# Debug Signup 500

If Supabase Auth logs show:

```text
POST | 500 | /auth/v1/signup
```

and the app is using the correct Supabase URL, the most likely cause is a database trigger failing while Auth creates the user.

## Fix

Run this SQL file in the Supabase SQL editor:

```text
supabase/migrations/20260713051600_repair_auth_profiles.sql
```

After running it, try signing up with a new email address.

## Where to Look If It Still Fails

In Supabase Dashboard:

1. Go to **Logs > Auth** and open the latest `/auth/v1/signup` failure.
2. Go to **Logs > Postgres**.
3. Filter around the same timestamp.
4. Look for errors mentioning:
   - `handle_new_user`
   - `profiles`
   - `permission denied`
   - `violates row-level security`
   - `Database error saving new user`

The Auth edge log alone often only shows `500`; the Postgres log usually has the real cause.
