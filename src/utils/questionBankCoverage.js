export function filterQuestionBankUnits(units, filter = "ALL") {
  return units
    .map((unit) => ({
      ...unit,
      visibleLessons: (unit.lessons || []).flatMap((lesson, index) => {
        const hasQuestions = Number(lesson?._count?.questions) > 0;
        if (filter === "FILLED" && !hasQuestions) return [];
        if (filter === "EMPTY" && hasQuestions) return [];
        return [{ lesson, index }];
      }),
    }))
    .filter((unit) => unit.visibleLessons.length);
}
