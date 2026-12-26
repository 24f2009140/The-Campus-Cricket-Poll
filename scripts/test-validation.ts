import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  computePercentages,
  isValidChoice,
  isValidRollNumber,
  isValidTokenHash,
  normalizeRollNumber,
} from '../src/lib/validation.ts';
import { parsePastedRoll, validateRollDigits } from '../src/lib/rollNumber.ts';

function run() {
  let passed = 0;
  const test = (name: string, fn: () => void) => {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  };

  // 1. CinePoll roll-number regex rules
  test('accepts valid JNTUH Manthani roll numbers across all 6 branches and years', () => {
    const valid = [
      '24VD1A6601', // CSM
      '24VD1A0571', // CSE max tail
      '25VD5A0215', // EEE lateral entry
      '26VD1A0109', // Civil
      '25VD1A0345', // Mechanical
      '26VD5A2560', // Mining
    ];
    for (const roll of valid) {
      assert.equal(isValidRollNumber(roll), true, `Expected valid: ${roll}`);
    }
  });

  test('rejects invalid roll numbers (wrong year, college, section, branch, tail)', () => {
    const invalid = [
      '23VD1A6601', // year 23
      '27VD1A6601', // year 27
      '24AB1A6601', // wrong college code
      '24VD2A6601', // section 2
      '24VD1A9901', // invalid branch code
      '24VD1A6600', // tail 00
      '24VD1A6672', // tail 72
      '24VD1A66A1', // non-digit tail
      '24VD1A661',  // too short
    ];
    for (const roll of invalid) {
      assert.equal(isValidRollNumber(roll), false, `Expected invalid: ${roll}`);
    }
  });

  test('normalizes whitespace and casing', () => {
    assert.equal(normalizeRollNumber(' 24vd1a6601 '), '24VD1A6601');
  });

  test('parsePastedRoll handles full 10-char roll and 7-digit shorthand', () => {
    assert.deepEqual(parsePastedRoll('24vd1a6601'), ['2', '4', '1', '6', '6', '0', '1']);
    assert.deepEqual(parsePastedRoll('2510542'), ['2', '5', '1', '0', '5', '4', '2']);
    assert.equal(parsePastedRoll('INVALIDROLL'), null);
  });

  test('validateRollDigits detects branch label and invalid slots', () => {
    const ok = validateRollDigits(['2', '4', '1', '6', '6', '0', '1']);
    assert.equal(ok.isValid, true);
    assert.equal(ok.branchLabel, 'CSM');
    assert.equal(ok.rollNumber, '24VD1A6601');

    const bad = validateRollDigits(['2', '3', '2', '9', '9', '8', '0']);
    assert.equal(bad.isValid, false);
    assert.ok(bad.messages.length > 0);
  });

  // 2. Choice validation
  test('accepts only YES and NO choices', () => {
    assert.equal(isValidChoice('YES'), true);
    assert.equal(isValidChoice('NO'), true);
    assert.equal(isValidChoice('yes'), false);
    assert.equal(isValidChoice('MAYBE'), false);
    assert.equal(isValidChoice(''), false);
  });

  // 3. Token hash format validation
  test('validates SHA-256 hex token hashes', () => {
    const validHash = crypto.createHash('sha256').update('sample-token').digest('hex');
    assert.equal(isValidTokenHash(validHash), true);
    assert.equal(isValidTokenHash('not-a-hash'), false);
    assert.equal(isValidTokenHash(validHash.toUpperCase()), false);
  });

  // 4. Scoreboard percentage calculation
  test('handles zero-vote state cleanly', () => {
    const zero = computePercentages(0, 0);
    assert.equal(zero.totalVotes, 0);
    assert.equal(zero.counts.YES, 0);
    assert.equal(zero.counts.NO, 0);
    assert.equal(zero.percentages.YES, 0);
    assert.equal(zero.percentages.NO, 0);
  });

  test('computes 75/25 split accurately', () => {
    const r = computePercentages(75, 25);
    assert.equal(r.totalVotes, 100);
    assert.equal(r.percentages.YES, 75);
    assert.equal(r.percentages.NO, 25);
  });

  test('keeps YES + NO percentages summing to 100% on repeating decimals', () => {
    const r = computePercentages(1, 2);
    assert.equal(r.totalVotes, 3);
    assert.equal(r.percentages.YES, 33.3);
    assert.equal(r.percentages.NO, 66.7);
    assert.equal(Math.round((r.percentages.YES + r.percentages.NO) * 10) / 10, 100);
  });

  console.log(`\nALL ${passed} VALIDATION TESTS PASSED.`);
}

run();
