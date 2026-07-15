export function getAuthErrorMessage(error: unknown) {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }

  if (error instanceof Error) {
    return normalizeAuthMessage(error.message);
  }

  if (typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return normalizeAuthMessage(error.message);
  }

  return normalizeAuthMessage(String(error));
}

function normalizeAuthMessage(message: string) {
  if (message.includes('500') || message.toLowerCase().includes('database error')) {
    return 'Supabase could not create the account. Check the profiles trigger/RLS SQL in Supabase.';
  }

  return message;
}
