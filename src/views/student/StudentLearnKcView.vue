<template>
  <StudentDashboardLayout>
    <v-container class="learn-page py-6 px-4 px-md-8">
      <div class="learn-topbar mb-5">
        <v-btn
          variant="text"
          color="primary"
          prepend-icon="mdi-arrow-left"
          to="/student/path"
        >
          {{ isEn ? 'Back to learning path' : 'Quay lại lộ trình' }}
        </v-btn>
        <div class="lesson-steps" aria-label="Learning progress">
          <div class="lesson-steps__step is-active"><span>1</span><small>{{ isEn ? 'Learn' : 'Học' }}</small></div>
          <div class="lesson-steps__line" :class="{ 'is-active': activeTab === 'practice' }" />
          <div class="lesson-steps__step" :class="{ 'is-active': activeTab === 'practice' }"><span>2</span><small>{{ isEn ? 'Practice' : 'Luyện tập' }}</small></div>
        </div>
      </div>

      <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4 rounded" />
      <v-alert v-else-if="loadError" type="error" variant="tonal" rounded="xl" class="mb-4">
        <div class="d-flex flex-wrap align-center justify-space-between ga-2">
          <span>{{ loadError }}</span>
          <v-btn size="small" variant="text" @click="loadKc">{{ isEn ? 'Retry' : 'Thử lại' }}</v-btn>
        </div>
      </v-alert>

      <template v-else-if="data">
        <header class="lesson-heading mb-6">
          <div class="d-flex flex-wrap align-center ga-2 mb-3">
            <v-chip size="small" color="primary" variant="tonal" prepend-icon="mdi-book-open-variant">
              {{ data.kc.subject || (isEn ? 'Subject' : 'Môn học') }}
              {{ data.kc.gradeLevel ? `· ${isEn ? 'Grade' : 'Lớp'} ${data.kc.gradeLevel}` : '' }}
            </v-chip>
            <span class="lesson-heading__code">{{ data.kc.code }}</span>
          </div>
          <h1 class="text-h4 font-weight-bold mb-2">{{ data.kc.name }}</h1>
          <p class="text-body-1 text-medium-emphasis mb-0">{{ activeTab === 'learn' ? (isEn ? 'Read one idea at a time, pause to recall it, and ask for another explanation whenever you need.' : 'Đọc từng ý một, dừng lại tự nhớ lại, và hỏi giải thích thêm khi em cần.') : (isEn ? 'Answer each question and review the explanation.' : 'Trả lời từng câu và xem giải thích sau mỗi lượt.') }}</p>
        </header>

        <section class="memory-panel mb-5" aria-live="polite">
          <div class="memory-panel__top">
            <div class="memory-panel__status">
              <v-icon :icon="progressIcon" :color="progressColor" size="22" />
              <div>
                <div class="memory-panel__title">{{ progressLabel }}</div>
                <div class="memory-panel__detail">{{ progressDetail }}</div>
              </div>
            </div>
            <v-chip v-if="data.progress.attemptCount" size="small" variant="tonal" :color="progressColor">
              {{ Math.round((data.progress.masteryScore || 0) * 100) }}% · {{ data.progress.correctCount }}/{{ data.progress.attemptCount }}
            </v-chip>
          </div>
          <v-progress-linear
            v-if="data.progress.attemptCount"
            :model-value="Math.round((data.progress.masteryScore || 0) * 100)"
            :color="progressColor"
            height="6"
            rounded
            class="mt-3"
          />
        </section>

        <v-tabs v-model="activeTab" color="primary" class="learn-tabs mb-5" hide-slider>
          <v-tab value="learn" prepend-icon="mdi-book-open-page-variant" rounded="lg">
            {{ isEn ? 'Lesson content' : 'Nội dung bài học' }}
          </v-tab>
          <v-tab value="practice" prepend-icon="mdi-pencil-outline" rounded="lg">
            {{ isEn ? 'Practice' : 'Bài tập' }}
          </v-tab>
        </v-tabs>

        <v-window v-model="activeTab">
          <v-window-item value="learn">
            <v-card variant="flat" rounded="xl" class="lesson-sheet pa-5 pa-md-8">
              <template v-if="currentReadingSection">
                <div class="reader-progress mb-6">
                  <div class="d-flex align-center justify-space-between ga-3 mb-2">
                    <span class="reader-progress__label">{{ isEn ? `Part ${readingIndex + 1} of ${readingSections.length}` : `Phần ${readingIndex + 1}/${readingSections.length}` }}</span>
                    <span class="reader-progress__hint">{{ isEn ? 'Take your time' : 'Cứ học từ từ nhé' }}</span>
                  </div>
                  <v-progress-linear :model-value="((readingIndex + 1) / readingSections.length) * 100" color="primary" height="6" rounded />
                </div>

                <article class="lesson-content">
                  <div class="lesson-content__eyebrow mb-2">
                    <v-icon icon="mdi-book-open-page-variant" size="16" />
                    <span>{{ currentReadingSection.bookTitle }}<span v-if="currentReadingSection.chapterTitle"> · {{ currentReadingSection.chapterTitle }}</span></span>
                  </div>
                  <h2 class="text-h5 font-weight-bold mb-5">{{ currentReadingSection.lessonTitle }}</h2>
                  <section class="lesson-section" :class="`lesson-section--${currentReadingSection.kind}`">
                    <div class="lesson-section__heading">
                      <v-icon :icon="sectionIcon(currentReadingSection.kind)" size="20" />
                      <h3>{{ readingSectionTitle(currentReadingSection) }}</h3>
                    </div>
                    <div class="selection-hint">
                      <v-icon icon="mdi-cursor-text" size="16" />
                      <span>{{ isEn ? 'Select a sentence to ask for a clearer explanation.' : 'Bôi đen một câu để xem giải thích dễ hiểu hơn.' }}</span>
                    </div>
                    <div
                      ref="readingTextElement"
                      class="lesson-section__text selectable-lesson-text"
                      @mouseup="captureReadingSelection"
                      @touchend="captureReadingSelection"
                      @keyup="captureReadingSelection"
                    >
                      <template v-if="selectedRange?.key === currentReadingSection.key">
                        <span>{{ currentReadingSection.content.slice(0, selectedRange.start) }}</span><mark class="reading-selection">{{ currentReadingSection.content.slice(selectedRange.start, selectedRange.end) }}</mark><span>{{ currentReadingSection.content.slice(selectedRange.end) }}</span>
                      </template>
                      <template v-else>{{ currentReadingSection.content }}</template>
                    </div>
                  </section>
                </article>

                <v-card v-if="selectedText" class="selection-explainer mt-5 pa-4 pa-md-5" variant="flat" rounded="xl" aria-live="polite">
                  <div class="selection-explainer__top">
                    <div class="selection-explainer__heading">
                      <v-icon icon="mdi-text-box-search-outline" color="primary" size="22" />
                      <div>
                        <div class="font-weight-bold">{{ isEn ? 'About the sentence you selected' : 'Câu em đang muốn hiểu rõ hơn' }}</div>
                        <div class="text-caption text-medium-emphasis">{{ isEn ? 'The selected text stays marked in the lesson.' : 'Câu này vẫn được đánh dấu ngay trong bài.' }}</div>
                      </div>
                    </div>
                    <v-btn color="primary" variant="tonal" rounded="lg" prepend-icon="mdi-lightbulb-on-outline" :loading="explanationLoading" :disabled="explanationLoading" @click="explainSelectedText">
                      {{ isEn ? 'Explain more' : 'Giải thích thêm' }}
                    </v-btn>
                  </div>

                  <v-progress-linear v-if="explanationLoading" indeterminate color="primary" rounded class="mt-4" />
                  <v-alert v-if="explanationError" type="error" variant="tonal" density="compact" rounded="lg" class="mt-4 mb-0">
                    {{ explanationError }}
                  </v-alert>

                  <div v-if="explanationAnswer" class="inline-explanation mt-4">
                    <div class="inline-explanation__title">
                      <v-icon icon="mdi-school-outline" color="primary" size="20" />
                      <span>{{ isEn ? 'A clearer explanation' : 'Giải thích dễ hiểu hơn' }}</span>
                    </div>
                    <div class="inline-explanation__answer">
                      <template v-for="(block, blockIndex) in explanationBlocks" :key="blockIndex">
                        <h4 v-if="block.type === 'heading'" class="inline-explanation__subheading">
                          <template v-for="(part, partIndex) in block.parts" :key="partIndex">
                            <strong v-if="part.type === 'strong'">{{ part.text }}</strong>
                            <em v-else-if="part.type === 'em'">{{ part.text }}</em>
                            <span v-else>{{ part.text }}</span>
                          </template>
                        </h4>
                        <p v-else-if="block.type === 'paragraph'" class="inline-explanation__paragraph">
                          <template v-for="(part, partIndex) in block.parts" :key="partIndex">
                            <strong v-if="part.type === 'strong'">{{ part.text }}</strong>
                            <em v-else-if="part.type === 'em'">{{ part.text }}</em>
                            <span v-else>{{ part.text }}</span>
                          </template>
                        </p>
                        <ol v-else-if="block.type === 'ordered-list'" class="inline-explanation__list">
                          <li v-for="(item, itemIndex) in block.items" :key="itemIndex">
                            <template v-for="(part, partIndex) in item" :key="partIndex">
                              <strong v-if="part.type === 'strong'">{{ part.text }}</strong>
                              <em v-else-if="part.type === 'em'">{{ part.text }}</em>
                              <span v-else>{{ part.text }}</span>
                            </template>
                          </li>
                        </ol>
                        <ul v-else-if="block.type === 'unordered-list'" class="inline-explanation__list">
                          <li v-for="(item, itemIndex) in block.items" :key="itemIndex">
                            <template v-for="(part, partIndex) in item" :key="partIndex">
                              <strong v-if="part.type === 'strong'">{{ part.text }}</strong>
                              <em v-else-if="part.type === 'em'">{{ part.text }}</em>
                              <span v-else>{{ part.text }}</span>
                            </template>
                          </li>
                        </ul>
                        <blockquote v-else class="inline-explanation__quote">
                          <template v-for="(part, partIndex) in block.parts" :key="partIndex">
                            <strong v-if="part.type === 'strong'">{{ part.text }}</strong>
                            <em v-else-if="part.type === 'em'">{{ part.text }}</em>
                            <span v-else>{{ part.text }}</span>
                          </template>
                        </blockquote>
                      </template>
                    </div>
                    <div v-if="explanationSources.length" class="inline-explanation__sources mt-4">
                      <div class="text-caption font-weight-bold mb-2">{{ isEn ? 'References' : 'Nguồn tham khảo' }}</div>
                      <div v-for="source in explanationSources" :key="`${source.bookTitle}-${source.chapterTitle}-${source.title}`" class="inline-explanation__source">
                        <v-icon icon="mdi-book-open-variant" size="16" color="primary" />
                        <span>{{ source.title }}<span v-if="source.bookTitle || source.chapterTitle"> · {{ [source.bookTitle, source.chapterTitle].filter(Boolean).join(' · ') }}</span></span>
                      </div>
                    </div>
                  </div>
                </v-card>

                <v-card class="reading-pause mt-6 pa-4 pa-md-5" variant="tonal" color="primary" rounded="xl">
                  <div class="d-flex align-start ga-3">
                    <v-icon icon="mdi-thought-bubble-outline" size="22" class="mt-1" />
                    <div>
                      <div class="font-weight-bold">{{ isEn ? 'Pause and recall' : 'Dừng lại một chút' }}</div>
                      <p class="reading-pause__text mb-0 mt-1">{{ reflectionPrompt }}</p>
                    </div>
                  </div>
                </v-card>

                <div class="lesson-footer lesson-footer--guided mt-6">
                  <v-btn variant="outlined" rounded="lg" prepend-icon="mdi-arrow-left" :disabled="readingIndex === 0" @click="moveReadingBy(-1)">
                    {{ isEn ? 'Previous part' : 'Phần trước' }}
                  </v-btn>
                  <v-btn v-if="readingIndex < readingSections.length - 1" color="primary" rounded="lg" append-icon="mdi-arrow-right" @click="moveReadingBy(1)">
                    {{ isEn ? 'Next part' : 'Phần tiếp theo' }}
                  </v-btn>
                  <v-btn v-else color="primary" rounded="lg" append-icon="mdi-arrow-right" @click="openPractice">
                    {{ isEn ? 'Ready to practice' : 'Sang phần luyện tập' }}
                  </v-btn>
                </div>
              </template>

              <template v-else>
                <div class="lesson-empty-state">
                  <v-icon icon="mdi-book-alert-outline" size="32" color="warning" />
                  <div class="lesson-empty-state__title">
                    {{ isEn ? 'No textbook lesson is linked yet' : 'Chưa có bài giáo trình được gắn cho kiến thức này' }}
                  </div>
                  <p v-if="data.kc.description" class="lesson-empty-state__summary">
                    <strong>{{ isEn ? 'Topic summary:' : 'Mô tả kiến thức:' }}</strong>
                    {{ data.kc.description }}
                  </p>
                </div>

                <v-alert v-if="data.kc.description" type="info" variant="tonal" rounded="lg" class="mt-5">
                  {{ isEn ? 'Ask your teacher or an administrator to link the relevant lesson from an available textbook.' : 'Giáo viên hoặc quản trị viên cần gắn bài học phù hợp từ giáo trình đã có và được cấp quyền truy cập.' }}
                </v-alert>

                <div class="lesson-footer mt-8">
                  <div class="lesson-footer__copy">
                    <v-icon icon="mdi-check-circle-outline" color="success" size="22" />
                    <span>{{ isEn ? 'Ready to check what you learned?' : 'Sẵn sàng thử xem em đã hiểu đến đâu chưa?' }}</span>
                  </div>
                  <v-btn color="primary" rounded="lg" append-icon="mdi-arrow-right" size="large" @click="openPractice">
                    {{ isEn ? 'Go to practice' : 'Sang phần luyện tập' }}
                  </v-btn>
                </div>
              </template>
            </v-card>
          </v-window-item>

          <v-window-item value="practice">
            <v-card variant="flat" rounded="xl" class="lesson-sheet practice-sheet pa-5 pa-md-8">
              <v-progress-linear v-if="generating" indeterminate color="primary" class="mb-5 rounded" />
              <div v-if="generating" class="text-center py-8">
                <v-icon icon="mdi-creation" color="primary" size="40" class="mb-2" />
                <div class="text-h6 font-weight-bold">{{ isEn ? 'Preparing your practice' : 'Đang tạo bài tập cho em' }}</div>
                <div class="text-body-2 text-medium-emphasis mt-1">{{ isEn ? 'Generating questions for this topic…' : 'AI đang tạo câu hỏi theo đúng kiến thức này…' }}</div>
              </div>

              <v-alert v-else-if="practiceError" type="error" variant="tonal" rounded="xl">
                <div class="d-flex flex-wrap align-center justify-space-between ga-2">
                  <span>{{ practiceError }}</span>
                  <v-btn size="small" variant="text" @click="generatePractice">{{ isEn ? 'Try again' : 'Thử tạo lại' }}</v-btn>
                </div>
              </v-alert>

              <DuckBearFeedingGame
                v-else-if="enableFeedingGame && session?.questions?.length"
                :questions="session.questions"
                :on-answer="submitGameAnswer"
                @exit="activeTab = 'learn'"
                @finish="finishPractice"
              />

              <template v-else-if="session && !summary && currentQuestion">
                <div class="d-flex align-center justify-space-between mb-3">
                  <span class="text-subtitle-2 font-weight-bold">
                    {{ isEn ? `Question ${questionIndex + 1} of ${session.questions.length}` : `Câu ${questionIndex + 1}/${session.questions.length}` }}
                  </span>
                  <v-chip size="small" variant="tonal" color="info">{{ isEn ? 'AI generated' : 'Câu hỏi AI tạo' }}</v-chip>
                </div>
                <v-progress-linear :model-value="((questionIndex + 1) / session.questions.length) * 100" color="primary" height="8" rounded class="mb-5" />
                <div class="question-prompt mb-5">
                  <span class="question-prompt__label">{{ isEn ? 'YOUR QUESTION' : 'CÂU HỎI CỦA EM' }}</span>
                  <h2 class="text-h6 font-weight-bold">{{ currentQuestion.content }}</h2>
                </div>
                <div class="d-flex flex-column ga-3 mb-5">
                  <v-btn
                    v-for="option in currentQuestion.options"
                    :key="option.id"
                    :color="optionColor(option.id)"
                    :variant="optionVariant(option.id)"
                    size="large"
                    rounded="lg"
                    class="question-option justify-start text-none py-3 px-4"
                    style="height: auto; white-space: normal; text-align: left"
                    :disabled="Boolean(currentAnswer) || practiceStore.loading"
                    @click="selectedOptionId = option.id"
                  >{{ optionContent(option) }}</v-btn>
                </div>
                <v-alert v-if="currentAnswer" :type="currentAnswer.isCorrect ? 'success' : 'error'" variant="tonal" class="mb-4">
                  <div class="font-weight-bold mb-1">{{ currentAnswer.isCorrect ? (isEn ? 'Correct!' : 'Chính xác!') : (isEn ? 'Not quite' : 'Chưa đúng') }}</div>
                  <div>{{ currentAnswer.explanation }}</div>
                </v-alert>
                <div class="d-flex justify-end">
                  <v-btn v-if="!currentAnswer" color="primary" size="large" rounded="lg" :disabled="!selectedOptionId" :loading="practiceStore.loading" @click="checkAnswer">
                    {{ isEn ? 'Check answer' : 'Kiểm tra' }}
                  </v-btn>
                  <v-btn v-else-if="questionIndex < session.questions.length - 1" color="primary" size="large" rounded="lg" @click="nextQuestion">
                    {{ isEn ? 'Next question' : 'Câu tiếp theo' }}<v-icon end>mdi-arrow-right</v-icon>
                  </v-btn>
                  <v-btn v-else color="success" size="large" rounded="lg" :loading="practiceStore.loading" @click="finishPractice">
                    {{ isEn ? 'Finish practice' : 'Hoàn thành bài tập' }}
                  </v-btn>
                </div>
              </template>

              <div v-else-if="summary" class="text-center py-6">
                <v-icon icon="mdi-trophy-outline" size="52" color="amber-darken-1" class="mb-2" />
                <h2 class="text-h5 font-weight-bold">{{ isEn ? 'Practice complete!' : 'Hoàn thành bài tập!' }}</h2>
                <div class="text-h6 text-primary mt-2">{{ isEn ? `${summary.correctCount}/${summary.total} correct` : `Đúng ${summary.correctCount}/${summary.total} câu` }}</div>
                <v-chip v-if="summary.xpAwarded > 0" color="success" variant="flat" class="mt-3">+{{ summary.xpAwarded }} XP</v-chip>
                <div class="mt-5"><v-btn color="primary" rounded="pill" @click="generatePractice">{{ isEn ? 'Practice again' : 'Luyện lại' }}</v-btn></div>
              </div>
            </v-card>
          </v-window-item>
        </v-window>
      </template>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import StudentDashboardLayout from '../../layouts/StudentDashboardLayout.vue';
