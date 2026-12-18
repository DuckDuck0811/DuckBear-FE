<template>
  <v-dialog
    :model-value="modelValue"
    max-width="680"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="xl" class="overflow-hidden">
      <!-- Header -->
      <div class="d-flex align-center justify-space-between px-5 py-4 bg-primary text-white">
        <div class="d-flex align-center ga-2">
          <v-icon icon="mdi-lightning-bolt" />
          <span class="text-subtitle-1 font-weight-bold">{{ t("library.quickQuizTitle") }}</span>
        </div>
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          color="white"
          @click="close"
        />
      </div>

      <div class="pa-5">
        <!-- Loading -->
        <div v-if="loading" class="py-8 text-center">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <!-- Error -->
        <v-alert v-else-if="errorMsg" type="error" variant="tonal" rounded="lg" class="mb-4">
          {{ errorMsg }}
        </v-alert>

        <!-- Summary -->
        <div v-else-if="finished" class="text-center py-4">
          <v-icon icon="mdi-party-popper" size="52" color="primary" class="mb-2" />
          <h3 class="text-h5 font-weight-bold mb-1">
            {{ t("library.quizSummaryTitle") }}
          </h3>
          <p class="text-h6 font-weight-black text-primary mb-4">
            {{ t("library.quizScore", { correct: summary.correct, total: summary.total }) }}
          </p>

          <v-alert
            v-if="summary.correct < summary.total"
            type="info"
            variant="tonal"
            rounded="lg"
            class="text-left mb-5"
          >
            <div class="d-flex align-center justify-space-between flex-wrap ga-2">
              <span class="text-body-2">{{ t("library.quizWrongToNotebook") }}</span>
              <v-btn
                size="small"
                variant="tonal"
                color="primary"
                to="/student/notebook"
                @click="close"
              >
                {{ t("library.quizGoToNotebook") }}
              </v-btn>
            </div>
          </v-alert>

          <div class="d-flex justify-center flex-wrap ga-3">
            <v-btn variant="tonal" rounded="lg" @click="close">
              {{ t("library.quizClose") }}
            </v-btn>
            <v-btn color="secondary" variant="tonal" rounded="lg" @click="startQuiz">
              {{ t("library.quizRetry") }}
            </v-btn>
            <v-btn
              v-if="nextLessonId"
              color="primary"
              rounded="lg"
              append-icon="mdi-arrow-right"
              @click="goNextLesson"
            >
              {{ t("library.quizNextLesson") }}
            </v-btn>
          </div>
        </div>

        <!-- Active question -->
        <DuckBearFeedingGame
          v-else-if="enableFeedingGame && questions.length > 0"
          :questions="questions"
          :on-answer="submitGameAnswer"
          @exit="close"
          @finish="finishQuizFromGame"
        />

        <div v-else-if="currentQuestion">
          <div class="d-flex align-center justify-space-between mb-2">
            <span class="text-caption font-weight-bold text-medium-emphasis">
              {{ t("library.quizQuestionProgress", { current: currentIndex + 1, total: questions.length }) }}
            </span>
          </div>
          <v-progress-linear
            :model-value="((currentIndex + 1) / questions.length) * 100"
            color="primary"
            height="8"
            rounded
            class="mb-5"
          />

          <div class="text-body-1 font-weight-bold mb-5" style="line-height: 1.6">
            {{ currentQuestion.content }}
          </div>

          <div class="d-flex flex-column ga-3 mb-5">
            <button
              v-for="(opt, idx) in currentQuestion.options"
              :key="opt.id"
              type="button"
              class="quiz-option"
              :class="optionClass(opt.id)"
              :disabled="Boolean(answerResult) || submitting"
              @click="selectedOptionId = opt.id"
            >
              <span class="quiz-option-letter">{{ String.fromCharCode(65 + idx) }}</span>
              <span class="quiz-option-text">{{ opt.content }}</span>
            </button>
          </div>

          <v-alert
            v-if="answerResult"
            :type="answerResult.isCorrect ? 'success' : 'error'"
            variant="tonal"
            rounded="lg"
            class="mb-4"
          >
            <div class="font-weight-bold mb-1">
              {{ answerResult.isCorrect ? t("library.quizCorrect") : t("library.quizWrong") }}
            </div>
            <div v-if="answerResult.explanation" class="text-body-2">
              {{ answerResult.explanation }}
            </div>
          </v-alert>

          <div class="d-flex justify-end">
            <v-btn
              v-if="!answerResult"
              color="primary"
              size="large"
              rounded="lg"
              :disabled="!selectedOptionId || submitting"
              :loading="submitting"
              @click="handleCheck"
            >
              {{ t("library.quizCheck") }}
            </v-btn>
            <v-btn
              v-else
              color="primary"
              size="large"
              rounded="lg"
              :loading="finishing"
              @click="handleNext"
            >
              {{
                currentIndex + 1 < questions.length
                  ? t("library.quizNext")
                  : t("library.quizFinish")
              }}
            </v-btn>
          </div>
        </div>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { api } from "../../services/api";
import { useGamificationStore } from "../../stores/gamification";
import DuckBearFeedingGame from "../practice/DuckBearFeedingGame.vue";

const feedingGameEnvValue = import.meta.env.VITE_ENABLE_FEEDING_GAME;
const enableFeedingGame = feedingGameEnvValue === "true";

console.info("[LessonQuickQuizDialog] VITE_ENABLE_FEEDING_GAME =", feedingGameEnvValue);

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  lessonId: { type: [Number, String], required: true },
  nextLessonId: { type: [Number, String], default: null },
});

const emit = defineEmits(["update:modelValue", "go-lesson"]);
const { t } = useI18n();
const gamificationStore = useGamificationStore();

