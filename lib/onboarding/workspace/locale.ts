export type Locale = "en" | "ko";

/**
 * Language of the whole demo. English for the client (switched back from the Korean review build
 * on KST 2026-11-14). For a Korean build, change DEFAULT_LOCALE to 'ko' or build with
 * NEXT_PUBLIC_DEMO_LOCALE=ko. Both languages stay side by side in the code.
 */
const DEFAULT_LOCALE: Locale = "en";

const fromEnv = process.env.NEXT_PUBLIC_DEMO_LOCALE;
export const LOCALE: Locale =
  fromEnv === "en" || fromEnv === "ko" ? fromEnv : DEFAULT_LOCALE;

/** Picks the English or Korean version for the current language. */
export function L<T>(en: T, ko: T): T {
  return LOCALE === "ko" ? ko : en;
}
