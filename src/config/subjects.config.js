export const subjectTranslationKeys = Object.freeze({
  Toán: "math",
  "Tiếng Việt": "vietnamese",
  "Ngữ Văn": "literature",
  "Ngữ văn": "literature",
  "Tiếng Anh": "english",
  "Đạo đức": "ethics",
  "Tự nhiên và Xã hội": "natureSociety",
  "Khoa học": "science",
  "Lịch sử": "history",
  "Địa lí": "geography",
  "Lịch sử và Địa lí": "historyGeography",
  "Vật lí": "physics",
  "Hóa học": "chemistry",
  "Sinh học": "biology",
  "Tin học": "informatics",
  "Công nghệ": "technology",
  "Giáo dục công dân": "civicEducation",
  "Giáo dục kinh tế và pháp luật": "economicsLaw",
  "Âm nhạc": "music",
  "Mĩ thuật": "arts",
  "Giáo dục thể chất": "physicalEducation",
  "Hoạt động trải nghiệm": "experientialActivities",
});

export async function fetchBaseSubjects() {
  const { api } = await import("../services/api.js");
  return api("/books/base-subjects");
}

export function normalizeSubject(subject) {
  return typeof subject === "string" ? subject.trim().toLowerCase() : "";
}

export function getSubjectLabel(subject, t) {
  const normalized = normalizeSubject(subject);
  const translationKey = Object.entries(subjectTranslationKeys).find(
    ([name]) => normalizeSubject(name) === normalized,
  )?.[1];
  return translationKey
    ? t(`booksPage.subjects.${translationKey}`)
    : subject?.trim() || "";
}

export function buildBookSubjectOptions(primarySubjects, bookSubjects, t) {
  return [
    ...new Set([
      ...primarySubjects,
      ...bookSubjects.map((subject) => subject?.trim()).filter(Boolean),
    ]),
  ]
    .sort((a, b) => a.localeCompare(b, "vi"))
    .map((value) => ({
      title: subjectTranslationKeys[value]
        ? t(`booksPage.subjects.${subjectTranslationKeys[value]}`)
        : value,
      value,
    }));
}

export function buildFlashcardSubjectOptions(
  baseSubjects,
  bookSubjects,
  t,
  noSubjectLabel,
  currentSubject = "",
) {
  const subjectsByNormalizedName = new Map();
  for (const subject of baseSubjects) {
    subjectsByNormalizedName.set(normalizeSubject(subject), subject);
  }
  for (const subject of [...bookSubjects, currentSubject]) {
    if (typeof subject !== "string" || !subject.trim()) continue;
    const trimmedSubject = subject.trim();
    const normalized = normalizeSubject(trimmedSubject);
    if (!subjectsByNormalizedName.has(normalized)) {
      subjectsByNormalizedName.set(normalized, trimmedSubject);
    }
  }

  return [
    { title: noSubjectLabel, value: "" },
    ...[...subjectsByNormalizedName.values()]
      .sort((a, b) => a.localeCompare(b, "vi"))
      .map((value) => ({ title: getSubjectLabel(value, t), value })),
  ];
}

export function buildDeckSubjectFilterOptions(decks, t) {
  const subjectsByNormalizedName = new Map();
  for (const deck of decks) {
    if (typeof deck.subject !== "string" || !deck.subject.trim()) continue;
    const subject = deck.subject.trim();
    const normalized = normalizeSubject(subject);
    if (!subjectsByNormalizedName.has(normalized)) {
      subjectsByNormalizedName.set(normalized, subject);
    }
  }

  return [...subjectsByNormalizedName.values()]
    .sort((a, b) => a.localeCompare(b, "vi"))
    .map((value) => ({ label: getSubjectLabel(value, t), value }));
}

export function getSubjectOptionValue(subject, options) {
  if (typeof subject !== "string" || !subject.trim()) return "";
  const normalized = normalizeSubject(subject);
  return (
    options.find(
      (option) =>
        typeof option.value === "string" &&
        normalizeSubject(option.value) === normalized,
    )?.value ?? subject.trim()
  );
}
