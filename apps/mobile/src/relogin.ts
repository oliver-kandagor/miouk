// Which sources need signing in again: SOMAS (somas.ouk.ac.ke) is the only one Miouk
// connects to, and its own "Masuk lagi" is handled by the session (shell/AppShell.tsx).
// The list stays so the morning offer (reminders.ts) and the shell keep one shape.
import type { Platform } from '@miouk/core/platform';

export async function endedSources(_platform: Platform): Promise<string[]> {
  return [];
}
