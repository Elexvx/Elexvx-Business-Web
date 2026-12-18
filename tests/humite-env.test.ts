import { describe, expect, it } from 'vitest';
import homeStatic from '../src/data/home-static.json';
import { isHumiteReleaseDue } from '../src/data/humite-launch.mjs';
import { hasHumiteCondition, resolveHumiteEnv } from '../scripts/humite-env';

describe('humite release environment resolution', () => {
  it('enables the humite-release condition without duplicating flags when release is due', async () => {
    const { humitePublished, env } = await resolveHumiteEnv({});
    expect(humitePublished).toBe(isHumiteReleaseDue());
    expect(env.NEXT_PUBLIC_HUMITE_PUBLISHED).toBe(String(humitePublished));
    expect(hasHumiteCondition(env.NODE_OPTIONS ?? '')).toBe(humitePublished);

    const existing = await resolveHumiteEnv({
      NODE_OPTIONS: '--conditions=humite-release --max-old-space-size=4096',
    });
    expect(existing.env.NODE_OPTIONS?.match(/--conditions=humite-release/g)?.length ?? 0).toBe(1);
  });

  it('keeps prelaunch embargo when NEXT_PUBLIC_HUMITE_PUBLISHED is explicitly false', async () => {
    const { humitePublished, env } = await resolveHumiteEnv({ NEXT_PUBLIC_HUMITE_PUBLISHED: 'false' });
    expect(humitePublished).toBe(false);
    expect(env.NEXT_PUBLIC_HUMITE_PUBLISHED).toBe('false');
    expect(hasHumiteCondition(env.NODE_OPTIONS ?? '')).toBe(false);
  });

  it('keeps static homepage markup synced with released products and cooperation cases', () => {
    for (const locale of ['zh-CN', 'en'] as const) {
      const markup = homeStatic[locale];
      expect(markup.casesAndCompany).toContain('id="cooperation-cases"');
      if (isHumiteReleaseDue()) {
        expect(markup.products).toContain('/products/humite/');
      }
    }
  });
});
