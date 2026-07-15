# Supabase Auth Setup

Run `supabase/migrations/20260713000000_auth_profiles.sql` in the Supabase SQL editor. It creates the `profiles` table, enables RLS, adds owner-only profile policies, and creates a trigger that inserts a profile whenever a user signs up.

If signup returns `500`, run `supabase/migrations/20260713051600_repair_auth_profiles.sql`. See `docs/debug-auth-signup-500.md` for the debugging checklist.

For deck CRUD, also run `supabase/migrations/20260713090000_decks.sql`.

For card CRUD, also run `supabase/migrations/20260713100000_cards.sql`.

## Email and Password

In the Supabase dashboard:

1. Go to **Authentication > Providers > Email**.
2. Enable **Email provider**.
3. Keep **Confirm email** enabled if you want production-style email verification. For fast local testing, you can temporarily disable it.
4. Save changes.

If email confirmation is enabled, signup shows a “check your email” message and the user signs in after confirming the email.

## Google OAuth

In Google Cloud Console:

1. Create or select a Google Cloud project.
2. Configure the OAuth consent screen.
3. Create an OAuth Client ID with application type **Web application**.
4. Add this authorized redirect URI:

   ```text
   https://YOUR_SUPABASE_PROJECT_REF.supabase.co/auth/v1/callback
   ```

In the Supabase dashboard:

1. Go to **Authentication > Providers > Google**.
2. Enable Google.
3. Paste the Google Client ID and Client Secret.
4. Save changes.

Then go to **Authentication > URL Configuration** and add these redirect URLs:

```text
demorevise://auth/callback
http://localhost:8081/auth/callback
http://localhost:19006/auth/callback
```

The app uses `Linking.createURL('auth/callback')`, so the custom scheme comes from `app.json`:

```json
"scheme": "demorevise"
```

Use a development build on Android:

```bash
npm run android:dev
npm run start:dev
```

After changing `.env`, restart Metro with a cleared cache so Expo rebundles the public environment variables:

```bash
npm run start:dev:clear
```

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```text
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_SUPABASE_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

The publishable key is safe to ship in the app. Never put the service role key in Expo client code.
