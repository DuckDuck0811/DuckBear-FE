import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_TYPES,
  extractAdditionOperands,
  mapQuestionToGame,
} from './questionToGameMapper.js';

const sampleOptions = [
  { id: 'a', content: '6' },
  { id: 'b', content: '7' },
  { id: 'c', content: '8' },
  { id: 'd', content: '9' },
];

test('extracts operands from direct addition expression', () => {
  assert.deepEqual(extractAdditionOperands('2 + 5 = ?'), { a: 2, b: 5 });
});

test('extracts operands from valid Vietnamese addition word problem', () => {
  assert.deepEqual(
    extractAdditionOperands('Có 3 con cá, câu thêm 4 con. Có tất cả mấy con?'),
    { a: 3, b: 4 },
  );
});

test('rejects trap word problems with exclusion cues or standalone "và"', () => {
  assert.equal(
    extractAdditionOperands('Hà có 5 kẹo và 3 bánh, ai nhiều hơn?'),
    null,
  );
  assert.equal(
    extractAdditionOperands('Mai có 5 quả táo, cho bạn 2 quả. Còn lại mấy quả?'),
    null,
  );
  assert.equal(
    extractAdditionOperands('Có 7 con chim, bay đi 2 con. Còn mấy con?'),
    null,
  );
});

test('falls back to ICE_CARDS_2X2 when question is unrecognized', () => {
  const res = mapQuestionToGame({
    content: 'Hình nào là hình vuông?',
    options: [{ id: 'a', content: 'Hình A' }],
  });
  assert.equal(res.interactionType, GAME_TYPES.ICE_CARDS_2X2);
});

test('falls back to ICE_CARDS_2X2 when sum is not in options', () => {
  const res = mapQuestionToGame({
    content: '2 + 5 = ?',
    options: [{ id: 'a', content: '10' }, { id: 'b', content: '11' }],
  });
  assert.equal(res.interactionType, GAME_TYPES.ICE_CARDS_2X2);
});

test('avoids repeating the same game type consecutively', () => {
  const q = { content: '2 + 5 = ?', options: sampleOptions };
  const first = mapQuestionToGame(q, null);
  const second = mapQuestionToGame(q, first.interactionType);
  assert.notEqual(first.interactionType, second.interactionType);
});
