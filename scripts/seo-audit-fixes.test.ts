import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { metadata as aktsiya } from '../app/aktsiya/page';
import sitemap from '../app/sitemap';
import StatsMotion from '../components/StatsMotion';
import { CATEGORIES } from '../lib/data';

const stats = (vacancyCount: number, companyCount: number) =>
  [...renderToStaticMarkup(StatsMotion({ vacancyCount, companyCount })).matchAll(/<dt>([^<]*)<\/dt><dd>([^<]*)<\/dd>/g)].map((m) => [m[1], m[2]]);

test('home hero hides zero vacancy and employer counters, keeps categories', () => {
  assert.deepEqual(stats(0, 0), [['категорій вакансій', String(CATEGORIES.length)]]);
});

test('home hero shows every counter when the catalogue has vacancies', () => {
  assert.deepEqual(stats(12, 7), [
    ['вакансій у добірці', '12'],
    ['роботодавців у добірці', '7'],
    ['категорій вакансій', String(CATEGORIES.length)],
  ]);
});

test('/aktsiya stays out of the index and the sitemap until real giveaway terms exist', () => {
  assert.deepEqual(aktsiya.robots, { index: false, follow: true });
  assert.ok(!sitemap().some(page => new URL(page.url).pathname === '/aktsiya'));
  assert.doesNotMatch(`${aktsiya.title} ${aktsiya.description}`, /—/);
});

test('subscription copy does not promise daily or fresh vacancies', () => {
  // The popup and bar render only after client events, so their source is checked.
  for (const file of ['app/aktsiya/page.tsx', 'components/SubscribePopup.tsx', 'components/SubscribeBar.tsx']) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /щодня публікуємо|свіжі вакансії|щодня в telegram/i, file);
  }
});
