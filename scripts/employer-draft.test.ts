import assert from 'node:assert/strict';
import { employerDraft, parseSalary } from '../lib/employer-draft';
import { prepareManualVacancies } from './manual-vacancies';

assert.deepEqual(parseSalary('16000 – 20000'), [16000, 20000]);
assert.deepEqual(parseSalary('16 000 – 20 000 грн'), [16000, 20000]);
assert.deepEqual(parseSalary('від 15000'), [15000, 15000]);
assert.deepEqual(parseSalary(''), [0, 0]);

const form = { name: 'Олена', phone: '+380 67 000 00 00', vacancy: 'Швачка', company: 'ТОВ Тест', message: 'Зарплата: 16000 – 20000. Шиття постільної білизни.' };
const draft = employerDraft(form);
assert.equal(draft.cat, 'robitnyk');
assert.equal(draft.short, 'Шиття постільної білизни.');
assert.deepEqual(draft.salary, [16000, 20000]);
const json = JSON.stringify(draft);
assert.ok(!json.includes('Олена') && !json.includes('380'), 'no name or phone in draft');
assert.equal(prepareManualVacancies([draft], [])[0].cat, 'robitnyk');
assert.deepEqual(employerDraft({ ...form, message: 'Зарплата: . Опис' }).salary, [0, 0]);
console.log('PASS: employer draft parses salary, picks category, passes validation, no PII.');
