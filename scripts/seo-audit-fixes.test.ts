import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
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
