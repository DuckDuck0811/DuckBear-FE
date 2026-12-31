<template>
  <StudentDashboardLayout>
    <div class="practice-backdrop">
    <v-container class="py-8 px-4 px-md-8" style="max-width: 1120px">
      <!-- Missing session state (e.g., direct URL or hard refresh without state) -->
      <v-card v-if="!session && !store.summary" rounded="xl" border elevation="0" class="pa-6 text-center">
        <v-icon size="48" color="warning" class="mb-3">mdi-alert-circle-outline</v-icon>
        <p class="text-body-1 mb-4">{{ t("practice.sessionNotFound") }}</p>
        <v-btn color="primary" rounded="lg" to="/student/practice">
          {{ t("practice.backToSelect") }}
        </v-btn>
      </v-card>

      <!-- Summary View -->
      <v-card v-else-if="store.summary" rounded="xl" border elevation="0" class="pa-6">
        <div class="text-center mb-5">
          <v-avatar color="amber-darken-1" size="64" class="mb-3">
            <v-icon color="white" size="36">mdi-trophy</v-icon>
          </v-avatar>
          <h1 class="text-h5 font-weight-bold mb-1">
            {{ t("practice.summaryTitle") }}
          </h1>
          <p class="text-h6 text-primary font-weight-bold">
            {{ t("practice.scoreLabel", { correct: store.summary.correctCount, total: store.summary.total }) }}
          </p>
          <v-chip
            v-if="store.summary.xpAwarded > 0"
            color="success"
            variant="flat"
            size="large"
            class="mt-2 font-weight-bold"
          >
            {{ t("practice.xpEarned", { xp: store.summary.xpAwarded }) }}
          </v-chip>
        </div>

        <!-- Wrong questions review -->
        <div v-if="wrongQuestions.length > 0" class="mb-5">
          <h2 class="text-subtitle-1 font-weight-bold mb-3">
            {{ t("practice.wrongQuestionsTitle") }}
          </h2>
          <v-card
            v-for="wq in wrongQuestions"
            :key="wq.id"
            variant="tonal"
            color="error"
            rounded="lg"
            class="pa-3 mb-2"
          >
            <div class="font-weight-medium mb-1">{{ wq.content }}</div>
            <div class="text-body-2 text-medium-emphasis">
              {{ store.answers[wq.id]?.explanation }}
            </div>
          </v-card>
        </div>

        <div class="d-flex justify-center ga-3 flex-wrap">
          <v-btn color="primary" rounded="lg" size="large" to="/student/practice">
            {{ t("practice.practiceAgain") }}
          </v-btn>
          <v-btn variant="outlined" rounded="lg" size="large" to="/student">
            {{ t("practice.backToSelect") }}
          </v-btn>
        </div>
      </v-card>

      <!-- Active Question View -->
      <template v-else-if="currentQuestion">
        <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
          <div class="d-flex align-center ga-2">
            <v-btn
              variant="text"
              size="small"
              color="#475569"
              prepend-icon="mdi-arrow-left"
              to="/student/practice"
              class="px-2"
            >
              Thoát
            </v-btn>
            <span class="practice-progress-label">
              {{ t("practice.progressLabel", { current: currentIndex + 1, total: session.questions.length }) }}
            </span>
          </div>
          <v-chip size="small" variant="tonal" color="info">
            {{ t("practice.aiDisclaimer") }}
          </v-chip>
        </div>

        <v-progress-linear
          :model-value="((currentIndex + 1) / session.questions.length) * 100"
          color="#14566f"
          bg-color="#e0f2fe"
          height="10"
          rounded
          class="mb-5"
        />

        <div class="practice-workspace">
        <v-card rounded="xl" variant="flat" class="practice-card pa-5 pa-md-6">
          <h2 class="practice-question-title mb-5">
            {{ currentQuestion.content }}
          </h2>

          <div class="practice-options-grid mb-5">
            <button
              v-for="(opt, idx) in currentQuestion.options"
              :key="opt.id"
              type="button"
              :disabled="Boolean(currentAnswer) || store.loading"
              :class="[
                'practice-option-card',
                {
                  'practice-option-card--selected': !currentAnswer && selectedOptionId === opt.id,
                  'practice-option-card--correct': currentAnswer && optionColor(opt.id) === 'success',
                  'practice-option-card--wrong': currentAnswer && optionColor(opt.id) === 'error',
                },
              ]"
              @click="selectedOptionId = opt.id"
            >
              <span class="practice-option-badge">{{ String.fromCharCode(65 + idx) }}</span>
              <span class="practice-option-text">{{ opt.content }}</span>
            </button>
          </div>

          <!-- Feedback after answering -->
          <v-alert
            v-if="currentAnswer"
            :type="currentAnswer.isCorrect ? 'success' : 'error'"
            variant="tonal"
            class="mb-4"
          >
            <div class="font-weight-bold mb-1">
              {{ currentAnswer.isCorrect ? t("practice.correct") : t("practice.wrong") }}
            </div>
            <div class="text-body-2">{{ currentAnswer.explanation }}</div>
          </v-alert>

          <!-- Actions -->
          <div class="d-flex align-center justify-space-between flex-wrap ga-2">
            <v-btn
              v-if="currentAnswer && !currentAnswer.reported"
              variant="text"
              size="small"
              color="medium-emphasis"
              @click="reportDialogOpen = true"
            >
              <v-icon start size="16">mdi-flag-outline</v-icon>
              {{ t("practice.reportBtn") }}
            </v-btn>
            <span v-else-if="currentAnswer?.reported" class="text-caption text-success">
              {{ t("practice.reportedMsg") }}
            </span>
            <span v-else />

            <v-btn
              v-if="!currentAnswer"
              size="large"
              rounded="pill"
              class="practice-check-btn"
              :disabled="!selectedOptionId"
              :loading="store.loading"
              @click="checkAnswer"
            >
              {{ t("practice.checkBtn") }}
            </v-btn>

            <v-btn
              v-else-if="currentIndex < session.questions.length - 1"
              color="primary"
              size="large"
              rounded="lg"
              @click="nextQuestion"
            >
              {{ t("practice.nextBtn") }}
              <v-icon end>mdi-arrow-right</v-icon>
            </v-btn>

            <v-btn
              v-else
              color="success"
              size="large"
              rounded="lg"
              :loading="store.loading"
              @click="finishSession"
            >
              {{ t("practice.finishBtn") }}
            </v-btn>
          </div>
        </v-card>

        <!-- Right Sidebar: Progress Map -->
        <aside class="practice-sidebar">
          <div class="practice-side-card pa-4">
            <div class="practice-side-title mb-3">Tiến độ phiên học</div>
            <div class="practice-dot-grid mb-4">
              <span
                v-for="(q, qIdx) in session.questions"
                :key="q.id"
                :class="[
                  'practice-step-dot',
                  qIdx === currentIndex ? 'practice-step-dot--active' : '',
                  store.answers[q.id]?.isCorrect === true ? 'practice-step-dot--correct' : '',
                  store.answers[q.id]?.isCorrect === false ? 'practice-step-dot--wrong' : '',
                ]"
              >
                {{ qIdx + 1 }}
              </span>
            </div>

            <div class="practice-stats-grid">
              <div class="practice-stat-box">
                <div class="practice-stat-label">Đã làm</div>
                <div class="practice-stat-val">{{ Object.keys(store.answers).length }} / {{ session.questions.length }}</div>
              </div>
              <div class="practice-stat-box practice-stat-box--green">
                <div class="practice-stat-label">Đúng</div>
                <div class="practice-stat-val">
                  {{ Object.values(store.answers).filter((a) => a.isCorrect).length }}
                </div>
              </div>
            </div>
          </div>

          <div class="practice-side-card practice-tip-card pa-4">
            <div class="d-flex align-center ga-2 mb-1">
              <v-icon icon="mdi-duck" size="20" color="#14566f" />
              <span class="practice-side-title">Gợi ý nhỏ</span>
            </div>
            <p class="text-body-2 mb-0" style="color: #475569">
              Đọc kỹ đề và chọn đáp án chắc chắn nhất rồi bấm <strong>Kiểm tra</strong> nhé!
            </p>
          </div>
        </aside>
        </div>
      </template>
    </v-container>
    </div>
    <PracticeQuestionReportDialog
      v-model="reportDialogOpen"
      :loading="reportSubmitting"
      :error="reportError"
      @submit="submitReport"
    />
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import PracticeQuestionReportDialog from "../../components/practice/PracticeQuestionReportDialog.vue";
import { usePracticeStore } from "../../stores/practice";
import { useGamificationStore } from "../../stores/gamification";