import { api } from '../../services/api';
import { kcService } from '../../services/kc.service';
import { usePracticeStore } from '../../stores/practice';
import { useGamificationStore } from '../../stores/gamification';
import DuckBearFeedingGame from '../../components/practice/DuckBearFeedingGame.vue';

const { locale, t } = useI18n();
const isEn = computed(() => locale.value === 'en');
const feedingGameEnvValue = import.meta.env.VITE_ENABLE_FEEDING_GAME;
const enableFeedingGame = feedingGameEnvValue === 'true';
console.info('[StudentLearnKcView] VITE_ENABLE_FEEDING_GAME =', feedingGameEnvValue);
const route = useRoute();
const practiceStore = usePracticeStore();
const gamificationStore = useGamificationStore();
const loading = ref(false);
const generating = ref(false);
const loadError = ref('');
const practiceError = ref('');
const data = ref(null);
const activeTab = ref('learn');
const practiceLoaded = ref(false);
const questionIndex = ref(0);
const selectedOptionId = ref(null);
const readingIndex = ref(0);
const readingTextElement = ref(null);
const selectedText = ref('');
const selectedRange = ref(null);
const explanationLoading = ref(false);
const explanationError = ref('');
const explanationAnswer = ref('');
const explanationSources = ref([]);
const explanationRequestId = ref(0);
const explanationBlocks = computed(() => parseAiAnswer(explanationAnswer.value));

