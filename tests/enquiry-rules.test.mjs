import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalisePhone, validateEnquiry, cleanText } from '../shared/enquiry-rules.mjs';

test('normalisePhone accepts common Indian mobile formats', () => {
  for (const input of ['9876543210', '98765 43210', '+91 98765 43210', '+919876543210', '09876543210', '0091 98765 43210', '91 98765 43210', '(+91) 98765-43210']) {
    assert.equal(normalisePhone(input), '9876543210', input);
  }
});

test('normalisePhone rejects invalid numbers', () => {
  for (const input of ['', '12345', '5876543210', '98765432101', 'abcdefghij', '+1 415 555 0100', '044 2246 1234']) {
    assert.equal(normalisePhone(input), null, input);
  }
});

test('cleanText strips control and bidi characters', () => {
  assert.equal(cleanText('  Priya\u0000 \u202eS  '), 'Priya S');
  assert.equal(cleanText('line1\r\nline2\n\n\n\nline3', { multiline: true }), 'line1\nline2\n\nline3');
});

test('validateEnquiry accepts a complete request and normalises it', () => {
  const r = validateEnquiry({ name: '  Priya   S ', phone: '+91 98765 43210', topic: 'yoga', callback: 'evening', note: 'Prefer weekdays', consent: 'yes' });
  assert.equal(r.ok, true);
  assert.deepEqual(r.data, { name: 'Priya S', phone: '9876543210', topic: 'yoga', callback: 'evening', note: 'Prefer weekdays' });
});

test('validateEnquiry allows Tamil names and initials', () => {
  assert.equal(validateEnquiry({ name: 'தாமரைச்செல்வி', phone: '9876543210', consent: true }).ok, true);
  assert.equal(validateEnquiry({ name: 'K. R. Meena', phone: '9876543210', consent: true }).ok, true);
});

test('validateEnquiry reports each problem with a helpful message', () => {
  const r = validateEnquiry({ name: '', phone: '123', topic: 'surgery', callback: 'midnight', note: 'see http://spam.example', consent: '' });
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(r.errors).sort(), ['callback', 'consent', 'name', 'note', 'phone', 'topic']);
  assert.match(r.errors.phone, /10-digit/);
});

test('validateEnquiry rejects over-long notes and markup in names', () => {
  assert.ok(validateEnquiry({ name: 'A', phone: '9876543210', consent: true }).errors.name);
  assert.ok(validateEnquiry({ name: '<script>x</script>', phone: '9876543210', consent: true }).errors.name);
  assert.ok(validateEnquiry({ name: 'Priya', phone: '9876543210', note: 'x'.repeat(301), consent: true }).errors.note);
});
