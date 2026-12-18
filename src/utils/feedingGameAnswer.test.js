import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFirstAttemptTracker,
  resolveGameComponentKey,
} from './feedingGameAnswer.js';
import { GAME_TYPES } from './questionToGameMapper.js';

test('records first wrong attempt and calls onAnswer only once (PracticeSessionView flow)', async () => {
  let callCount = 0;
  const mockPracticeAnswer = async (_qId, optId) => {
    callCount += 1;
    return {
      isCorrect: optId === 'b',
      correctOptionId: 'b',
      explanation: '2 + 5 = 7',
    };
  };

  const submit = createFirstAttemptTracker(mockPracticeAnswer);
  const first = await submit(1, 'a'); // wrong
  const second = await submit(1, 'b'); // retry right

  assert.equal(callCount, 1);
  assert.equal(first.isCorrect, false);
  assert.equal(first.isFirstAttempt, true);
  assert.equal(second.isCorrect, true);
  assert.equal(second.isFirstAttempt, false);
});

test('records first wrong attempt and calls onAnswer only once (LessonQuickQuizDialog flow)', async () => {
  let callCount = 0;
  const mockQuickQuizAnswer = async (_qId, optId) => {
    callCount += 1;
    return {
      isCorrect: optId === 'c',
      correctOptionId: 'c',
      explanation: '3 + 4 = 7',
    };
  };

  const submit = createFirstAttemptTracker(mockQuickQuizAnswer);
  const first = await submit(10, 'a');
  const second = await submit(10, 'c');

  assert.equal(callCount, 1);
  assert.equal(first.isCorrect, false);
  assert.equal(second.isCorrect, true);
});

test('falls back to ICE_CARDS_2X2 for unknown interactionType', () => {
  assert.equal(resolveGameComponentKey('UNKNOWN_TYPE'), GAME_TYPES.ICE_CARDS_2X2);
  assert.equal(resolveGameComponentKey(null), GAME_TYPES.ICE_CARDS_2X2);
});


import { computeFeedingStars } from './feedingGameAnswer.js';

test('computeFeedingStars returns 3 for 100%, 2 for >= 60%, 1 otherwise', () => {
  assert.equal(computeFeedingStars(5, 5), 3);
  assert.equal(computeFeedingStars(3, 5), 2);
  assert.equal(computeFeedingStars(2, 5), 1);
  assert.equal(computeFeedingStars(0, 5), 1);
});