const lessonSectionKinds = {
  'MUC TIEU': { title: 'Mục tiêu', kind: 'goal' },
  'CUNG HOC': { title: 'Cùng học', kind: 'learn' },
  'VI DU': { title: 'Ví dụ', kind: 'example' },
  'EM GHI NHO': { title: 'Em ghi nhớ', kind: 'remember' },
  'TU THU': { title: 'Tự thử', kind: 'try' },
  'THUC HANH': { title: 'Thực hành', kind: 'try' },
};
const lessonReadSaved = ref(false);

const readingSections = computed(() => (data.value?.lessons || []).flatMap((lesson) =>
  parseLessonSections(lesson.content).map((section, index) => ({
    ...section,
    key: `${lesson.id}-${index}`,
    lessonTitle: lesson.title,
    bookTitle: lesson.bookTitle,
    chapterTitle: lesson.chapterTitle,
  })),
));
const currentReadingSection = computed(() => readingSections.value[readingIndex.value] || null);
const session = computed(() => practiceStore.currentSession);
const summary = computed(() => practiceStore.summary);
const currentQuestion = computed(() => session.value?.questions?.[questionIndex.value] ?? null);
const currentAnswer = computed(() => currentQuestion.value ? practiceStore.answers[currentQuestion.value.id] ?? null : null);
const reflectionPrompt = computed(() => {
  const kind = currentReadingSection.value?.kind;
  const prompts = {
    goal: isEn.value ? 'What do you think you will be able to explain after this lesson?' : 'Em thử đoán xem học xong bài này mình sẽ giải thích được điều gì nhé.',
    learn: isEn.value ? 'Try explaining the main idea in your own words before moving on.' : 'Trước khi đọc tiếp, em thử nói lại ý chính bằng lời của mình nhé.',
    example: isEn.value ? 'Which idea from the explanation helped make this example work?' : 'Ý nào trong phần giải thích đã giúp mình làm được ví dụ này?',
    remember: isEn.value ? 'Look away for a moment: what is the one thing you want to remember?' : 'Em thử nhìn sang chỗ khác một chút: điều quan trọng nhất em muốn nhớ là gì?',
    try: isEn.value ? 'Try this step yourself first. It is okay to be unsure; practice comes next.' : 'Em thử tự làm phần này trước nhé. Chưa chắc cũng không sao, phần luyện tập sẽ giúp mình củng cố.',
  };
  return prompts[kind] || (isEn.value ? 'Pause and summarize this part in one sentence.' : 'Em thử tóm tắt phần này bằng một câu nhé.');
});
const progressLabel = computed(() => {
  if (data.value?.progress.status === 'REVIEW') return isEn.value ? 'Ready for review' : 'Đến lúc ôn lại';
  if (data.value?.progress.status === 'MASTERED') return isEn.value ? 'Strongly remembered' : 'Đã ghi nhớ tốt';
  if (data.value?.progress.status === 'LEARNING') return isEn.value ? 'Building recall' : 'Đang ghi nhớ';
  return data.value?.progress.hasReadLesson
    ? (isEn.value ? 'Lesson read · practice to track recall' : 'Đã học bài · làm bài để theo dõi ghi nhớ')
    : (isEn.value ? 'Not started yet' : 'Chưa bắt đầu');
});
const progressColor = computed(() => ({ REVIEW: 'warning', MASTERED: 'success', LEARNING: 'primary' }[data.value?.progress.status] || 'primary'));
const progressIcon = computed(() => ({ REVIEW: 'mdi-refresh', MASTERED: 'mdi-check-decagram', LEARNING: 'mdi-progress-clock' }[data.value?.progress.status] || 'mdi-book-open-outline'));
const progressDetail = computed(() => {
  const progress = data.value?.progress;
  if (!progress) return '';
  if (progress.reviewDueAt) {
    const date = new Intl.DateTimeFormat(isEn.value ? 'en-US' : 'vi-VN', { day: 'numeric', month: 'short' }).format(new Date(progress.reviewDueAt));
    return progress.status === 'REVIEW'
      ? (isEn.value ? `Review now · was due ${date}` : `Nên ôn ngay · đã đến hạn ${date}`)
      : (isEn.value ? `Next review: ${date}` : `Lịch ôn tiếp theo: ${date}`);
  }
  return progress.hasReadLesson
    ? (isEn.value ? 'Your practice results will help schedule a review.' : 'Kết quả luyện tập sẽ giúp hệ thống xếp lịch ôn cho em.')
    : (isEn.value ? 'Study and practice to build your memory.' : 'Học và luyện tập để hệ thống ghi nhận tiến độ.');
});

