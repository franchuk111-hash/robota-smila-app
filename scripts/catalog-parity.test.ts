import assert from 'node:assert/strict';
import { compareCatalogs } from '../lib/catalog-parity';

const a = { id: 1, title: 'A', salary: [1, 2] };
const b = { id: 2, title: 'B', salary: [3, 4] };
assert.deepEqual(compareCatalogs([a, b], [b, a], []), { added: [], errors: [] });
assert.deepEqual(compareCatalogs([a], [a, b], [2]), { added: ['2'], errors: [] });
assert.equal(compareCatalogs([a], [a, b], []).errors.length, 1, 'non-manual addition fails');
assert.equal(compareCatalogs([a, b], [a], [2]).errors[0], 'missing vacancy 2');
assert.equal(compareCatalogs([a], [{ ...a, salary: [1, 3] }], [1]).errors[0], 'changed vacancy 1');
console.log('PASS: catalog parity allows only manual additions.');