const loading = ref(false);
const errorMsg = ref("");
const quizId = ref("");
const questions = ref([]);
const currentIndex = ref(0);
const selectedOptionId = ref(null);
const answerResult = ref(null);
const submitting = ref(false);
const finishing = ref(false);
const finished = ref(false);
const summary = ref({ correct: 0, total: 0, xpAwarded: 0 });

const currentQuestion = computed(() => questions.value[currentIndex.value] || null);

watch(
  () => props.modelValue,
  (open) => {
    if (open) startQuiz();
  },
);

async function startQuiz() {
  loading.value = true;
  errorMsg.value = "";
  finished.value = false;
  currentIndex.value = 0;
  selectedOptionId.value = null;
  answerResult.value = null;
  try {
    const res = await api(`/lessons/${props.lessonId}/quiz?count=5`);
    if (!res.available) {
      close();
      return;
    }
    quizId.value = res.quizId;
    questions.value = res.questions || [];
    console.info("[LessonQuickQuizDialog] quiz render diagnostic", {
      feedingGameEnabled: enableFeedingGame,
      questionCount: questions.value.length,
      gameWillRender: enableFeedingGame && questions.value.length > 0,
      questionTypes: [...new Set(questions.value.map((question) => question.type).filter(Boolean))],
      loading: loading.value,
      hasError: Boolean(errorMsg.value),
      finished: finished.value,
    });
  } catch (err) {
    errorMsg.value =
      err?.status === 429
        ? t("library.quizRateLimit")
        : err?.message || "Error";
  } finally {
    loading.value = false;
  }
}

function optionClass(optId) {
  if (!answerResult.value) {
    return selectedOptionId.value === optId ? "quiz-option--selected" : "";
  }
  if (optId === answerResult.value.correctOptionId) {
    return "quiz-option--correct";
  }
  if (optId === selectedOptionId.value && !answerResult.value.isCorrect) {
    return "quiz-option--wrong";
  }
  return "quiz-option--dim";
}

async function handleCheck() {
  if (!selectedOptionId.value || !currentQuestion.value) return;
  submitting.value = true;
  try {
    answerResult.value = await api(`/lessons/${props.lessonId}/quiz/answer`, {
      method: "POST",
      body: {
        quizId: quizId.value,
        questionId: currentQuestion.value.id,
        selectedOptionId: selectedOptionId.value,
      },
    });
  } catch (err) {
    errorMsg.value = err?.message || "Error";
  } finally {
    submitting.value = false;
  }
}

async function handleNext() {
  if (currentIndex.value + 1 < questions.value.length) {
    currentIndex.value += 1;
    selectedOptionId.value = null;
    answerResult.value = null;
    return;
  }
  finishing.value = true;
  try {
    const res = await api(`/lessons/${props.lessonId}/quiz/finish`, {
      method: "POST",
      body: { quizId: quizId.value },
    });
    summary.value = res;
    finished.value = true;
    gamificationStore.notifyXp(res.xpAwarded, res.newBadges);
    gamificationStore.loadMe();
  } catch (err) {
    errorMsg.value = err?.message || "Error";
  } finally {
    finishing.value = false;
  }
}

async function submitGameAnswer(questionId, selectedOptId) {
  return api(`/lessons/${props.lessonId}/quiz/answer`, {
    method: "POST",
    body: {
      quizId: quizId.value,
      questionId,
      selectedOptionId: selectedOptId,
    },
  });
}

async function finishQuizFromGame() {
  finishing.value = true;
  try {
    const res = await api(`/lessons/${props.lessonId}/quiz/finish`, {
      method: "POST",
      body: { quizId: quizId.value },
    });
    summary.value = res;
    finished.value = true;
    gamificationStore.notifyXp(res.xpAwarded, res.newBadges);
    gamificationStore.loadMe();
  } catch (err) {
    errorMsg.value = err?.message || "Error";
  } finally {
    finishing.value = false;
  }
}

function close() {
  emit("update:modelValue", false);
}

function goNextLesson() {
  close();
  if (props.nextLessonId) {
    emit("go-lesson", props.nextLessonId);
  }
}
</script>

<style scoped>
.quiz-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 50px;
  padding: 10px 14px;
  border-radius: 12px;
  border: 2px solid rgba(var(--v-theme-on-surface), 0.14);
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 500;
  transition: border-color 0.15s, background 0.15s;
}
.quiz-option:hover:not(:disabled) {
  border-color: rgba(var(--v-theme-primary), 0.5);
  background: rgba(var(--v-theme-primary), 0.04);
}
.quiz-option--selected {
  border-color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.08);
}
.quiz-option--correct {
  border-color: rgb(var(--v-theme-success));
  background: rgba(var(--v-theme-success), 0.1);
  color: rgb(var(--v-theme-success));
}
.quiz-option--wrong {
  border-color: rgb(var(--v-theme-error));
  background: rgba(var(--v-theme-error), 0.1);
  color: rgb(var(--v-theme-error));
}
.quiz-option--dim {
  opacity: 0.55;
}
.quiz-option-letter {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(var(--v-theme-primary), 0.12);
  color: rgb(var(--v-theme-primary));
  font-size: 0.75rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}
.quiz-option--selected .quiz-option-letter {
  background: rgb(var(--v-theme-primary));
  color: white;
}
.quiz-option--correct .quiz-option-letter {
  background: rgb(var(--v-theme-success));
  color: white;
}
.quiz-option--wrong .quiz-option-letter {
  background: rgb(var(--v-theme-error));
  color: white;
}
.quiz-option-text {
  flex: 1;
}
</style>
