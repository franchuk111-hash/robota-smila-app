import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Page, { metadata } from '../app/kalendar/2027/page';
import { MONTH_NAMES, MONTH_SLUGS, hoursLabel, monthStats, workDaysLabel } from '../lib/calendar';

// Header needs a session and router, so render the page's <main> only.
const main = (Page().props.children as ReactElement[]).find(e => e.type === 'main')!;
const html = renderToStaticMarkup(main);

test('hour counts are declined correctly', () => {
  assert.deepEqual([1, 12, 160, 168, 184].map(hoursLabel), ['1 година', '12 годин', '160 годин', '168 годин', '184 години']);
});

test('every 2027 month has one heading with the same numbers as the table', () => {
  MONTH_SLUGS.forEach((slug, m) => {
    const { work, hours } = monthStats(m, 2027);
    assert.equal(html.split(`id="${slug}-2027"`).length - 1, 1, slug);
    assert.ok(html.includes(`<h2 id="${slug}-2027">${MONTH_NAMES[m]} 2027: ${workDaysLabel(work)}, ${hoursLabel(hours)}</h2>`), slug);
  });
});

test('January and the first quarter are answered before the table', () => {
  const q1 = [0, 1, 2].map(m => monthStats(m, 2027));
  const intro = html.slice(0, html.indexOf('<table'));
  assert.ok(intro.includes(`У січні 2027 року ${workDaysLabel(q1[0].work)}`));
  assert.ok(intro.includes(`${workDaysLabel(q1.reduce((n, s) => n + s.work, 0))}, ${hoursLabel(q1.reduce((n, s) => n + s.hours, 0))}`));
});

test('title and description lead with January and fit the snippet', () => {
  for (const text of [String(metadata.title), String(metadata.description)]) {
    assert.match(text, /січн/);
    assert.doesNotMatch(text, /—/);
  }
  assert.ok(String(metadata.title).length <= 60);
  assert.ok(String(metadata.description).length <= 165);
});
