import { describe, expect, it } from 'vitest';
import { calendlyMockEnabled } from '../../src/lib/booking';

describe('calendlyMockEnabled', () => {
  it('is on in the dev server', () => {
    expect(calendlyMockEnabled({ DEV: true })).toBe(true);
  });
  it('is on in a build with PUBLIC_CALENDLY_MOCK=true (preview deploys)', () => {
    expect(calendlyMockEnabled({ DEV: false, PUBLIC_CALENDLY_MOCK: 'true' })).toBe(true);
  });
  it('is off in a normal production build', () => {
    expect(calendlyMockEnabled({ DEV: false })).toBe(false);
    expect(calendlyMockEnabled({ DEV: false, PUBLIC_CALENDLY_MOCK: 'false' })).toBe(false);
  });
});