const { t } = useI18n();
const route = useRoute();
const store = usePracticeStore();
const gamificationStore = useGamificationStore();

const sessionId = Number(route.params.id);
const currentIndex = ref(0);
const selectedOptionId = ref(null);
const reportDialogOpen = ref(false);
const reportSubmitting = ref(false);
const reportError = ref("");

const session = computed(() =>
  store.currentSession?.sessionId === sessionId ? store.currentSession : null,
);

const currentQuestion = computed(
  () => session.value?.questions?.[currentIndex.value] ?? null,
);

const currentAnswer = computed(() =>
  currentQuestion.value ? store.answers[currentQuestion.value.id] ?? null : null,
);

const wrongQuestions = computed(() =>
  (session.value?.questions || []).filter(
    (q) => store.answers[q.id]?.isCorrect === false,
  ),
);

function optionColor(optId) {
  const ans = currentAnswer.value;
  if (!ans) return selectedOptionId.value === optId ? "primary" : "default";
  if (optId === ans.correctOptionId) return "success";
  if (optId === ans.selectedOptionId && !ans.isCorrect) return "error";
  return "default";
}

function optionVariant(optId) {
  const ans = currentAnswer.value;
  if (!ans) return selectedOptionId.value === optId ? "tonal" : "outlined";
  if (optId === ans.correctOptionId || optId === ans.selectedOptionId) return "tonal";
  return "outlined";
}

