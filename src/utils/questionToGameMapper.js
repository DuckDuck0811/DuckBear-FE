export const GAME_TYPES = {
  TEN_FRAME_FISHING: 'TEN_FRAME_FISHING',
  NUMBER_LINE_ICE: 'NUMBER_LINE_ICE',
  ICE_CARDS_2X2: 'ICE_CARDS_2X2',
};

/**
 * Extracts two addends (a, b) from an addition expression or Vietnamese word problem.
 * Returns null if not recognized.
 */
export function extractAdditionOperands(content) {
  if (!content || typeof content !== 'string') return null;

  // 1. Direct math expression: "2 + 5 = ?" or "2 + 5"
  const exprMatch = content.match(/(\d+)\s*\+\s*(\d+)/);
  if (exprMatch) {
    return { a: Number(exprMatch[1]), b: Number(exprMatch[2]) };
  }

  // 2. Word problem with two numbers and addition keywords
  const hasAddCue = /(thêm|cộng|gộp|tất cả|cả hai|và|nữa|lấy thêm)/i.test(content);
  if (hasAddCue) {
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
 */
export function mapQuestionToGame(question, prevType = null) {
  const options = Array.isArray(question?.options) ? question.options : [];
  const operands = extractAdditionOperands(question?.content);

  if (!operands) {
    if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
      console.warn('[DuckBearGame] Unrecognized question, falling back to 2x2:', question?.content);
    }
    return { interactionType: GAME_TYPES.ICE_CARDS_2X2, operands: null };
  }

  const sum = operands.a + operands.b;
  const matchingOption = options.find((o) => Number(String(o.content).trim()) === sum);
  if (!matchingOption) {
    return { interactionType: GAME_TYPES.ICE_CARDS_2X2, operands: null };
  }

  // Pick between TEN_FRAME_FISHING (sum <= 10) and NUMBER_LINE_ICE (sum <= 20), avoiding consecutive repeats
  const candidates = [];
  if (sum <= 10) candidates.push(GAME_TYPES.TEN_FRAME_FISHING);
  if (sum <= 20) candidates.push(GAME_TYPES.NUMBER_LINE_ICE);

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