function normalizeSectionHeading(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleUpperCase('vi-VN')
    .replace(/[:：]$/, '')
    .trim();
}

function parseLessonSections(content) {
  const sections = [];
  let current = { title: '', kind: 'intro', lines: [] };
  const flush = () => {
    const text = current.lines.join('\n').trim();
    if (text) sections.push({ ...current, content: text });
  };

  for (const line of String(content || '').split(/\r?\n/)) {
    const heading = lessonSectionKinds[normalizeSectionHeading(line)];
    if (heading) {
      flush();
      current = { ...heading, lines: [] };
    } else if (line.trim()) {
      current.lines.push(line.trim());
    }
  }
  flush();
  return sections;
}

function sectionIcon(kind) {
  return {
    goal: 'mdi-target',
    learn: 'mdi-school-outline',
    example: 'mdi-calculator-variant-outline',
    remember: 'mdi-lightbulb-on-outline',
    try: 'mdi-pencil-outline',
  }[kind] || 'mdi-book-open-page-variant';
}

function parseInlineFormatting(text) {
  const parts = [];
  const tokens = String(text || '').split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_)/g).filter(Boolean);
  for (const token of tokens) {
    if ((token.startsWith('**') && token.endsWith('**')) || (token.startsWith('__') && token.endsWith('__'))) {
      parts.push({ type: 'strong', text: token.slice(2, -2) });
    } else if ((token.startsWith('*') && token.endsWith('*')) || (token.startsWith('_') && token.endsWith('_'))) {
      parts.push({ type: 'em', text: token.slice(1, -1) });
    } else {
      parts.push({ type: 'text', text: token });
    }
  }
  return parts;
}