async function submitReport(reason) {
  if (!currentQuestion.value) return;
  reportSubmitting.value = true;
  reportError.value = "";
  try {
    await store.reportQuestion(currentQuestion.value.id, reason);
    reportDialogOpen.value = false;
  } catch {
    reportError.value = t("questionReport.error");
  } finally {
    reportSubmitting.value = false;
  }
}

async function checkAnswer() {
  if (!currentQuestion.value || !selectedOptionId.value) return;
  await store.submitAnswer(sessionId, currentQuestion.value.id, selectedOptionId.value);
}

function nextQuestion() {
  selectedOptionId.value = null;
  currentIndex.value += 1;
}

async function finishSession() {
  const res = await store.finish(sessionId);
  if (res?.xpAwarded > 0) {
    gamificationStore.pushToast({ type: "xp", amount: res.xpAwarded });
    gamificationStore.loadMe();
  }
}
</script>

<style scoped>
.practice-backdrop {
  min-height: calc(100vh - 64px);
  background-color: #eef5f9;
  background-image:
    radial-gradient(circle at 12% 18%, rgba(20, 86, 111, 0.08), transparent 36%),
    radial-gradient(circle at 88% 82%, rgba(255, 181, 71, 0.12), transparent 34%),
    radial-gradient(#cbd5e1 1.1px, transparent 1.1px);
  background-size: auto, auto, 22px 22px;
}

.practice-progress-label {
  font-size: 0.95rem;
  font-weight: 800;
  color: #17303d;
}

.practice-card {
  background: #ffffff;
  border: 1px solid #dce8ee;
  box-shadow: 0 8px 24px rgba(20, 86, 111, 0.06);
}

.practice-question-title {
  font-size: clamp(1.2rem, 2.2vw, 1.45rem);
  font-weight: 800;
  line-height: 1.4;
  color: #0f293a;
}

.practice-options-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (max-width: 599px) {
  .practice-options-grid {
    grid-template-columns: 1fr;
  }
}

.practice-option-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  min-height: 60px;
  border-radius: 14px;
  background: #ffffff;
  border: 2px solid #dce8ee;
  color: #0f293a;
  text-align: left;
  cursor: pointer;
  transition: transform 0.14s ease, border-color 0.14s ease, background-color 0.14s ease;
}

.practice-option-card:hover:not(:disabled) {
  border-color: #14566f;
  background: #f0f9ff;
  transform: translateY(-1px);
}

.practice-option-card:disabled {
  cursor: default;
}

.practice-option-card--selected {
  border-color: #14566f;
  background: #e6f3f8;
}

.practice-option-card--correct {
  border-color: #0f766e;
  background: #ccfbf1;
  color: #134e4a;
}

.practice-option-card--wrong {
  border-color: #dc2626;
  background: #fee2e2;
  color: #7f1d1d;
}

.practice-option-badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #334e68;
  font-size: 0.88rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.practice-option-card--selected .practice-option-badge {
  background: #14566f;
  color: #ffffff;
}

.practice-option-card--correct .practice-option-badge {
  background: #0f766e;
  color: #ffffff;
}

.practice-option-card--wrong .practice-option-badge {
  background: #dc2626;
  color: #ffffff;
}

.practice-workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 270px;
  gap: 18px;
  align-items: start;
}

@media (max-width: 959px) {
  .practice-workspace {
    grid-template-columns: 1fr;
  }
}

.practice-sidebar {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.practice-side-card {
  background: #ffffff;
  border: 1px solid #dce8ee;
  border-radius: 20px;
  box-shadow: 0 6px 18px rgba(20, 86, 111, 0.05);
}

.practice-side-title {
  font-size: 0.92rem;
  font-weight: 800;
  color: #17303d;
}

.practice-dot-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.practice-step-dot {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #f1f5f9;
  color: #475569;
  font-size: 0.88rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #cbd5e1;
}

.practice-step-dot--active {
  background: #ffb547;
  color: #451a03;
  border-color: #d97706;
  box-shadow: 0 0 0 3px rgba(255, 181, 71, 0.28);
}

.practice-step-dot--correct {
  background: #0f766e;
  color: #ffffff;
  border-color: #0f766e;
}

.practice-step-dot--wrong {
  background: #dc2626;
  color: #ffffff;
  border-color: #dc2626;
}

.practice-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.practice-stat-box {
  background: #f0f9ff;
  border-radius: 12px;
  padding: 10px;
  text-align: center;
  color: #14566f;
}

.practice-stat-box--green {
  background: #dcfce7;
  color: #14532d;
}

.practice-stat-label {
  font-size: 0.72rem;
  font-weight: 700;
}

.practice-stat-val {
  font-size: 1.1rem;
  font-weight: 900;
}

.practice-tip-card {
  background: linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%);
}

.practice-check-btn {
  min-height: 48px !important;
  padding: 0 28px !important;
  font-weight: 800 !important;
  background-color: #ffb547 !important;
  color: #451a03 !important;
}

.practice-check-btn:disabled {
  background-color: #e2e8f0 !important;
  color: #475569 !important;
  opacity: 1 !important;
}

.practice-option-text {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.35;
}
</style>
