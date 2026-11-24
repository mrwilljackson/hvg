import { describe, expect, it } from 'vitest';
import { BOOKING_OPTIONS, bookingHref, parseBookingType } from '../../src/lib/booking';

describe('bookingHref', () => {
  it('adds the option to the book a call link', () => {
    expect(bookingHref('coaching')).toBe('/book-a-call?type=coaching');
  });
  it('links plainly when there is no option', () => {
    expect(bookingHref('none')).toBe('/book-a-call');
    expect(bookingHref(undefined)).toBe('/book-a-call');
  });
});

describe('parseBookingType', () => {
  it('reads a known option', () => {
    expect(parseBookingType('?type=facilitation')).toBe('facilitation');
  });
  it('ignores letter case', () => {
    expect(parseBookingType('?type=COACHING')).toBe('coaching');
  });
  it('falls back to discovery for unknown, empty or missing types', () => {
    expect(parseBookingType('?type=foo')).toBe('discovery');
    expect(parseBookingType('?type=')).toBe('discovery');
    expect(parseBookingType('')).toBe('discovery');
  });
  it('lists the four options', () => {
    expect(BOOKING_OPTIONS).toEqual(['coaching', 'discovery', 'facilitation', 'consulting']);
  });
});
