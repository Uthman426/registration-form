import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from './validate.mjs';

const TODAY = new Date('2026-12-17T12:00:00Z');
const good = { firstName: 'Adaeze', surname: 'Okafor', email: 'ada@example.com', phone: '08031234567', dateOfBirth: '2000-05-10', state: 'Lagos', education: 'hnd-bachelors', motivation: 'I want to learn practical skills and use them in my community.', consent: true };
const run = (patch) => validate({ ...good, ...patch }, TODAY);
const passes = (k, list) => list.forEach((v) => assert.equal(run({ [k]: v }).errors[k], undefined, `rejected ${v}`));
const fails = (k, list) => list.forEach((v) => assert.ok(run({ [k]: v }).errors[k], `accepted ${v}`));

test('complete application passes', () => assert.deepEqual(run({}).errors, {}));
test('real names pass', () => passes('firstName', ['Anne-Marie', "N'Golo", 'N’Golo', 'Ọlásùnkànmí', 'Ọ̀ṣúndáre', 'St. John', 'Abdul Rahman', 'O']));
test('bad names fail', () => fails('firstName', ['', '   ', 'John3', '-Ada', '<script>', 'a@b', 'A'.repeat(101), 42, null]));
test('surname is optional for single-name applicants', () => assert.ok(run({ surname: '' }).ok));
test('Nigerian phone formats normalise to one value', () => {
  for (const p of ['08031234567', '0803 123 4567', '0803-123-4567', '+2348031234567', '+234 (0) 803 123 4567', '2348031234567', '002348031234567'])
    assert.equal(run({ phone: p }).values.phone, '+2348031234567', p);
});
test('other mobile prefixes and foreign numbers pass', () => passes('phone', ['07012345678', '08123456789', '09012345678', '09161234567', '+44 7911 123456']));
test('bad phones fail', () => fails('phone', ['', '0803123456', '080312345678', '8031234567', '+234803123456', '06031234567', '0803ABC4567', '++2348031234567']));
test('emails', () => {
  passes('email', ["o'brien@example.com", 'a.b+tag@mail.unilorin.edu.ng', ' ada@example.com ']);
  fails('email', ['ada', 'ada@', 'ada@localhost', 'a b@example.com', 'a..b@example.com', '.a@example.com', 'a@@example.com', 'a@-x.com']);
});
test('age boundaries', () => {
  passes('dateOfBirth', ['2008-12-17', '1990-12-18']);
  fails('dateOfBirth', ['2008-12-18', '1990-12-17', '2030-01-01']);
});
test('impossible or badly formatted dates fail', () => fails('dateOfBirth', ['2001-02-29', '2000-13-01', '10/05/2000', '']));
test('leap day birthday passes', () => passes('dateOfBirth', ['2004-02-29']));
test('state spellings', () => {
  passes('state', ['lagos', 'Lagos State', 'Akwa-Ibom', 'Abuja', 'fct', 'Nassarawa']);
  fails('state', ['', 'London', 'constructor']);
});
test('motivation length limits', () => {
  passes('motivation', ['a'.repeat(50), 'a'.repeat(1000)]);
  fails('motivation', ['a'.repeat(49), 'a'.repeat(1001), ' '.repeat(80)]);
});
test('optional gender and required consent', () => {
  passes('gender', ['', 'female']); fails('gender', ['x']); fails('consent', [false, 'true', undefined]);
});
test('empty or missing input does not crash', () => { assert.equal(validate(null, TODAY).ok, false); assert.equal(validate(undefined, TODAY).ok, false); });
