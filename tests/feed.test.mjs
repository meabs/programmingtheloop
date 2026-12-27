import test from 'node:test';
import assert from 'node:assert/strict';
import { toFeedFinding } from '../src/lib/feed.ts';
import { toResultPoint } from '../src/lib/results.ts';

const record = {
  id: 'T-1', statement: 'It fell.', value: '−31.2 pts', limits: ['one model'], source: 'https://example.com/',
  interval: { low: '−40.8 pts', high: '−21.9 pts', method: 'bootstrap' },
};
const feed = (f) => JSON.parse(JSON.stringify(toFeedFinding(f, toResultPoint(f))));

test('a finding carries its published strings and the plot’s reading of them', () => {
  const f = feed(record);
  assert.deepEqual(f.interval, record.interval);
  assert.deepEqual(f.result, { unit: 'pts', est: -31.2, low: -40.8, high: -21.9, status: 'excludes-null' });
});

test('an adjusted null result stays a null result', () => {
  const f = feed({ ...record, interval: { ...record.interval, method: 'no measurable difference after Holm' } });
  assert.equal(f.result.status, 'no-difference');
});

test('no interval means no result, and a sample of zero is kept', () => {
  const f = feed({ ...record, interval: undefined, n: 0 });
  assert.ok(!('result' in f) && !('interval' in f));
  assert.equal(f.sample, '0');
});
