<template>
  <StudentDashboardLayout>
    <v-container class="py-6 px-4 px-md-8" style="max-width: 1240px">
      <div class="mock-exam-room-page">
        <PageHeader
          :tag="t('mockExam.eyebrow')"
          :title="session?.title || t('mockExam.title')"
        >
          <template #actions>
            <div v-if="session" class="d-flex align-center ga-3 flex-wrap">
              <v-chip
                :color="remainingSeconds < 300 ? 'error' : 'primary'"
                variant="flat"
                size="large"
                prepend-icon="mdi-timer-outline"
                class="font-weight-black timer-chip"
              >
                {{ formattedTimer }}
              </v-chip>
              <v-btn
                color="success"
                variant="flat"
                rounded="pill"
                class="font-weight-bold text-none px-5"
                :loading="submitting"
                @click="confirmOpen = true"
              >
                {{ t("mockExam.submitBtn") }}
              </v-btn>
            </div>
          </template>
        </PageHeader>

        <v-alert
          v-if="syncingError"
          type="warning"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          {{ t("mockExam.syncingWarning") }}
        </v-alert>

        <v-alert v-if="loadError" type="error" variant="tonal" class="mb-4">
          {{ loadError }}
        </v-alert>

        <div v-if="loading" class="py-12 text-center">
          <v-progress-circular indeterminate color="primary" size="40" />
        </div>

        <v-row v-else-if="session && currentQuestion">
          <v-col cols="12" lg="8">
            <v-card
              class="rounded-xl pa-5 pa-md-7 bg-white panel-card"
              elevation="0"
            >
              <div class="d-flex justify-space-between align-center mb-4">
                <span class="text-subtitle-2 font-weight-bold text-primary">
                  {{
                    t("mockExam.questionProgress", {
                      current: currentIndex + 1,
                      total: session.questions.length,
                    })
                  }}
                </span>
                <v-btn
                  size="small"
                  :color="currentQuestion.flagged ? 'warning' : 'secondary'"
                  :variant="currentQuestion.flagged ? 'flat' : 'tonal'"
                  rounded="pill"
                  prepend-icon="mdi-flag-outline"
                  class="text-none font-weight-bold"
                  @click="toggleFlag"
                >
                  {{
                    currentQuestion.flagged
                      ? t("mockExam.unflagBtn")
                      : t("mockExam.flagBtn")
                  }}
                </v-btn>
              </div>

              <div class="text-h6 font-weight-bold mb-5 question-content">
                {{ currentQuestion.content }}
              </div>

              <div class="d-flex flex-column ga-3 mb-6">
                <v-card
                  v-for="(opt, idx) in currentQuestion.options"
                  :key="opt.id"
                  class="option-card pa-4 rounded-xl d-flex align-center ga-3"
                  :class="{
                    'option-selected':
                      currentQuestion.selectedOptionId === opt.id,
                  }"
                  elevation="0"
                  role="button"
                  tabindex="0"
                  @click="selectOption(opt.id)"
                  @keydown.enter.prevent="selectOption(opt.id)"
                >
                  <v-chip
                    size="small"
                    :color="
                      currentQuestion.selectedOptionId === opt.id
                        ? 'primary'
                        : 'grey'
                    "
                    variant="flat"
                    class="font-weight-bold"
                  >
                    {{ idx + 1 }}
                  </v-chip>
                  <span class="text-body-1">{{ opt.content }}</span>
                </v-card>
              </div>

              <div class="d-flex justify-space-between align-center">
                <v-btn
                  variant="tonal"
                  color="primary"
                  rounded="pill"
                  prepend-icon="mdi-arrow-left"
                  class="text-none font-weight-bold"
                  :disabled="currentIndex === 0"
                  @click="currentIndex -= 1"
                >
                  {{ t("mockExam.prevBtn") }}
                </v-btn>
                <v-btn
                  variant="tonal"
                  color="primary"
                  rounded="pill"
                  append-icon="mdi-arrow-right"
                  class="text-none font-weight-bold"
                  :disabled="currentIndex >= session.questions.length - 1"
                  @click="currentIndex += 1"
                >
                  {{ t("mockExam.nextBtn") }}
                </v-btn>
              </div>

              <div
                class="text-center text-caption text-secondary mt-4 d-none d-sm-block"
              >
                {{ t("mockExam.shortcutsHint") }}
              </div>
            </v-card>
          </v-col>

          <v-col cols="12" lg="4">
            <v-card class="rounded-xl pa-5 bg-white panel-card" elevation="0">
              <div class="text-subtitle-1 font-weight-bold text-primary mb-3">
                {{ t("mockExam.navigatorTitle") }}
              </div>

              <div class="d-flex flex-wrap ga-2 mb-4">
                <v-btn
                  v-for="(q, idx) in session.questions"
                  :key="q.id"
                  size="small"
                  :color="navColor(q, idx)"
                  :variant="idx === currentIndex ? 'flat' : 'tonal'"
                  class="nav-btn font-weight-bold"
                  @click="currentIndex = idx"
                >
                  {{ idx + 1 }}
                </v-btn>
              </div>

              <div class="d-flex flex-wrap ga-3 text-caption text-secondary">
                <span>● {{ t("mockExam.legendAnswered") }}</span>
                <span>○ {{ t("mockExam.legendUnanswered") }}</span>
                <span class="text-warning"
                  >⚑ {{ t("mockExam.legendFlagged") }}</span
                >
              </div>
            </v-card>
          </v-col>
        </v-row>

        <ConfirmDialog
          v-model="confirmOpen"
          :title="t('mockExam.confirmSubmitTitle')"
          :message="
            unansweredCount > 0
              ? t('mockExam.confirmSubmitMessage', {
                  unanswered: unansweredCount,
                })
              : t('mockExam.confirmSubmitAllAnswered')
          "
          @confirm="submitExam"
        />
      </div>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import {
  getMockExamSession,
  recordMockExamScreenEvent,
  saveMockExamAnswer,
  submitMockExamSession,
} from "../../services/mockExam";
import { useGamificationStore } from "../../stores/gamification";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import ConfirmDialog from "../../components/shared/ConfirmDialog.vue";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const gamificationStore = useGamificationStore();

