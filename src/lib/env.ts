function requireEnv(value: string | undefined, name: string) {
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env and fill it with values from your Supabase project.`,
    );
  }

  return value.trim();
}

function requireSupabaseUrl(value: string | undefined) {
  const supabaseUrl = requireEnv(value, 'EXPO_PUBLIC_SUPABASE_URL');
  let url: URL;

  try {
    url = new URL(supabaseUrl);
  } catch {
    throw new Error('EXPO_PUBLIC_SUPABASE_URL must be a full URL like https://abc123.supabase.co.');
  }

  if (url.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname)) {
    throw new Error('EXPO_PUBLIC_SUPABASE_URL must look like https://abc123.supabase.co.');
  }

  return url.origin;
}

export const env = {
  supabaseUrl: requireSupabaseUrl(process.env.EXPO_PUBLIC_SUPABASE_URL),
  supabasePublishableKey: requireEnv(
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  ),
} as const;
