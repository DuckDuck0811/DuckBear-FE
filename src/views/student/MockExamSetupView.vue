<template>
  <StudentDashboardLayout>
    <v-container class="py-6 px-4 px-md-8" style="max-width: 1240px">
      <div class="mock-exam-setup-page">
        <PageHeader
          :tag="t('mockExam.eyebrow')"
          :title="t('mockExam.title')"
          :subtitle="t('mockExam.subtitle')"
        />

        <v-alert
          v-if="activeSession"
          type="warning"
          variant="tonal"
          class="mb-5"
        >
          <div class="d-flex align-center justify-space-between ga-3 flex-wrap">
            <span class="font-weight-bold">{{
              t("mockExam.activeBanner")
            }}</span>
            <v-btn
              color="warning"
              variant="flat"
              rounded="pill"
              class="font-weight-bold text-none"
              @click="router.push(`/student/mock-exam/${activeSession.id}`)"
            >
              {{ t("mockExam.resumeBtn") }}
            </v-btn>
          </div>
        </v-alert>

        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
          {{ errorMessage }}
        </v-alert>

        <div v-if="loading" class="py-10 text-center">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <v-row v-else>
          <v-col cols="12" lg="7">
            <v-card class="rounded-xl pa-5 bg-white panel-card" elevation="0">
              <h3 class="text-h6 font-weight-bold text-primary mb-3">
                {{ t("mockExam.scopeTitle") }}
              </h3>

              <EmptyState
                v-if="!books.length"
                :title="t('mockExam.emptyOptionsTitle')"
                :description="t('mockExam.emptyOptionsDescription')"
                icon="mdi-book-open-variant-outline"
              />

              <template v-else>
                <v-expansion-panels variant="accordion" class="mb-4">
                  <v-expansion-panel
                    v-for="book in books"
                    :key="book.id"
                    elevation="0"
                    class="book-panel mb-2 rounded-lg"
                  >
                    <v-expansion-panel-title
                      class="font-weight-bold text-primary"
                    >
                      <div
                        class="d-flex align-center justify-space-between w-100 pr-2"
                      >
                        <span>{{ book.title }}</span>
                        <div class="d-flex align-center ga-2">
                          <v-chip size="x-small" color="info" variant="tonal">
                            {{ book.questionCount }}
                          </v-chip>
                          <v-btn
                            size="x-small"
                            variant="tonal"
                            color="primary"
                            :disabled="!scopeLessonIds(book).length"
                            @click.stop="toggleScopeSelection(book)"
                          >
                            {{
                              t(
                                isScopeFullySelected(book)
                                  ? "mockExam.deselectScope"
                                  : "mockExam.selectBook",
                              )
                            }}
                          </v-btn>
                        </div>
                      </div>
                    </v-expansion-panel-title>
                    <v-expansion-panel-text>
                      <div
                        v-for="ch in book.chapters"
                        :key="ch.id"
                        class="mb-3"
                      >
                        <div class="d-flex align-center justify-space-between ga-2 mb-1">
                          <div class="text-subtitle-2 font-weight-bold">
                            {{ ch.title }}
                          </div>
                          <v-btn
                            size="x-small"
                            variant="text"
                            color="primary"
                            :disabled="!scopeLessonIds(ch).length"
                            @click="toggleScopeSelection(ch)"
                          >
                            {{
                              t(
                                isScopeFullySelected(ch)
                                  ? "mockExam.deselectScope"
                                  : "mockExam.selectChapter",
                              )
                            }}
                          </v-btn>
                        </div>
                        <div class="d-flex flex-column pl-2">
                          <v-checkbox
                            v-for="lesson in ch.lessons"
                            :key="lesson.id"
                            v-model="selectedLessonIds"
                            :value="lesson.id"
                            :label="`${lesson.title} (${lesson.questionCount})`"
                            :disabled="lesson.questionCount === 0"
                            density="compact"
                            hide-details
                            color="primary"
                          />
                        </div>
                      </div>
                    </v-expansion-panel-text>
                  </v-expansion-panel>
                </v-expansion-panels>

                <v-alert
                  v-if="!books.some((book) => book.questionCount > 0)"
                  type="info"
                  variant="tonal"
                  density="compact"
                  class="mb-4"
                >
                  {{ t("mockExam.noQuestionsInBooks") }}
                </v-alert>

                <div class="text-caption font-weight-bold text-primary mb-3">
                  {{
                    t("mockExam.selectedSummary", {
                      lessons: selectedLessonIds.length,
                      questions: availableQuestionCount,
                    })
                  }}
                </div>

                <v-row dense class="mb-4">
                  <v-col cols="12" sm="6">
                    <div class="text-caption text-secondary mb-1">
                      {{ t("mockExam.questionCountLabel") }}
                    </div>
                    <v-btn-toggle
                      v-model="questionCount"
                      mandatory
                      color="primary"
                      variant="outlined"
                      density="comfortable"
                    >
                      <v-btn :value="10">10</v-btn>
                      <v-btn :value="20">20</v-btn>
                      <v-btn :value="30">30</v-btn>
                    </v-btn-toggle>
                  </v-col>

                  <v-col cols="12" sm="6">
                    <div class="text-caption text-secondary mb-1">
                      {{ t("mockExam.durationLabel") }}
                    </div>
                    <v-select
                      v-model="durationMinutes"
                      :items="durationOptions"
                      item-title="title"
                      item-value="value"
                      variant="outlined"
                      density="compact"
                      hide-details
                    />
                  </v-col>
                </v-row>

                <v-btn
                  block
                  size="large"
                  color="primary"
                  variant="flat"
                  rounded="pill"
                  prepend-icon="mdi-play-circle-outline"
                  class="font-weight-bold text-none"
                  :loading="starting"
                  :disabled="
                    !selectedLessonIds.length || Boolean(activeSession)
                  "
                  @click="startExam"
                >
                  {{ t("mockExam.startBtn") }}
                </v-btn>
              </template>
            </v-card>
          </v-col>

          <v-col cols="12" lg="5">
            <v-card class="rounded-xl pa-5 bg-white panel-card" elevation="0">
              <h3 class="text-h6 font-weight-bold text-primary mb-3">
                {{ t("mockExam.historyTitle") }}
              </h3>

              <div
                v-if="!history.length"
                class="text-body-2 text-secondary py-6 text-center"
              >
                {{ t("mockExam.emptyHistory") }}
              </div>

              <v-list v-else density="comfortable" class="pa-0">
                <v-list-item
                  v-for="item in history"
                  :key="item.id"
                  class="rounded-lg mb-2 history-item px-3"
                >
                  <template #title>
                    <div class="font-weight-bold text-primary text-truncate">
                      {{ item.title }}
                    </div>
                  </template>
                  <template #subtitle>
                    <div class="d-flex align-center ga-2 flex-wrap mt-1">
                      <v-chip
                        size="x-small"
                        :color="statusColor(item.status)"
                        variant="tonal"
                        class="font-weight-bold"
                      >
                        {{ statusLabel(item.status) }}
                      </v-chip>
                      <span
                        v-if="item.status !== 'ACTIVE'"
                        class="text-caption"
                      >
                        {{ item.correctCount ?? 0 }}/{{
                          item.totalQuestions
                        }}
                        ({{ item.scorePercent ?? 0 }}%)
                      </span>
                    </div>
                  </template>
                  <template #append>
                    <v-btn
                      size="small"
                      variant="tonal"
                      color="primary"
                      rounded="pill"
                      class="text-none font-weight-bold"
                      @click="
                        router.push(
                          item.status === 'ACTIVE'
                            ? `/student/mock-exam/${item.id}`
                            : `/student/mock-exam/${item.id}/result`,
                        )
                      "
                    >
                      {{
                        item.status === "ACTIVE"
                          ? t("mockExam.resumeBtn")
                          : t("mockExam.viewResult")
                      }}
                    </v-btn>
                  </template>
                </v-list-item>
              </v-list>
            </v-card>
          </v-col>
        </v-row>
      </div>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import {
  createMockExamSession,
  getMockExamOptions,
  listMockExamHistory,
} from "../../services/mockExam";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import EmptyState from "../../components/shared/EmptyState.vue";