function parseAiAnswer(value) {
  const blocks = [];
  let paragraphLines = [];
  let listBlock = null;

  const flushParagraph = () => {
    const text = paragraphLines.join(' ').trim();
    if (text) blocks.push({ type: 'paragraph', parts: parseInlineFormatting(text) });
    paragraphLines = [];
  };
  const flushList = () => {
    if (listBlock?.items.length) blocks.push(listBlock);
    listBlock = null;
  };
  const flushText = () => {
    flushParagraph();
    flushList();
  };

  for (const rawLine of String(value || '').replace(/\r/g, '').split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      flushText();
      continue;
    }

    const markdownHeading = line.match(/^#{1,4}\s+(.+)$/);
    const boldHeading = line.match(/^\*\*(.+?)\*\*:?\s*$/);
    if (markdownHeading || boldHeading) {
      flushText();
      blocks.push({ type: 'heading', parts: parseInlineFormatting(markdownHeading?.[1] || boldHeading[1].replace(/:$/, '')) });
      continue;
    }

    const listItem = line.match(/^(\d+)[.)]\s+(.+)$/) || line.match(/^[-*+]\s+(.+)$/);
    if (listItem) {
      flushParagraph();
      const ordered = /^\d/.test(line);
      const type = ordered ? 'ordered-list' : 'unordered-list';
      if (!listBlock || listBlock.type !== type) {
        flushList();
        listBlock = { type, items: [] };
      }
      listBlock.items.push(parseInlineFormatting(ordered ? listItem[2] : listItem[1]));
      continue;
    }

    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushText();
      blocks.push({ type: 'quote', parts: parseInlineFormatting(quote[1]) });
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushText();
  return blocks;
}

