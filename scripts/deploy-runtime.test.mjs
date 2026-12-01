import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('CI runtime satisfies the locked deployment CLI minimum', async () => {
  const lock = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));
  const workflow = await readFile(new URL('../.github/workflows/sync-vacancies.yml', import.meta.url), 'utf8');
  const engine = lock.packages['node_modules/wrangler'].engines.node;
  const minimum = /^>=(\d+)/.exec(engine);
  const selected = /node-version:\s*['"]?(\d+)/.exec(workflow);
  assert.ok(minimum && selected, `Review engine contract: ${engine}`);
  assert.ok(Number(selected[1]) >= Number(minimum[1]), `CI Node ${selected[1]} cannot run Wrangler requiring ${engine}`);
});

// Execute the production-parity check itself against controlled server payloads.
// A successful HTTP response must not mask a stale vacancy date or salary.
test('CI postdeploy check rejects stale data and missing catalog payloads', async () => {
  const { runInNewContext } = await import('node:vm');
  const workflow = await readFile(new URL('../.github/workflows/sync-vacancies.yml', import.meta.url), 'utf8');
  assert.ok((workflow.match(/node --import tsx scripts\/check-live-vacancy-parity.mjs/g) || []).length >= 2, 'Both site deployments must verify live data parity');
  assert.match(workflow, /Require unchanged live vacancy parity for code-only deployment[\s\S]*?if: steps\.release_mode\.outputs\.refresh_vacancies == 'false'[\s\S]*?run: node --import tsx scripts\/check-live-vacancy-parity\.mjs/, 'Code-only releases must verify parity before deployment');
  const moduleSource = await readFile(new URL('./check-live-vacancy-parity.mjs', import.meta.url), 'utf8');
  const source = moduleSource
    .replace("import assert from 'node:assert/strict';", "const assert = require('node:assert/strict');")
    .replace("import { readFileSync, writeFileSync } from 'node:fs';", "const { readFileSync, writeFileSync } = require('node:fs');")
    .replace("import { getActiveVacancies } from '../lib/data.ts';", "const { getActiveVacancies } = require('../lib/data.ts');")
    .replace("import { compareCatalogs } from '../lib/catalog-parity.ts';", "const { compareCatalogs } = require('../lib/catalog-parity.ts');");
  const { compareCatalogs } = await import('../lib/catalog-parity.ts');
  const expected = [{ id: 1, date: '2026-11-03', salary: [22000, 26000], tgMsgId: 123 }];
  const execute = async (rows, nested = false, release = expected, manual = []) => {
    const state = { exitCode: 0, evidence: null };
    const element = ['$', 'Catalog', null, { vacancies: rows }];
    const flight = rows === null ? '' : `1:${JSON.stringify(nested ? [['$', 'Header', null, {}], ['$', 'main', null, { children: element }]] : element)}\n`;
    const html = `<script>self.__next_f.push(${JSON.stringify([1, flight])})</script>`;
    await runInNewContext(source, {
      require: name => name === 'node:assert/strict' ? assert : name === 'node:fs'
        ? { readFileSync: () => JSON.stringify(manual), writeFileSync: (_path, data) => { state.evidence = JSON.parse(data); } }
        : name === '../lib/catalog-parity.ts' ? { compareCatalogs } : { getActiveVacancies: () => release },
      fetch: async () => ({ status: 200, text: async () => html }),
      AbortSignal,
      process: { env: { ROBOTA_RELEASE_SHA: 'a'.repeat(40) }, set exitCode(value) { state.exitCode = value; } },
      console: { log() {}, error() {} },
    });
    return state;
  };
  const nestedGood = await execute(expected, true);
  assert.equal(nestedGood.exitCode, 0);
  assert.equal(nestedGood.evidence.activeVacancies, 1);
  assert.equal((await execute([{ ...expected[0], date: '2000-01-01' }], true)).exitCode, 1);
  const good = await execute(expected);
  assert.equal(good.exitCode, 0);
  assert.equal(good.evidence.pass, true);
  assert.equal(good.evidence.activeVacancies, 1);
  const extra = { id: 2, date: '2026-11-04', salary: [15000, 15000] };
  const manualAdd = await execute(expected, false, [...expected, extra], [extra]);
  assert.equal(manualAdd.exitCode, 0, 'A new manual vacancy may be released');
  assert.deepEqual(manualAdd.evidence.added, ['2']);
  assert.equal((await execute(expected, false, [...expected, extra], [])).exitCode, 1, 'A new non-manual vacancy must fail');
  for (const rows of [null, [], [{ ...expected[0], date: '2026-10-21' }], [{ ...expected[0], salary: [10000, 10000] }]]) {
    const result = await execute(rows);
    assert.equal(result.exitCode, 1, 'Stale or incomplete production data must fail the workflow');
    assert.equal(result.evidence, null);
  }
});
