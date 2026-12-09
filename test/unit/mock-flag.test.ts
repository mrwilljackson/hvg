import { describe, expect, it } from 'vitest';
import { bookingMockEnabled } from '../../src/lib/booking';

describe('bookingMockEnabled', () => {
  it('is on in the dev server', () => {
    expect(bookingMockEnabled({ DEV: true })).toBe(true);
  });
  it('is on in a build with PUBLIC_BOOKING_MOCK=true (preview deploys)', () => {
    expect(bookingMockEnabled({ DEV: false, PUBLIC_BOOKING_MOCK: 'true' })).toBe(true);
  });
  it('is off in a normal production build', () => {
    expect(bookingMockEnabled({ DEV: false })).toBe(false);
    expect(bookingMockEnabled({ DEV: false, PUBLIC_BOOKING_MOCK: 'false' })).toBe(false);
  });
});