function readingSectionTitle(section) {
  const keys = {
    goal: 'studentPath.reader.goal',
    learn: 'studentPath.reader.learn',
    example: 'studentPath.reader.example',
    remember: 'studentPath.reader.remember',
    try: 'studentPath.reader.try',
  };
  return keys[section.kind] ? t(keys[section.kind]) : section.title || section.lessonTitle;
}

function clearSelectionExplanation() {
  explanationRequestId.value += 1;
  selectedText.value = '';
  selectedRange.value = null;
  explanationLoading.value = false;
  explanationError.value = '';
  explanationAnswer.value = '';
  explanationSources.value = [];
  window.getSelection()?.removeAllRanges();
}

function captureReadingSelection() {
  const container = readingTextElement.value;
  const selection = window.getSelection();
  if (!container || !selection || selection.isCollapsed || selection.rangeCount === 0) return;

  const range = selection.getRangeAt(0);
  if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) return;

  const rawText = selection.toString();
  const text = rawText.trim();
  if (!text) return;

  const prefixRange = range.cloneRange();
  prefixRange.selectNodeContents(container);
  prefixRange.setEnd(range.startContainer, range.startOffset);
  const leadingWhitespace = rawText.length - rawText.trimStart().length;
  const start = prefixRange.toString().length + leadingWhitespace;

  selectedText.value = text;
  selectedRange.value = {
    key: currentReadingSection.value?.key,
    start,
    end: start + text.length,
  };
  explanationRequestId.value += 1;
  explanationLoading.value = false;
  explanationError.value = '';
  explanationAnswer.value = '';
  explanationSources.value = [];
}

function moveReadingBy(delta) {
  clearSelectionExplanation();
  readingIndex.value = Math.max(0, Math.min(readingSections.value.length - 1, readingIndex.value + delta));
}

async function explainSelectedText() {
  const section = currentReadingSection.value;
  const passage = selectedText.value;
  if (!section || !passage || explanationLoading.value) return;

  const prompt = t('studentPath.reader.selectionPrompt', {
    topic: data.value.kc.name,
    lesson: section.lessonTitle,
    grade: data.value.kc.gradeLevel
      ? (isEn.value ? `grade ${data.value.kc.gradeLevel}` : `lớp ${data.value.kc.gradeLevel}`)
      : (isEn.value ? 'their current level' : 'đúng trình độ của em'),
    passage,
  });
  if (prompt.length > 1500) {
    explanationError.value = t('studentPath.reader.selectionTooLong');
    return;
  }

  explanationLoading.value = true;
  const requestId = ++explanationRequestId.value;
  const sectionKey = section.key;
  explanationError.value = '';
  explanationAnswer.value = '';
  explanationSources.value = [];
  try {
    const result = await api('/chatbot/ask', {
      method: 'POST',
      body: { message: prompt, history: [] },
    });
    if (requestId !== explanationRequestId.value || currentReadingSection.value?.key !== sectionKey || selectedText.value !== passage) return;
    explanationAnswer.value = result.answer || '';
    explanationSources.value = result.sources || [];
  } catch (err) {
    if (requestId === explanationRequestId.value) {
      explanationError.value = err?.message || t('studentPath.reader.explanationError');
    }
  } finally {
    if (requestId === explanationRequestId.value) explanationLoading.value = false;
  }
}

async function loadKc() {
  loading.value = true;
  loadError.value = '';
  data.value = null;
  readingIndex.value = 0;
  clearSelectionExplanation();
  practiceLoaded.value = false;
  lessonReadSaved.value = false;
  activeTab.value = 'learn';
  practiceStore.resetSession();
  try {
    data.value = await kcService.getStudentLearnKc(route.params.kcId);
    await kcService.recordPathEvent(data.value.kc.id, 'CLICK').catch(() => {});
  } catch (err) {
    loadError.value = err?.message || (isEn.value ? 'Failed to load lesson content.' : 'Không thể tải nội dung bài học.');
  } finally {
    loading.value = false;
  }
}

function openPractice() {
  activeTab.value = 'practice';
}

async function markLessonRead() {
  if (!data.value || lessonReadSaved.value) return;
  lessonReadSaved.value = true;
  const now = new Date().toISOString();
  if (data.value.progress) {
    data.value.progress.hasReadLesson = true;
    data.value.progress.lastStudiedAt = now;
  }
}

async function generatePractice() {
  if (!data.value || generating.value) return;
  generating.value = true;
  practiceError.value = '';
  practiceLoaded.value = false;
  questionIndex.value = 0;
  selectedOptionId.value = null;
  practiceStore.resetSession();
  try {
    const result = await practiceStore.startKcSession(data.value.kc.id, 5, data.value.practiceLessonId || undefined, true);
    if (!result?.questions?.length) throw new Error(isEn.value ? 'No practice questions were generated.' : 'AI chưa tạo được câu hỏi cho kiến thức này.');
    practiceLoaded.value = true;
  } catch (err) {
    practiceError.value = err?.message || (isEn.value ? 'Could not generate practice questions.' : 'Không thể tạo bài tập. Em thử lại nhé.');
  } finally {
    generating.value = false;
  }
}

