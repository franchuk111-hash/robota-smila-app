import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import VacancyDrought from '../components/VacancyDrought';
import { getActiveVacancies, getRecentArchivedVacancies, isSeedVacancy, DROUGHT_THRESHOLD } from '../lib/data';
import { isListedVacancy } from '../lib/vacancy-lifecycle';

// After the last DCZ import (2026-11-20) plus the 30-day horizon, nothing is listed.
const drought = Date.parse('2026-12-21T12:00:00Z');
assert.equal(getActiveVacancies(drought).length, 0);
const archived = getRecentArchivedVacancies(drought);
assert.equal(archived.length, 6);
for (let i = 1; i < archived.length; i++) assert.ok(Date.parse(archived[i - 1].date) >= Date.parse(archived[i].date), 'newest first');
for (const v of archived) {
  assert.equal(isListedVacancy(v, drought), false);
  assert.equal(isSeedVacancy(v), false);
}
assert.equal(new Set(archived.map(v => v.id)).size, archived.length);

// The post-deploy smoke rejects any /go/ link without nofollow.
const goLinks = renderToStaticMarkup(VacancyDrought({ active: [], source: '/vakansii' })).match(/<a\b[^>]*href="\/go\/[^>]*>/g) ?? [];
assert.equal(goLinks.length, 1);
assert.match(goLinks[0], /href="\/go\/telegram-channel\/\?s=vakansii"/);
assert.match(goLinks[0], /rel="nofollow noopener noreferrer"/);

// Today the catalog is still healthy, so the drought block must stay hidden.
assert.ok(getActiveVacancies(Date.parse('2026-11-30T12:00:00Z')).length >= DROUGHT_THRESHOLD);
console.log('PASS: drought archive is newest-first, unlisted, seed-free; threshold not hit on 2026-11-30.');
