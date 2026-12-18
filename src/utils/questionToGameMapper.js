export const GAME_TYPES = {
  TEN_FRAME_FISHING: 'TEN_FRAME_FISHING',
  NUMBER_LINE_ICE: 'NUMBER_LINE_ICE',
  DIG_ICE_COUNT: 'DIG_ICE_COUNT',
  SLED_EQUATION: 'SLED_EQUATION',
  ICE_CARDS_2X2: 'ICE_CARDS_2X2',
};

const EXCLUSION_CUES =
  /(còn lại|còn mấy|bớt|cho đi|cho bạn|ăn mất|bay đi|ít hơn|nhiều hơn|hơn kém|so sánh|trừ)/i;

const ADDITION_CUES = /(thêm|cộng|gộp|tất cả|cả hai|lấy thêm)/i;

/**
 * Extracts two addends (a, b) from an addition expression or Vietnamese word problem.
 * Returns null if excluded or not recognized.
 */
export function extractAdditionOperands(content) {
  if (!content || typeof content !== 'string') return null;
  if (EXCLUSION_CUES.test(content)) return null;

  // 1. Direct math expression: "2 + 5 = ?" or "2 + 5"
  const exprMatch = content.match(/(\d+)\s*\+\s*(\d+)/);
  if (exprMatch) {
    return { a: Number(exprMatch[1]), b: Number(exprMatch[2]) };
  }

  // 2. Word problem with two numbers and explicit addition/total cues (no standalone "và")
  if (ADDITION_CUES.test(content)) {
    const nums = content.match(/\d+/g);
    if (nums && nums.length === 2) {
      return { a: Number(nums[0]), b: Number(nums[1]) };
    }
  }

  return null;
}

/**
 * Maps a practice question to a mini-game interactionType.
 * Always ensures the expected sum matches one of the original options;
 * otherwise falls back to ICE_CARDS_2X2.
 * In DEV mode, `forcedType` can override the chosen game for valid addition questions.
 */
export function mapQuestionToGame(
  question,
  prevType = null,
  forcedType = null,
) {
  const options = Array.isArray(question?.options) ? question.options : [];
  const operands = extractAdditionOperands(question?.content);

  if (!operands) {
    if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
      console.warn(
        '[DuckBearGame] Unrecognized question, falling back to 2x2:',
        question?.content,
      );
    }
    return { interactionType: GAME_TYPES.ICE_CARDS_2X2, operands: null };
  }

  const sum = operands.a + operands.b;
  const matchingOption = options.find(
    (o) => Number(String(o.content).trim()) === sum,
  );
  if (!matchingOption) {
    return { interactionType: GAME_TYPES.ICE_CARDS_2X2, operands: null };
  }

  const isDev = typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV);
  if (
    isDev &&
    forcedType &&
    Object.values(GAME_TYPES).includes(forcedType)
  ) {
    return {
      interactionType: forcedType,
      operands,
      targetSum: sum,
      matchingOptionId: matchingOption.id,
    };
  }

  const candidates = [];
  if (sum <= 10) {
    candidates.push(
      GAME_TYPES.TEN_FRAME_FISHING,
      GAME_TYPES.NUMBER_LINE_ICE,
      GAME_TYPES.DIG_ICE_COUNT,
      GAME_TYPES.SLED_EQUATION,
    );
  } else if (sum <= 20) {
    candidates.push(GAME_TYPES.NUMBER_LINE_ICE);
  }

  const chosen =
    candidates.find((t) => t !== prevType) ??
    candidates[0] ??
    GAME_TYPES.ICE_CARDS_2X2;

  return {
    interactionType: chosen,
    operands,
    targetSum: sum,
    matchingOptionId: matchingOption.id,
  };
}
