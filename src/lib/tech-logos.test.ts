import { describe, expect, it } from 'vitest';

import { getTechLogo } from './tech-logos';

describe('getTechLogo', () => {
  it('returns a drawable logo for a known technology', () => {
    expect(getTechLogo('Terraform')?.paths.length).toBeGreaterThan(0);
  });

  it('leaves unknown technologies as text only', () => {
    expect(getTechLogo('Loki')).toBeUndefined();
  });
});
