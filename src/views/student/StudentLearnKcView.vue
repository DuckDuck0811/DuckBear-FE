<template>
  <StudentDashboardLayout>
    <v-container class="py-6 px-4 px-md-8" style="max-width: 960px">
      <v-btn
        class="mb-4"
        variant="text"
        color="primary"
        prepend-icon="mdi-arrow-left"
        to="/student/path"
      >
        {{ isEn ? 'Back to learning path' : 'Quay lại lộ trình' }}
      </v-btn>

      <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4 rounded" />
      <v-alert v-else-if="loadError" type="error" variant="tonal" rounded="xl" class="mb-4">
        <div class="d-flex flex-wrap align-center justify-space-between ga-2">
          <span>{{ loadError }}</span>
          <v-btn size="small" variant="text" @click="loadKc">{{ isEn ? 'Retry' : 'Thử lại' }}</v-btn>
        </div>
      </v-alert>

      <template v-else-if="data">
        <v-card variant="flat" rounded="xl" class="bg-surface border pa-5 pa-md-6 mb-5">
          <div class="text-overline text-primary mb-1">
            {{ activeTab === 'learn' ? (isEn ? 'STEP 1 OF 2 · LEARN' : 'BƯỚC 1/2 · HỌC NỘI DUNG') : (isEn ? 'STEP 2 OF 2 · PRACTICE' : 'BƯỚC 2/2 · LUYỆN TẬP') }}
          </div>
          <div class="d-flex flex-wrap align-center ga-2 mb-2">
            <v-chip size="small" color="primary" variant="tonal">
              {{ data.kc.subject || (isEn ? 'Subject' : 'Môn học') }}
              {{ data.kc.gradeLevel ? `· ${isEn ? 'Grade' : 'Lớp'} ${data.kc.gradeLevel}` : '' }}
            </v-chip>
            <v-chip size="small" variant="outlined">{{ data.kc.code }}</v-chip>
          </div>
          <h1 class="text-h5 font-weight-bold">{{ data.kc.name }}</h1>
        </v-card>

        <v-tabs v-model="activeTab" color="primary" class="mb-4" grow>
          <v-tab value="learn" prepend-icon="mdi-book-open-page-variant">
            {{ isEn ? 'Lesson content' : 'Nội dung bài học' }}
          </v-tab>
          <v-tab value="practice" prepend-icon="mdi-pencil-outline">
            {{ isEn ? 'Practice' : 'Bài tập' }}
          </v-tab>
        </v-tabs>

        <v-window v-model="activeTab">
          <v-window-item value="learn">
            <v-card variant="flat" rounded="xl" class="bg-surface border pa-5 pa-md-6">
              <template v-if="data.lessons.length">
                <article
                  v-for="(lesson, index) in data.lessons"
                  :key="lesson.id"
                  class="lesson-content"
                  :class="{ 'mt-6 pt-6 border-t': index > 0 }"
                >
                  <div class="text-caption text-medium-emphasis mb-1">
                    {{ lesson.bookTitle }}<span v-if="lesson.chapterTitle"> › {{ lesson.chapterTitle }}</span>
                  </div>
                  <h2 class="text-h6 font-weight-bold mb-3">{{ lesson.title }}</h2>
                  <div class="text-body-1 lesson-content__body">{{ lesson.content }}</div>
                </article>
              </template>
              <div v-else class="text-body-1 lesson-content__body">
                {{ data.kc.description || (isEn ? 'Lesson content has not been attached to this topic yet.' : 'Giáo viên chưa gắn nội dung bài học giáo trình cho kiến thức này.') }}
              </div>

              <v-alert
                v-if="!data.lessons.length && data.kc.description"
                type="info"
                variant="tonal"
                rounded="lg"
                class="mt-5"
              >
                {{ isEn ? 'This is the topic summary. The full textbook lesson is not attached or available to your account yet.' : 'Đây là mô tả kiến thức. Bài học giáo trình đầy đủ chưa được gắn hoặc chưa được cấp quyền truy cập.' }}
              </v-alert>

              <div class="d-flex justify-end mt-6">
                <v-btn color="primary" rounded="pill" append-icon="mdi-arrow-right" @click="openPractice">
                  {{ isEn ? 'I’m done learning · Go to practice' : 'Em học xong · Sang bài tập' }}
                </v-btn>
              </div>
            </v-card>
          </v-window-item>

          <v-window-item value="practice">
            <v-card variant="flat" rounded="xl" class="bg-surface border pa-5 pa-md-6">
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

              <template v-else-if="session && !summary && currentQuestion">
                <div class="d-flex align-center justify-space-between mb-3">
                  <span class="text-subtitle-2 font-weight-bold">
                    {{ isEn ? `Question ${questionIndex + 1} of ${session.questions.length}` : `Câu ${questionIndex + 1}/${session.questions.length}` }}
                  </span>
                  <v-chip size="small" variant="tonal" color="info">{{ isEn ? 'AI generated' : 'Câu hỏi AI tạo' }}</v-chip>
                </div>
                <v-progress-linear :model-value="((questionIndex + 1) / session.questions.length) * 100" color="primary" height="8" rounded class="mb-5" />
                <h2 class="text-h6 font-weight-bold mb-4">{{ currentQuestion.content }}</h2>
                <div class="d-flex flex-column ga-3 mb-5">
                  <v-btn
                    v-for="option in currentQuestion.options"
                    :key="option.id"
                    :color="optionColor(option.id)"
                    :variant="optionVariant(option.id)"
                    size="large"
                    rounded="lg"
                    class="justify-start text-none py-3 px-4"
                    style="height: auto; white-space: normal; text-align: left"
                    :disabled="Boolean(currentAnswer) || practiceStore.loading"
                    @click="selectedOptionId = option.id"
                  >{{ option.content }}</v-btn>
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
import { kcService } from '../../services/kc.service';
import { usePracticeStore } from '../../stores/practice';
import { useGamificationStore } from '../../stores/gamification';