const sessionId = computed(() => Number(route.params.id));
const loading = ref(false);
const loadError = ref("");
const syncingError = ref(false);
const submitting = ref(false);
const confirmOpen = ref(false);

const session = ref(null);
const currentIndex = ref(0);
const remainingSeconds = ref(0);
let timerId = null;

const currentQuestion = computed(
  () => session.value?.questions?.[currentIndex.value] || null,
);

const unansweredCount = computed(
  () =>
    (session.value?.questions || []).filter((q) => q.selectedOptionId === null)
      .length,
);

const formattedTimer = computed(() => {
  const sec = Math.max(0, remainingSeconds.value);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
});

function navColor(q, idx) {
  if (idx === currentIndex.value) return "primary";
  if (q.flagged) return "warning";
  if (q.selectedOptionId !== null) return "success";
  return "grey";
}

async function loadSession() {
  loading.value = true;
  loadError.value = "";
  try {
    const data = await getMockExamSession(sessionId.value);
    if (data.status !== "ACTIVE") {
      router.replace(`/student/mock-exam/${sessionId.value}/result`);
      return;
    }
    session.value = data;
    remainingSeconds.value = Number(data.remainingSeconds ?? 0);
    startCountdown();
  } catch (err) {
    loadError.value = err?.message || t("flashcards.loadError");
  } finally {
    loading.value = false;
  }
}

function startCountdown() {
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => {
    if (remainingSeconds.value > 0) {
      remainingSeconds.value -= 1;
    } else {
      clearInterval(timerId);
      timerId = null;
      submitExam();
    }
  }, 1000);
}

async function persistQuestionState(q, payload, retry = true) {
  try {
    syncingError.value = false;
    await saveMockExamAnswer(sessionId.value, q.id, payload);
  } catch {
    syncingError.value = true;
    if (retry) {
      setTimeout(() => persistQuestionState(q, payload, false), 1500);
    }
  }
}

function selectOption(optionId) {
  const q = currentQuestion.value;
  if (!q) return;
  q.selectedOptionId = optionId;
  persistQuestionState(q, { selectedOptionId: optionId });
}

function toggleFlag() {
  const q = currentQuestion.value;
  if (!q) return;
  q.flagged = !q.flagged;
  persistQuestionState(q, { flagged: q.flagged });
}

async function submitExam() {
  if (submitting.value) return;
  submitting.value = true;
  confirmOpen.value = false;
  try {
    const res = await submitMockExamSession(sessionId.value);
    gamificationStore.notifyXp(res?.xpAwarded ?? 0, res?.newBadges ?? []);
    gamificationStore.loadMe();
    router.replace(`/student/mock-exam/${sessionId.value}/result`);
  } catch (err) {
    loadError.value = err?.message || t("flashcards.saveError");
  } finally {
    submitting.value = false;
  }
}

function handleVisibilityChange() {
  if (!session.value || session.value.status !== "ACTIVE") return;
  if (document.hidden) {
    recordMockExamScreenEvent(sessionId.value, "LEAVE").catch(() => {});
  } else {
    getMockExamSession(sessionId.value)
      .then((data) => {
        if (data.status !== "ACTIVE") {
          router.replace(`/student/mock-exam/${sessionId.value}/result`);
        } else {
          remainingSeconds.value = Number(data.remainingSeconds ?? 0);
        }
      })
      .catch(() => {});
  }
}

function handleKeydown(e) {
  if (!session.value || !currentQuestion.value || confirmOpen.value) return;
  if (e.key === "ArrowLeft" && currentIndex.value > 0) {
    currentIndex.value -= 1;
  } else if (
    e.key === "ArrowRight" &&
    currentIndex.value < session.value.questions.length - 1
  ) {
    currentIndex.value += 1;
  } else if (["1", "2", "3", "4"].includes(e.key)) {
    const opt = currentQuestion.value.options?.[Number(e.key) - 1];
    if (opt) selectOption(opt.id);
  }
}

onMounted(() => {
  loadSession();
  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  if (timerId) clearInterval(timerId);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<style scoped>
.panel-card {
  border: 1px solid #e4ecf7;
}

.option-card {
  border: 1.5px solid #dce6f5;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.option-card:hover {
  border-color: #1f5fd0;
}

.option-selected {
  border-color: #1f5fd0;
  background-color: #f0f6ff;
}

.nav-btn {
  min-width: 40px !important;
}

.question-content {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