const router = useRouter();
const { t } = useI18n();

const loading = ref(false);
const starting = ref(false);
const errorMessage = ref("");
const books = ref([]);
const history = ref([]);

const selectedLessonIds = ref([]);
const questionCount = ref(10);
const durationMinutes = ref(null);

const activeSession = computed(
  () => history.value.find((h) => h.status === "ACTIVE") || null,
);

const availableQuestionCount = computed(() => {
  const selectedSet = new Set(selectedLessonIds.value);
  let total = 0;
  for (const b of books.value) {
    for (const c of b.chapters) {
      for (const l of c.lessons) {
        if (selectedSet.has(l.id)) total += l.questionCount;
      }
    }
  }
  return total;
});

const durationOptions = computed(() => {
  const actualCount = Math.min(
    questionCount.value,
    Math.max(1, availableQuestionCount.value || questionCount.value),
  );
  return [
    {
      title: t("mockExam.durationDefault", { minutes: actualCount }),
      value: null,
    },
    { title: t("mockExam.durationMinutes", { minutes: 15 }), value: 15 },
    { title: t("mockExam.durationMinutes", { minutes: 30 }), value: 30 },
    { title: t("mockExam.durationMinutes", { minutes: 45 }), value: 45 },
  ];
});

function scopeLessonIds(scope) {
  const lessons = scope.lessons ||
    scope.chapters?.flatMap((chapter) => chapter.lessons) || [];
  return lessons.filter((lesson) => lesson.questionCount > 0).map((lesson) => lesson.id);
}