const { locale } = useI18n();
const isEn = computed(() => locale.value === 'en');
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

const session = computed(() => practiceStore.currentSession);
const summary = computed(() => practiceStore.summary);
const currentQuestion = computed(() => session.value?.questions?.[questionIndex.value] ?? null);
const currentAnswer = computed(() => currentQuestion.value ? practiceStore.answers[currentQuestion.value.id] ?? null : null);

async function loadKc() {
  loading.value = true;
  loadError.value = '';
  data.value = null;
  practiceLoaded.value = false;
  activeTab.value = 'learn';
  practiceStore.resetSession();
  try {
    data.value = await kcService.getStudentLearnKc(route.params.kcId);
  } catch (err) {
    loadError.value = err?.message || (isEn.value ? 'Failed to load lesson content.' : 'Không thể tải nội dung bài học.');
  } finally {
    loading.value = false;
  }
}

function openPractice() {
  activeTab.value = 'practice';
  generatePractice();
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

async function checkAnswer() {
  if (!currentQuestion.value || !selectedOptionId.value) return;
  try {
    await practiceStore.submitAnswer(session.value.sessionId, currentQuestion.value.id, selectedOptionId.value);
  } catch (err) {
    practiceError.value = err?.message || (isEn.value ? 'Could not submit your answer.' : 'Không gửi được câu trả lời.');
  }
}

function nextQuestion() {
  selectedOptionId.value = null;
  questionIndex.value += 1;
}

async function finishPractice() {
  try {
    const result = await practiceStore.finish(session.value.sessionId);
    if (result?.xpAwarded > 0) {
      gamificationStore.pushToast({ type: 'xp', amount: result.xpAwarded });
      gamificationStore.loadMe();
    }
  } catch (err) {
    practiceError.value = err?.message || (isEn.value ? 'Could not finish this practice.' : 'Không thể hoàn thành bài tập.');
  }
}

watch(activeTab, (tab) => {
  if (tab === 'practice' && !practiceLoaded.value && !practiceError.value) generatePractice();
});
watch(() => route.params.kcId, loadKc, { immediate: true });
</script>

<style scoped>
.lesson-content__body {
  white-space: pre-line;
  line-height: 1.85;
}
</style>
