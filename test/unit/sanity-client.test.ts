import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('Sanity client config', () => {
  it('defaults the dataset to production when PUBLIC_SANITY_DATASET is unset', async () => {
    vi.stubEnv('PUBLIC_SANITY_PROJECT_ID', 'abc123');
    vi.stubEnv('PUBLIC_SANITY_DATASET', undefined);
    vi.resetModules();
    const { client } = await import('../../src/lib/sanity');
    expect(client.config().dataset).toBe('production');
  });

  it('defaults the dataset to production when PUBLIC_SANITY_DATASET is empty', async () => {
    vi.stubEnv('PUBLIC_SANITY_PROJECT_ID', 'abc123');
    vi.stubEnv('PUBLIC_SANITY_DATASET', '');
    vi.resetModules();
    const { client } = await import('../../src/lib/sanity');
    expect(client.config().dataset).toBe('production');
  });

  it('uses the dataset from the environment when set', async () => {
    vi.stubEnv('PUBLIC_SANITY_PROJECT_ID', 'abc123');
    vi.stubEnv('PUBLIC_SANITY_DATASET', 'staging');
    vi.resetModules();
    const { client } = await import('../../src/lib/sanity');
    expect(client.config().dataset).toBe('staging');
  });
});
