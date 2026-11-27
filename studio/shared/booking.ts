/** The booking options Hannah can pick in the Studio. */
export const BOOKING_SELECT_OPTIONS = [
  { title: 'None (opens on Discovery call)', value: 'none' },
  { title: 'Coaching', value: 'coaching' },
  { title: 'Discovery call', value: 'discovery' },
  { title: 'Facilitation', value: 'facilitation' },
  { title: 'Consulting', value: 'consulting' },
] as const;

export type BookingSelectValue = (typeof BOOKING_SELECT_OPTIONS)[number]['value'];
