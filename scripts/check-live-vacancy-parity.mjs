import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { getActiveVacancies } from '../lib/data.ts';
import { compareCatalogs } from '../lib/catalog-parity.ts';
(async () => {
  const response = await fetch('https://robota-smila.com.ua/vakansii', { signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200);
  const html = await response.text();
  const flight = [...html.matchAll(/<script>self\.__next_f\.push\((\[.*?\])\)<\/script>/gs)]
    .map(match => JSON.parse(match[1])).filter(item => item[0] === 1).map(item => item[1]).join('');
  const payloads = [];
  // React Flight can inline the client element inside a parent model row.
  const collect = (value) => {
    if (!value || typeof value !== 'object') return;
    if (!Array.isArray(value) && Array.isArray(value.vacancies)) payloads.push(value.vacancies);
    for (const child of Object.values(value)) collect(child);
  };
  for (const line of flight.split('\n')) {
    if (!/^[\da-f]+:\[/.test(line)) continue;
    try {
      const item = JSON.parse(line.slice(line.indexOf(':') + 1));
      collect(item);
    } catch {}
  }
  assert.equal(payloads.length, 1, 'Complete live catalog payload is required');
  // Shared rows must match exactly; only vacancies from data/manual-vacancies.json may be new.
  const manualIds = JSON.parse(readFileSync('data/manual-vacancies.json', 'utf8')).map(v => v.id);
  const { added, errors } = compareCatalogs(payloads[0], JSON.parse(JSON.stringify(getActiveVacancies())), manualIds);
  assert.equal(errors.length, 0, `Published vacancy facts differ from the release: ${errors.join(', ')}`);
  const result = { checkedAt: new Date().toISOString(), pass: true, sourceSha: process.env.ROBOTA_RELEASE_SHA, activeVacancies: payloads[0].length, added };
  writeFileSync('reports/live-vacancy-parity.json', JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
})().catch(error => { console.error(error); process.exitCode = 1; });