function optionColor(optionId) {
  const answer = currentAnswer.value;
  if (!answer) return selectedOptionId.value === optionId ? 'primary' : 'default';
  if (optionId === answer.correctOptionId) return 'success';
  if (optionId === answer.selectedOptionId && !answer.isCorrect) return 'error';
  return 'default';
}

function optionVariant(optionId) {
  const answer = currentAnswer.value;
  if (!answer) return selectedOptionId.value === optionId ? 'tonal' : 'outlined';
  return optionId === answer.correctOptionId || optionId === answer.selectedOptionId ? 'tonal' : 'outlined';
}

function optionContent(option) {
  if (currentQuestion.value?.type !== 'TRUE_FALSE') return option.content;
  const normalized = option.content.trim().toLocaleLowerCase('vi-VN');
  if (['true', 'đúng', 'dung'].includes(normalized)) return isEn.value ? 'True' : 'Đúng';
  if (['false', 'sai'].includes(normalized)) return isEn.value ? 'False' : 'Sai';
  return option.content;
}

async function checkAnswer() {
  if (!currentQuestion.value || !selectedOptionId.value) return;
  try {
    await practiceStore.submitAnswer(session.value.sessionId, currentQuestion.value.id, selectedOptionId.value);
  } catch (err) {
    practiceError.value = err?.message || (isEn.value ? 'Could not submit your answer.' : 'Không gửi được câu trả lời.');
  }
}

function submitGameAnswer(questionId, selectedOptionId) {
  return practiceStore.submitAnswer(session.value.sessionId, questionId, selectedOptionId);
}

function nextQuestion() {
  selectedOptionId.value = null;
  questionIndex.value += 1;
}

async function finishPractice() {
  try {
    const result = await practiceStore.finish(session.value.sessionId);
    await kcService.recordPathEvent(data.value.kc.id, 'COMPLETE').catch(() => {});
    if (result?.xpAwarded > 0) {
      gamificationStore.pushToast({ type: 'xp', amount: result.xpAwarded });
      gamificationStore.loadMe();
    }
    const latest = await kcService.getStudentLearnKc(data.value.kc.id).catch(() => null);
    if (latest?.progress) data.value.progress = latest.progress;
  } catch (err) {
    practiceError.value = err?.message || (isEn.value ? 'Could not finish this practice.' : 'Không thể hoàn thành bài tập.');
  }
}

watch(activeTab, (tab) => {
  if (tab === 'practice') {
    markLessonRead();
    if (!practiceLoaded.value && !practiceError.value) generatePractice();
  }
});
watch(() => route.params.kcId, loadKc, { immediate: true });
</script>

<style scoped>
.learn-page {
  max-width: 1040px;
}

.learn-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.lesson-steps {
  display: flex;
  align-items: center;
  gap: 12px;
}

.lesson-steps__step {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgb(var(--v-theme-on-surface-variant));
  font-size: 0.875rem;
  font-weight: 600;
}

.lesson-steps__step span {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 50%;
  font-size: 0.8rem;
}

.lesson-steps__step.is-active {
  color: rgb(var(--v-theme-primary));
}

.lesson-steps__step.is-active span {
  color: white;
  border-color: rgb(var(--v-theme-primary));
  background: rgb(var(--v-theme-primary));
}

.lesson-steps__line {
  width: 44px;
  height: 2px;
  background: rgba(var(--v-theme-on-surface), 0.14);
}

.lesson-steps__line.is-active {
  background: rgb(var(--v-theme-primary));
}

.lesson-heading__code {
  color: rgb(var(--v-theme-on-surface-variant));
  font-size: 0.8rem;
  font-weight: 600;
}

.memory-panel {
  padding: 16px 18px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.09);
  border-radius: 16px;
  background: rgb(var(--v-theme-surface));
}

.memory-panel__top,
.memory-panel__status {
  display: flex;
  align-items: center;
}

.memory-panel__top {
  justify-content: space-between;
  gap: 16px;
}

.memory-panel__status {
  gap: 12px;
  min-width: 0;
}

.memory-panel__title {
  font-weight: 700;
}

.memory-panel__detail {
  color: rgb(var(--v-theme-on-surface-variant));
  font-size: 0.875rem;
}

.learn-tabs {
  display: flex;
  width: 100%;
  border-radius: 14px;
  background: rgba(var(--v-theme-primary), 0.07);
}

.learn-tabs :deep(.v-slide-group__content) {
  gap: 4px;
  padding: 4px;
}

.learn-tabs :deep(.v-tab) {
  min-height: 44px;
  flex: 1;
  color: rgb(var(--v-theme-on-surface));
  font-weight: 600;
}

.learn-tabs :deep(.v-tab--selected) {
  color: rgb(var(--v-theme-primary));
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 1px 4px rgba(20, 40, 80, 0.12);
}

.lesson-sheet {
  overflow: hidden;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 8px 28px rgba(30, 55, 95, 0.06);
}

.reader-progress__label {
  color: rgb(var(--v-theme-on-surface));
  font-size: 0.95rem;
  font-weight: 700;
}

.reader-progress__hint {
  color: rgb(var(--v-theme-on-surface-variant));
  font-size: 0.9rem;
}

.reading-pause {
  border: 1px solid rgba(var(--v-theme-primary), 0.12);
}

.reading-pause__text {
  max-width: 72ch;
  line-height: 1.6;
}

.lesson-footer--guided {
  flex-wrap: wrap;
}

.lesson-footer--guided :deep(.v-btn) {
  min-height: 44px;
}

.lesson-footer--guided :deep(.v-btn:last-child) {
  margin-left: auto;
}

.question-prompt {
  padding: 20px 22px;
  border-radius: 16px;
  background: rgba(var(--v-theme-primary), 0.06);
}

