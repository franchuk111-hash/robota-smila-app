import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORY_SEO, LANDINGS } from '../lib/seo';
import { generateMetadata as categoryMetadata } from '../app/vakansii/[cat]/page';
import { generateMetadata as noExperience } from '../app/robota-bez-dosvidu/page';
import { metadata as resume } from '../app/rezume/page';

// Kyiv is UTC+2 in winter, so its new year starts at 22:00Z on 31 December.
for (const [now, year] of [['2026-12-31T21:59:59Z', 2026], ['2026-12-31T22:00:00Z', 2027], ['2027-01-01T12:00:00Z', 2027]] as const) {
  test(`category and landing titles use the current Kyiv year at ${now}`, async (t) => {
    t.mock.method(Date, 'now', () => Date.parse(now));
    const category = await categoryMetadata({ params: Promise.resolve({ cat: 'ohorona' }) });
    for (const title of [category.title, noExperience().title]) assert.ok(String(title).endsWith(` ${year}`), String(title));
  });
}

test('static titles carry no year that would go stale', () => {
  for (const title of [...Object.values(CATEGORY_SEO), ...LANDINGS, resume].map(p => String(p.title))) assert.doesNotMatch(title, /20\d\d/);
});
