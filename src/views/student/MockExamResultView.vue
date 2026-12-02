<template>
  <StudentDashboardLayout>
    <v-container class="py-6 px-4 px-md-8" style="max-width: 1240px">
      <div class="mock-exam-result-page">
        <PageHeader
          :tag="t('mockExam.eyebrow')"
          :title="result?.session?.title || t('mockExam.resultTitle')"
        >
          <template #actions>
            <v-btn
              color="primary"
              variant="tonal"
              rounded="pill"
              prepend-icon="mdi-arrow-left"
              class="font-weight-bold text-none"
              @click="router.push('/student/mock-exam')"
            >
              {{ t("mockExam.backToSetup") }}
            </v-btn>
          </template>
        </PageHeader>

        <div v-if="loading" class="py-12 text-center">
          <v-progress-circular indeterminate color="primary" size="40" />
        </div>

        <v-alert
          v-else-if="loadError"
          type="error"
          variant="tonal"
          class="mb-4"
        >
          {{ loadError }}
        </v-alert>

        <template v-else-if="result">
          <v-row dense class="mb-5">
            <v-col cols="6" sm="3">
              <v-card
                class="rounded-xl pa-4 text-center bg-white panel-card"
                elevation="0"
              >
                <div class="text-h4 font-weight-black text-primary">
                  {{ result.session.scorePercent }}%
                </div>
                <div class="text-caption text-secondary">
                  {{ t("mockExam.scoreLabel") }}
                </div>
              </v-card>
            </v-col>
            <v-col cols="6" sm="3">
              <v-card
                class="rounded-xl pa-4 text-center bg-white panel-card"
                elevation="0"
              >
                <div class="text-h4 font-weight-black text-success">
                  {{ result.session.correctCount }}/{{
                    result.session.totalQuestions
                  }}
                </div>
                <div class="text-caption text-secondary">
                  {{ t("mockExam.correctLabel") }}
                </div>
              </v-card>
            </v-col>
            <v-col cols="6" sm="3">
              <v-card
                class="rounded-xl pa-4 text-center bg-white panel-card"
                elevation="0"
              >
                <div class="text-h4 font-weight-black text-info">
                  {{ formatDuration(result.session.elapsedSeconds) }}
                </div>
                <div class="text-caption text-secondary">
                  {{ t("mockExam.elapsedLabel") }}
                </div>
              </v-card>
            </v-col>
            <v-col cols="6" sm="3">
              <v-card
                class="rounded-xl pa-4 text-center bg-white panel-card"
                elevation="0"
              >
                <div class="text-h4 font-weight-black text-warning">
                  +{{ result.session.xpAwarded }}
                </div>
                <div class="text-caption text-secondary">
                  {{ t("mockExam.xpLabel") }}
                </div>
              </v-card>
            </v-col>
          </v-row>

          <div class="mb-4">
            <v-chip
              color="secondary"
              variant="tonal"
              prepend-icon="mdi-eye-off-outline"
            >
              {{
                t("mockExam.screenLeaveLabel", {
                  count: result.session.screenLeaveCount,
                })
              }}
            </v-chip>
          </div>

          <v-card
            v-if="result.analysis.previousAttempt"
            class="rounded-xl pa-5 mb-5 bg-white panel-card"
            elevation="0"
          >
            <h3 class="text-subtitle-1 font-weight-bold text-primary mb-1">
              {{ t("mockExam.comparisonTitle") }}
            </h3>
            <div class="text-body-2">
              {{ result.analysis.previousAttempt.scorePercent }}% →
              <strong>{{ result.session.scorePercent }}%</strong>
              ({{
                t("mockExam.comparisonDelta", {
                  delta: scoreDelta,
                })
              }})
            </div>
          </v-card>

          <v-card
            class="rounded-xl pa-5 mb-5 bg-white panel-card"
            elevation="0"
          >
            <h3 class="text-h6 font-weight-bold text-primary mb-3">
              {{ t("mockExam.analysisTitle") }}
            </h3>
            <v-alert
              v-if="result.analysis.weakestLesson"
              type="warning"
              variant="tonal"
              density="compact"
              class="mb-3"
            >
              {{
                t("mockExam.weakestLabel", {
                  title: result.analysis.weakestLesson.title,
                  percent: result.analysis.weakestLesson.accuracyPercent,
                })
              }}
            </v-alert>
            <div
              v-for="item in result.analysis.byLesson"
              :key="item.id"
              class="mb-3"
            >
              <div class="d-flex justify-space-between text-body-2 mb-1">
                <span class="font-weight-medium">{{ item.title }}</span>
                <span
                  >{{ item.correct }}/{{ item.total }} ({{
                    item.accuracyPercent
                  }}%)</span
                >
              </div>
              <v-progress-linear
                :model-value="item.accuracyPercent"
                :color="item.accuracyPercent >= 80 ? 'success' : 'warning'"
                bg-color="grey-lighten-3"
                height="8"
                rounded
              />
            </div>
          </v-card>

          <v-card
            v-if="result.wrongQuestions.length"
            class="rounded-xl pa-5 mb-5 bg-white panel-card"
            elevation="0"
          >
            <h3 class="text-h6 font-weight-bold text-error mb-3">
              {{
                t("mockExam.wrongTitle", {
                  count: result.wrongQuestions.length,
                })
              }}
            </h3>
            <div
              v-for="q in result.wrongQuestions"
              :key="q.id"
              class="review-item pa-4 rounded-lg mb-3"
            >
              <div class="font-weight-bold mb-2">{{ q.content }}</div>
              <div class="text-body-2 text-error mb-1">
                {{ t("mockExam.yourAnswer") }}
                {{ optionText(q, q.selectedOptionId) }}
              </div>
              <div class="text-body-2 text-success mb-1">
                {{ t("mockExam.correctAnswer") }}
                {{ optionText(q, q.correctOptionId) }}
              </div>
              <div
                v-if="q.explanation"
                class="text-caption text-secondary mt-1"
              >
                {{ t("mockExam.explanationLabel") }} {{ q.explanation }}
              </div>
            </div>
          </v-card>

          <v-card
            v-if="result.unansweredQuestions.length"
            class="rounded-xl pa-5 bg-white panel-card"
            elevation="0"
          >
            <h3 class="text-h6 font-weight-bold text-warning mb-3">
              {{
                t("mockExam.unansweredTitle", {
                  count: result.unansweredQuestions.length,
                })
              }}
            </h3>
            <div
              v-for="q in result.unansweredQuestions"
              :key="q.id"
              class="review-item pa-4 rounded-lg mb-3"
            >
              <div class="font-weight-bold mb-2">{{ q.content }}</div>
              <div class="text-body-2 text-success mb-1">
                {{ t("mockExam.correctAnswer") }}
                {{ optionText(q, q.correctOptionId) }}
              </div>
              <div
                v-if="q.explanation"
                class="text-caption text-secondary mt-1"
              >
                {{ t("mockExam.explanationLabel") }} {{ q.explanation }}
              </div>
            </div>
          </v-card>
        </template>
      </div>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { getMockExamResult } from "../../services/mockExam";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import PageHeader from "../../components/shared/PageHeader.vue";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const sessionId = computed(() => Number(route.params.id));
const loading = ref(false);
const loadError = ref("");
const result = ref(null);

const scoreDelta = computed(() => {
  const prev = result.value?.analysis?.previousAttempt?.scorePercent;
  const cur = result.value?.session?.scorePercent;
  if (typeof prev !== "number" || typeof cur !== "number") return "0";
  const diff = Math.round((cur - prev) * 10) / 10;
  return diff > 0 ? `+${diff}` : String(diff);
});

function formatDuration(sec) {
  const s = Math.max(0, Number(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

function optionText(q, optId) {
  return q.options?.find((o) => o.id === optId)?.content || "—";
}

onMounted(async () => {
  loading.value = true;
  try {
    result.value = await getMockExamResult(sessionId.value);
  } catch (err) {
    loadError.value = err?.message || t("flashcards.loadError");
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.panel-card,
.review-item {
  border: 1px solid #e4ecf7;
}
</style>
