import { describe, expect, it } from 'vitest';
import { calLinkFrom } from '../../src/lib/booking';

describe('calLinkFrom', () => {
  it('takes the user and event from a Cal.com link', () => {
    expect(calLinkFrom('https://cal.com/hannah/discovery')).toBe('hannah/discovery');
  });
  it('accepts the app. and www. addresses, a trailing slash and a query', () => {
    expect(calLinkFrom('https://app.cal.com/hannah/discovery/')).toBe('hannah/discovery');
    expect(calLinkFrom('https://www.cal.com/hannah/discovery?month=2026-12')).toBe('hannah/discovery');
    expect(calLinkFrom('  https://cal.com/hannah  ')).toBe('hannah');
  });
  it('gives null for anything that is not a Cal.com booking link', () => {
    expect(calLinkFrom('https://calendly.com/hannah/discovery')).toBeNull();
    expect(calLinkFrom('https://notcal.com/hannah')).toBeNull();
    expect(calLinkFrom('https://cal.com/')).toBeNull();
    expect(calLinkFrom('not a link')).toBeNull();
  });
});