function toggleScopeSelection(scope) {
  const ids = scopeLessonIds(scope);
  const selected = new Set(selectedLessonIds.value);
  const allSelected = ids.length > 0 && ids.every((id) => selected.has(id));
  for (const id of ids) {
    if (allSelected) selected.delete(id);
    else selected.add(id);
  }
  selectedLessonIds.value = [...selected];
}

function isScopeFullySelected(scope) {
  const ids = scopeLessonIds(scope);
  const selected = new Set(selectedLessonIds.value);
  return ids.length > 0 && ids.every((id) => selected.has(id));
}

function statusColor(status) {
  if (status === "ACTIVE") return "warning";
  if (status === "EXPIRED_SUBMITTED") return "info";
  return "success";
}

function statusLabel(status) {
  if (status === "ACTIVE") return t("mockExam.statusActive");
  if (status === "EXPIRED_SUBMITTED") return t("mockExam.statusExpired");
  return t("mockExam.statusSubmitted");
}

async function startExam() {
  if (!selectedLessonIds.value.length || starting.value) return;
  starting.value = true;
  errorMessage.value = "";
  try {
    const payload = {
      lessonIds: selectedLessonIds.value,
      count: questionCount.value,
      ...(durationMinutes.value
        ? { durationMinutes: durationMinutes.value }
        : {}),
    };
    const session = await createMockExamSession(payload);
    router.push(`/student/mock-exam/${session.id}`);
  } catch (err) {
    errorMessage.value = err?.message || t("flashcards.loadError");
  } finally {
    starting.value = false;
  }
}

onMounted(async () => {
  loading.value = true;
  try {
    const [optRes, histRes] = await Promise.all([
      getMockExamOptions(),
      listMockExamHistory(20),
    ]);
    books.value = Array.isArray(optRes?.books) ? optRes.books : [];
    history.value = Array.isArray(histRes) ? histRes : [];
  } catch (err) {
    errorMessage.value = err?.message || t("flashcards.loadError");
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.panel-card,
.book-panel,
.history-item {
  border: 1px solid #e4ecf7;
}
</style>
