import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHANGE_TYPES,
  DIFFICULTY_CONFIGS,
  generateRound,
  validateRound,
  evaluateRound,
} from '../js/games/sceneShift/engine.js';

test('All difficulty levels generate valid rounds within spec bounds', () => {
  for (const [diffId, cfg] of Object.entries(DIFFICULTY_CONFIGS)) {
    for (let i = 0; i < 20; i++) {
      const round = generateRound(diffId);
      const check = validateRound(round);
      assert.equal(check.valid, true, `${diffId} round invalid: ${check.reason}`);
      assert.ok(
        round.originalItems.length >= cfg.minObjects && round.originalItems.length <= cfg.maxObjects,
        `${diffId} object count out of range: ${round.originalItems.length}`
      );
      assert.ok(
        round.expectedChanges.length >= cfg.minChanges && round.expectedChanges.length <= cfg.maxChanges,
        `${diffId} change count out of range: ${round.expectedChanges.length}`
      );
      assert.equal(round.observationSeconds, cfg.observationSeconds);
    }
  }
});

test('All three change types are generated and validated properly', () => {
  for (const type of Object.values(CHANGE_TYPES)) {
    const round = generateRound('medium', { forcedChangeType: type });
    const check = validateRound(round);
    assert.equal(check.valid, true);
    assert.ok(round.expectedChanges.every((c) => c.type === type));
  }
});

test('evaluateRound rewards exact matches, penalizes wrong guesses, and deduplicates', () => {
  const round = generateRound('medium');
  const perfectSelections = round.expectedChanges.map((c) => ({
    objectId: c.objectId,
    type: c.type,
  }));

  const perfectEval = evaluateRound(round, perfectSelections);
  assert.equal(perfectEval.correctCount, 2);
  assert.equal(perfectEval.incorrectCount, 0);
  assert.equal(perfectEval.missedCount, 0);
  assert.equal(perfectEval.accuracy, 100);
  assert.equal(perfectEval.score, 250); // 2 * 100 + 50 perfect bonus
  assert.equal(perfectEval.isPerfect, true);

  // Duplicate selection for same object should not double-score
  const dupEval = evaluateRound(round, [
    ...perfectSelections,
    perfectSelections[0],
  ]);
  assert.equal(dupEval.correctCount, 2);
  assert.equal(dupEval.score, 250);

  // Wrong type + false positive should reduce score and accuracy
  const unchangedObj = round.modifiedItems.find(
    (item) => !round.expectedChanges.some((c) => c.objectId === item.objectId)
  );
  const wrongType =
    round.expectedChanges[0].type === CHANGE_TYPES.DISAPPEARED
      ? CHANGE_TYPES.APPEARED
      : CHANGE_TYPES.DISAPPEARED;

  const mixedEval = evaluateRound(round, [
    { objectId: round.expectedChanges[0].objectId, type: wrongType },
    { objectId: unchangedObj.objectId, type: CHANGE_TYPES.MOVED },
  ]);

  assert.equal(mixedEval.correctCount, 0);
  assert.equal(mixedEval.incorrectCount, 2);
  assert.equal(mixedEval.missedCount, 1);
  assert.equal(mixedEval.accuracy, 0);
  assert.equal(mixedEval.score, 0);
});
