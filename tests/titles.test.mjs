import { test } from 'node:test';
import assert from 'node:assert/strict';
import { displayTitle } from '../src/lib/titles.ts';

test('drops a trailing experiment id', () => {
  assert.equal(displayTitle('Can manipulated evidence mislead an AI security agent? (experiment EM)'), 'Can manipulated evidence mislead an AI security agent?');
});
test('drops a bare trailing id', () => {
  assert.equal(displayTitle('Does it beat cloning? (HR-2)'), 'Does it beat cloning?');
  assert.equal(displayTitle('Does it add value? (TRX2)'), 'Does it add value?');
});
test('keeps the pilot or round, without the id', () => {
  assert.equal(displayTitle('Spec first, and an AI approver (pilot EGM)'), 'Spec first, and an AI approver (pilot)');
  assert.equal(displayTitle('Me vs my AI agent? (ELC, round 1)'), 'Me vs my AI agent? (round 1)');
});
test('keeps other parentheses and titles without an id', () => {
  assert.equal(displayTitle('Skills (and what they cost)'), 'Skills (and what they cost)');
  assert.equal(displayTitle('Plain title'), 'Plain title');
});
