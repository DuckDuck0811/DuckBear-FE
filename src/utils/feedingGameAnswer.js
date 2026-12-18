import { GAME_TYPES } from './questionToGameMapper.js';

export function isFeedingGameEnabled() {
  return (
    typeof import.meta !== 'undefined' &&
    import.meta.env?.VITE_ENABLE_FEEDING_GAME === 'true'
  );
}

/**
 * Ensures onAnswer is called at most once per question (recording the first attempt).
 * Subsequent retries evaluate locally against firstResult.correctOptionId.
 */
export function createFirstAttemptTracker(onAnswer) {
  const firstResults = new Map();

  return async function submitAttempt(questionId, selectedOptionId) {
    if (!firstResults.has(questionId)) {
      const res = await onAnswer(questionId, selectedOptionId);
      firstResults.set(questionId, res);
      return { ...res, isFirstAttempt: true };
    }
    const first = firstResults.get(questionId);
    return {
      ...first,
      isCorrect: selectedOptionId === first.correctOptionId,
      isFirstAttempt: false,
    };
  };
}

export function resolveGameComponentKey(interactionType) {
  if (interactionType === GAME_TYPES.TEN_FRAME_FISHING) {
    return GAME_TYPES.TEN_FRAME_FISHING;
  }
  if (interactionType === GAME_TYPES.NUMBER_LINE_ICE) {
    return GAME_TYPES.NUMBER_LINE_ICE;
  }
  return GAME_TYPES.ICE_CARDS_2X2;
}


export function computeFeedingStars(firstTryCorrect, total) {
  if (!total || total <= 0) return 1;
  if (firstTryCorrect >= total) return 3;
  if (firstTryCorrect / total >= 0.6) return 2;
  return 1;
}
