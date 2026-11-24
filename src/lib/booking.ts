export const BOOKING_OPTIONS = ['coaching', 'discovery', 'facilitation', 'consulting'] as const;
export type BookingOption = (typeof BOOKING_OPTIONS)[number];
export const DEFAULT_BOOKING: BookingOption = 'discovery';

const isOption = (value: string): value is BookingOption => (BOOKING_OPTIONS as readonly string[]).includes(value);

/** Link for a "book a call" button, preselecting an option when one is set. */
export function bookingHref(option: BookingOption | 'none' | null | undefined): string {
  return option && option !== 'none' ? `/book-a-call?type=${option}` : '/book-a-call';
}

/** Read ?type= from a query string; unknown or missing values give Discovery call. */
export function parseBookingType(search: string): BookingOption {
  const value = (new URLSearchParams(search).get('type') ?? '').trim().toLowerCase();
  return isOption(value) ? value : DEFAULT_BOOKING;
}