.question-prompt__label {
  display: block;
  margin-bottom: 8px;
  color: rgb(var(--v-theme-primary));
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.07em;
}

.question-option {
  min-height: 54px;
  border-color: rgba(var(--v-theme-on-surface), 0.16);
  transition: border-color 140ms ease, background-color 140ms ease;
}

.question-option:hover:not(:disabled) {
  border-color: rgb(var(--v-theme-primary));
}

.lesson-content__body {
  max-width: 82ch;
  color: rgb(var(--v-theme-on-surface));
  font-size: 1.05rem;
  white-space: pre-line;
  line-height: 1.9;
}

.lesson-empty-state {
  display: grid;
  justify-items: start;
  gap: 12px;
  padding: 20px;
  border: 1px dashed rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 14px;
  background: rgba(var(--v-theme-on-surface), 0.025);
}

.lesson-empty-state__title {
  font-size: 1.05rem;
  font-weight: 700;
}

.lesson-empty-state__summary {
  max-width: 82ch;
  margin: 0;
  color: rgb(var(--v-theme-on-surface-variant));
  line-height: 1.7;
}

.lesson-sections {
  display: grid;
  gap: 24px;
  width: 100%;
}

.lesson-section {
  padding: 18px 20px;
  border: 1px solid #e3e8ef;
  border-radius: 16px;
  background: #f7f8fa;
}

.lesson-section__heading {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
  color: rgb(var(--v-theme-on-surface));
}

.lesson-section__heading h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
}

.selection-hint {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 13px 0 9px;
  color: #63748b;
  font-size: 0.88rem;
}

.lesson-section__text {
  max-width: 82ch;
  color: rgb(var(--v-theme-on-surface));
  font-size: 1.05rem;
  line-height: 1.85;
  white-space: pre-line;
}

.selectable-lesson-text {
  user-select: text;
}

.reading-selection {
  padding: 0 2px;
  border-radius: 3px;
  background: #fff0bc;
  color: inherit;
  text-decoration: underline;
  text-decoration-color: #ad7921;
  text-decoration-thickness: 2px;
  text-underline-offset: 3px;
}

.selection-explainer {
  border: 1px solid #d8e2f0;
  background: #fff;
  box-shadow: 0 5px 18px rgba(35, 55, 82, 0.06);
}

.selection-explainer__top,
.selection-explainer__heading {
  display: flex;
  align-items: center;
}

.selection-explainer__top {
  justify-content: space-between;
  gap: 14px;
}

.selection-explainer__heading {
  min-width: 0;
  gap: 11px;
}

.inline-explanation {
  padding-top: 16px;
  border-top: 1px solid #e9edf3;
}

.inline-explanation__title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  color: #294b7a;
  font-size: 1.05rem;
  font-weight: 750;
}

.inline-explanation__answer {
  display: grid;
  gap: 12px;
  color: #27374c;
  font-size: 1rem;
  line-height: 1.7;
}

.inline-explanation__subheading {
  margin: 2px 0 -4px;
  color: #294b7a;
  font-size: 1rem;
  font-weight: 750;
}

.inline-explanation__paragraph {
  margin: 0;
}

.inline-explanation__list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding-left: 1.5rem;
}

.inline-explanation__list li {
  padding-left: 3px;
}

.inline-explanation__quote {
  margin: 0;
  padding: 10px 14px;
  border-left: 3px solid #9eb4d3;
  border-radius: 0 10px 10px 0;
  background: #f3f6fa;
  color: #536783;
}

.inline-explanation__sources {
  padding-top: 12px;
  border-top: 1px solid #edf0f5;
  color: #64748b;
}

.inline-explanation__source {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 5px;
  font-size: 0.88rem;
  line-height: 1.45;
}

.lesson-section--goal .lesson-section__heading {
  color: #315e9b;
}

.lesson-section--goal {
  border-color: #dce7f5;
  background: #f1f5fb;
}

.lesson-section--learn {
  border-color: #e2e8ef;
  background: #f8f9fb;
}

.lesson-section--example {
  border-color: #eee3cc;
  border-left: 4px solid #c99a4a;
  background: #fbf7ee;
}

.lesson-section--remember {
  border-color: #dceadf;
  border-left: 4px solid #6b9876;
  background: #f1f7f2;
}

.lesson-section--try {
  border-color: #e5e0f0;
  border-left: 4px solid #8878ad;
  background: #f5f3f9;
}

.lesson-section--example .lesson-section__heading {
  color: #8a6527;
}

.lesson-section--remember .lesson-section__heading {
  color: #477653;
}

.lesson-section--try .lesson-section__heading {
  color: #655681;
}

.lesson-content__eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgb(var(--v-theme-primary));
  font-size: 0.82rem;
  font-weight: 600;
}

.lesson-content--separated {
  margin-top: 32px;
  padding-top: 28px;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}

.lesson-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 22px;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}

.lesson-footer__copy {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
}

@media (max-width: 600px) {
  .learn-topbar {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
  }

  .lesson-steps {
    align-self: center;
    padding: 4px 0;
  }

  .lesson-footer {
    align-items: stretch;
    flex-direction: column;
  }

  .lesson-footer--guided :deep(.v-btn:last-child) {
    margin-left: 0;
  }

  .lesson-footer--guided :deep(.v-btn) {
    width: 100%;
  }

  .lesson-footer :deep(.v-btn) {
    width: 100%;
  }

  .memory-panel__top {
    align-items: flex-start;
  }

  .lesson-section {
    padding: 15px 16px;
  }

  .selection-explainer__top {
    align-items: stretch;
    flex-direction: column;
  }

  .selection-explainer__top :deep(.v-btn) {
    min-height: 44px;
    width: 100%;
  }
}
</style>
