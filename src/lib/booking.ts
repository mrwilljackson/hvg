import { pathFor, type Lang } from './i18n';

export const BOOKING_OPTIONS = ['coaching', 'discovery', 'facilitation', 'consulting'] as const;
export type BookingOption = (typeof BOOKING_OPTIONS)[number];
export const DEFAULT_BOOKING: BookingOption = 'discovery';

const isOption = (value: string): value is BookingOption => (BOOKING_OPTIONS as readonly string[]).includes(value);

/** Link for a "book a call" button, preselecting an option when one is set. */
export function bookingHref(option: BookingOption | 'none' | null | undefined, lang: Lang = 'en'): string {
  const page = pathFor('bookACall', lang);
  return option && option !== 'none' ? `${page}?type=${option}` : page;
}

/** Read ?type= from a query string; unknown or missing values give Discovery call. */
export function parseBookingType(search: string): BookingOption {
  const value = (new URLSearchParams(search).get('type') ?? '').trim().toLowerCase();
  return isOption(value) ? value : DEFAULT_BOOKING;
}

/**
 * The stand-in booking calendar shows in the dev server, and in builds made
 * with PUBLIC_BOOKING_MOCK=true (e.g. a preview deploy for Hannah). Never in
 * a normal production build.
 */
export function bookingMockEnabled(env: { DEV?: boolean; PUBLIC_BOOKING_MOCK?: string }): boolean {
  return Boolean(env.DEV) || env.PUBLIC_BOOKING_MOCK === 'true';
}

const CAL_HOSTS = new Set(['cal.com', 'www.cal.com', 'app.cal.com']);

/**
 * The part of a Cal.com booking link the embed needs: "hannah/discovery" from
 * https://cal.com/hannah/discovery. Null for anything that isn't a Cal.com link.
 */
export function calLinkFrom(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  if (!CAL_HOSTS.has(parsed.hostname)) return null;
  const path = parsed.pathname.replace(/^\/+|\/+$/g, '');
  return path || null;
}
