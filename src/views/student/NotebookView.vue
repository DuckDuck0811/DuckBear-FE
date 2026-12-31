<template>
  <StudentDashboardLayout>
    <div class="notebook-backdrop">
    <v-container class="py-6 px-4 px-md-8" style="max-width: 1120px">

      <div class="notebook-heading mb-5">
        <div>
          <div class="text-overline text-medium-emphasis">{{ t('notebook.eyebrow') }}</div>
          <h1 class="text-h4 font-weight-black notebook-title">{{ t('notebook.title') }}</h1>
          <p class="text-body-2 text-medium-emphasis mb-0 mt-1">{{ t('notebook.subtitle') }}</p>
        </div>
      </div>

      <v-card rounded="0" variant="flat" class="pa-4 pa-md-5 mb-5 hero-card">
        <div class="d-flex flex-wrap align-center justify-space-between ga-4">
          <div class="hero-copy">
            <div class="text-h5 font-weight-black hero-title">
              <template v-if="dueToday > 0">{{ t('notebook.hero.dueCount', { count: dueToday }) }}</template>
              <template v-else>{{ t('notebook.hero.allDone') }}</template>
            </div>
            <div class="text-body-2 mt-1 hero-hint">
              <template v-if="dueToday > 0">{{ t('notebook.hero.dueHint') }}</template>
              <template v-else>{{ t('notebook.hero.allDoneHint') }}</template>
            </div>
            <div v-if="stats?.streakDays > 0" class="d-inline-flex align-center ga-1 mt-2 hero-streak-pill">
              <v-icon size="15" color="#d97706">mdi-fire</v-icon>{{ t('notebook.hero.streak', { days: stats.streakDays }) }}
            </div>
          </div>
          <div class="d-flex flex-wrap align-center ga-2 hero-actions">
            <v-btn rounded="0" size="large" class="hero-cta-btn" prepend-icon="mdi-play-circle-outline"
              :to="dueToday > 0 ? '/student/notebook/review?mode=due' : '/student/notebook/review?mode=free'">
              {{ dueToday > 0 ? t('notebook.quickReview.reviewDue', { count: dueToday }) : t('notebook.quickReview.reviewFree') }}
            </v-btn>
            <v-menu>
              <template #activator="{ props: menuProps }">
                <v-btn v-bind="menuProps" variant="tonal" color="#14566f" rounded="0" append-icon="mdi-chevron-down">{{ t('notebook.hero.otherModes') }}</v-btn>
              </template>
              <v-list density="compact" rounded="0">
                <v-list-item prepend-icon="mdi-repeat" :title="t('notebook.quickReview.reviewFrequent')" to="/student/notebook/review?mode=frequent" />
                <v-list-item prepend-icon="mdi-lightning-bolt-outline" :title="t('notebook.practice.practiceAllBtn')" :disabled="practiceStarting" @click="startPractice({ mode: 'ALL' })" />
                <v-divider v-if="chapters.length" />
                <v-list-subheader v-if="chapters.length">{{ t('notebook.quickReview.reviewByChapter') }}</v-list-subheader>
                <v-list-item v-for="ch in chapters" :key="ch.chapterId" :title="ch.title"
                  :subtitle="`${ch.dueCount > 0 ? ch.dueCount + ' ' + t('notebook.tabs.due') + ' · ' : ''}${ch.active} ${t('notebook.tabs.active')}`"
                  :to="`/student/notebook/review?mode=chapter&chapterId=${ch.chapterId}`" />
              </v-list>
            </v-menu>
          </div>
        </div>
      </v-card>

      <div class="notebook-list-toolbar mb-4">
        <FilterChips v-model="activeTab" :items="tabItems" />
        <v-select v-model="selectedChapterId" :items="chapterOptions" item-title="title" item-value="chapterId"
          :label="t('notebook.chapterFilter')" clearable density="compact" variant="outlined" hide-details
          class="chapter-filter" @update:model-value="onFilterChange" />
      </div>

      <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
        <div class="d-flex align-center justify-space-between flex-wrap ga-2">
          <span>{{ errorMessage }}</span>
          <v-btn size="small" variant="text" color="error" @click="loadItems">
            {{ t('notebook.retry') }}
          </v-btn>
        </div>
      </v-alert>

      <div v-if="loading" class="d-flex flex-column ga-3">
        <v-skeleton-loader v-for="n in 3" :key="n" type="article" rounded="0" />
      </div>

      <EmptyState
        v-else-if="items.length === 0"
        :icon="emptyState.icon"
        :title="emptyState.title"
        :description="emptyState.description"
      />

      <div v-else class="notebook-questions-grid">
        <v-card
          v-for="item in items"
          :key="item.id"
          rounded="0"
          variant="flat"
          :class="[
            'notebook-item-card pa-4 cursor-pointer',
            item.status === 'MASTERED'
              ? 'notebook-item-card--mastered'
              : isDue(item)
                ? 'notebook-item-card--due'
                : 'notebook-item-card--active',
          ]"
          @click="openDetail(item.questionId)"
        >
          <div class="d-flex flex-column h-100 justify-space-between ga-3">
            <div>
              <div class="d-flex align-center justify-space-between ga-2 mb-2">
                <v-chip size="x-small" color="#14566f" variant="tonal" class="font-weight-bold">
                  {{ t(`notebook.questionTypes.${item.question?.type}`, item.question?.type) }}
                </v-chip>
                <div class="d-flex align-center ga-1" :aria-label="t('notebook.boxLabel', { box: item.box })">
                  <span class="text-caption text-medium-emphasis mr-1">
                    {{ t('notebook.boxLabel', { box: item.box }) }}
                  </span>
                  <span
                    v-for="dot in 5"
                    :key="dot"
                    class="leitner-dot"
                    :class="{ 'leitner-dot-active': dot <= item.box }"
                  />
                </div>
              </div>

              <div class="notebook-item-question mb-1">
                {{ truncate(item.question?.content) }}
              </div>
              <div
                v-if="item.question?.lesson"
                class="text-caption text-medium-emphasis"
              >
                {{ item.question.lesson.chapter?.title }} · {{ item.question.lesson.title }}
              </div>
            </div>

            <div class="notebook-item-footer d-flex align-center justify-space-between ga-2 pt-2">
              <span class="text-caption font-weight-bold" style="color: #64748b">
                {{ t('notebook.wrongCount', { count: item.wrongCount }) }}
              </span>
              <v-chip
                size="x-small"
                :color="item.status === 'MASTERED' ? 'success' : isDue(item) ? 'warning' : 'default'"
                variant="tonal"
                class="font-weight-bold"
              >
                {{ formatNextReview(item) }}
              </v-chip>
            </div>
          </div>
        </v-card>

        <ListPagination
          v-model="page"
          :total="total"
          :page-size="limit"
          class="notebook-pagination mt-2"
          @update:model-value="loadItems"
        />
      </div>

      <v-expansion-panels v-if="bookGroups.length" class="mt-6" flat>
        <v-expansion-panel rounded="0" elevation="0" class="stats-panel">
          <v-expansion-panel-title class="font-weight-bold text-subtitle-2">
            <v-icon class="mr-2" size="18">mdi-bookshelf</v-icon>{{ t('notebook.booksSection.title') }}
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <p class="text-body-2 text-medium-emphasis mt-2 mb-3">{{ t('notebook.booksSection.description') }}</p>
            <v-expansion-panels multiple variant="accordion">
              <v-expansion-panel v-for="book in bookGroups" :key="book.title" rounded="0">
                <v-expansion-panel-title>
                  <div class="w-100 pr-3">
                    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-2">
                      <span class="font-weight-bold">{{ book.title }}</span>
                      <div class="d-flex flex-wrap ga-2">
                        <v-chip size="x-small" color="warning" variant="tonal" class="font-weight-bold">{{ t('notebook.booksSection.active', { count: book.active }) }}</v-chip>
                        <v-chip size="x-small" color="error" variant="tonal" class="font-weight-bold">{{ t('notebook.booksSection.due', { count: book.dueCount }) }}</v-chip>
                        <v-chip size="x-small" color="success" variant="tonal" class="font-weight-bold">{{ t('notebook.booksSection.mastered', { count: book.mastered }) }}</v-chip>
                      </div>
                    </div>
                    <v-progress-linear :model-value="book.active + book.mastered > 0 ? Math.round((book.mastered / (book.active + book.mastered)) * 100) : 0" color="#0f766e" bg-color="#e2e8f0" height="6" rounded />
                  </div>
                </v-expansion-panel-title>
                <v-expansion-panel-text>
                  <v-list density="compact" class="pa-0">
                    <v-list-item v-for="chapter in book.chapters" :key="chapter.chapterId" class="px-0">
                      <v-list-item-title>{{ chapter.title }}</v-list-item-title>
                      <v-list-item-subtitle>{{ t('notebook.booksSection.chapterSummary', { active: chapter.active, due: chapter.dueCount, mastered: chapter.mastered }) }}</v-list-item-subtitle>
                      <template #append><v-btn size="small" variant="tonal" color="primary" :to="`/student/notebook/review?mode=chapter&chapterId=${chapter.chapterId}`">{{ t('notebook.weakChapters.reviewChapter') }}</v-btn></template>
                    </v-list-item>
                  </v-list>
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>

      <!-- ④ Statistics section — collapsed by default -->
      <v-expansion-panels class="mt-6" flat>
        <v-expansion-panel rounded="0" elevation="0" class="stats-panel">
          <v-expansion-panel-title class="font-weight-bold text-subtitle-2">
            <v-icon class="mr-2" size="18">mdi-chart-bar</v-icon>
            {{ t('notebook.statsSection.title') }}
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <div class="pt-2">

              <!-- 4 stat cards -->
              <template v-if="statsLoading">
                <v-row dense class="mb-4">
                  <v-col v-for="n in 4" :key="n" cols="6" md="3">
                    <v-skeleton-loader type="list-item-two-line" rounded="0" />
                  </v-col>
                </v-row>
              </template>
              <template v-else-if="stats">
                <v-row dense class="mb-4">
                  <v-col cols="6" md="3">
                    <v-card rounded="0" border elevation="0" class="pa-4 h-100">
                      <div class="text-caption text-medium-emphasis">{{ t('notebook.stats.totalWrong') }}</div>
                      <div class="text-h5 font-weight-black mt-1">{{ stats.totalWrong }}</div>
                    </v-card>
                  </v-col>
                  <v-col cols="6" md="3">
                    <v-card rounded="0" border elevation="0" class="pa-4 h-100">
                      <div class="text-caption text-medium-emphasis">{{ t('notebook.stats.mastered') }}</div>
                      <div class="text-h5 font-weight-black text-success mt-1">
                        {{ stats.mastered }}
                        <span class="text-body-2 font-weight-medium text-medium-emphasis">({{ stats.masteredRate }}%)</span>
                      </div>
                    </v-card>
                  </v-col>
                  <v-col cols="6" md="3">
                    <v-card rounded="0" border elevation="0" class="pa-4 h-100">
                      <div class="text-caption text-medium-emphasis">{{ t('notebook.stats.reviewedThisWeek') }}</div>
                      <div class="text-h5 font-weight-black text-primary mt-1">
                        {{ stats.reviewedThisWeek }}
                        <span class="text-body-2 font-weight-medium text-medium-emphasis">
                          · {{ t('notebook.stats.accuracyFmt', { pct: stats.accuracyThisWeek }) }}
                        </span>
                      </div>
                    </v-card>
                  </v-col>
                  <v-col cols="6" md="3">
                    <v-card rounded="0" border elevation="0" class="pa-4 h-100">
                      <div class="text-caption text-medium-emphasis">{{ t('notebook.stats.streakDays') }}</div>
                      <div class="text-h5 font-weight-black text-warning mt-1">
                        {{ stats.streakDays }} {{ t('notebook.stats.daysUnit') }}
                      </div>
                    </v-card>
                  </v-col>
                </v-row>

                <!-- 14-day chart: only when >= 3 days have data -->
                <v-card rounded="0" border elevation="0" class="pa-4 mb-4">
                  <div class="d-flex align-center justify-space-between mb-3">
                    <span class="text-subtitle-2 font-weight-bold">{{ t('notebook.stats.chartTitle') }}</span>
                    <div class="d-flex align-center ga-3 text-caption text-medium-emphasis">
                      <span class="d-flex align-center ga-1">
                        <span class="legend-dot bg-success" /> {{ t('notebook.review.correctCount') }}
                      </span>
                      <span class="d-flex align-center ga-1">
                        <span class="legend-dot bg-error" /> {{ t('notebook.review.wrongCount') }}
                      </span>
                    </div>
                  </div>
                  <template v-if="chartDaysWithData >= 3">
                    <div class="chart-bars">
                      <div
                        v-for="day in stats.reviewsByDay"
                        :key="day.date"
                        class="chart-col"
                        :title="`${day.date}: ${day.correct} ✓ / ${day.wrong} ✗`"
                      >
                        <div class="chart-stack">
                          <div
                            v-if="day.wrong > 0"
                            class="bar-wrong"
                            :style="{ height: `${(day.wrong / maxDayTotal) * 100}%` }"
                          />
                          <div
                            v-if="day.correct > 0"
                            class="bar-correct"
                            :style="{ height: `${(day.correct / maxDayTotal) * 100}%` }"
                          />
                        </div>
                        <span class="chart-label">{{ day.date.slice(8, 10) }}</span>
                      </div>
                    </div>
                  </template>
                  <div v-else class="text-body-2 text-medium-emphasis text-center py-4">
                    {{ t('notebook.stats.chartNeedMoreDays') }}
                  </div>
                </v-card>

              </template>

              <v-alert v-if="statsError" type="error" variant="tonal" density="compact">
                {{ statsError }}
                <template #append>
                  <v-btn size="small" variant="text" color="error" @click="loadStats">{{ t('notebook.retry') }}</v-btn>
                </template>
              </v-alert>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>

    </v-container>
    </div>

    <NotebookDetailDialog
      v-model="detailOpen"
      :question-id="detailQuestionId"
      @dismissed="onDismissed"
    />
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useNotebookPractice } from '../../composables/useNotebookPractice';
import StudentDashboardLayout from '../../layouts/StudentDashboardLayout.vue';
import FilterChips from '../../components/shared/FilterChips.vue';
import EmptyState from '../../components/shared/EmptyState.vue';
import ListPagination from '../../components/shared/ListPagination.vue';
import NotebookDetailDialog from '../../components/notebook/NotebookDetailDialog.vue';
import { getChapters, getNotebook, getStats } from '../../services/notebook';
import { useNotebookStore } from '../../stores/notebook';

const { t } = useI18n();
const { starting: practiceStarting, startPractice } = useNotebookPractice();
const notebookStore = useNotebookStore();

// ---- list state ----
const activeTab = ref('due');
const selectedChapterId = ref(null);
const page = ref(1);
const limit = 8;
const total = ref(0);
const items = ref([]);
const loading = ref(false);
const errorMessage = ref('');

// ---- stats state ----
const stats = ref(null);
const statsLoading = ref(false);
const statsError = ref('');
const chapters = ref([]);

// ---- detail dialog ----
const detailOpen = ref(false);
const detailQuestionId = ref(null);

// ---- computed ----
const dueToday = computed(() => notebookStore.summary.dueToday ?? 0);

const chapterOptions = computed(() => chapters.value);

const bookGroups = computed(() => {
  const groups = new Map();
  for (const chapter of chapters.value) {
    const title = chapter.bookTitle || t('notebook.booksSection.uncategorized');
    if (!groups.has(title)) {
      groups.set(title, { title, active: 0, mastered: 0, dueCount: 0, chapters: [] });
    }
    const book = groups.get(title);
    book.active += Number(chapter.active || 0);
    book.mastered += Number(chapter.mastered || 0);
    book.dueCount += Number(chapter.dueCount || 0);
    book.chapters.push(chapter);
  }
  return [...groups.values()].sort((a, b) => b.active - a.active || a.title.localeCompare(b.title, 'vi'));
});

const tabItems = computed(() => [
  { value: 'due',      label: `${t('notebook.tabs.due')} (${notebookStore.summary.dueToday})` },
  { value: 'active',   label: `${t('notebook.tabs.active')} (${notebookStore.summary.active})` },
  { value: 'mastered', label: `${t('notebook.tabs.mastered')} (${notebookStore.summary.mastered})` },
  { value: 'all',      label: `${t('notebook.tabs.all')} (${notebookStore.summary.active + notebookStore.summary.mastered})` },
]);

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / limit)));

const emptyState = computed(() => {
  if (activeTab.value === 'due')
    return { icon: 'mdi-check-decagram-outline', title: t('notebook.empty.dueTitle'), description: t('notebook.empty.dueDescription') };
  if (activeTab.value === 'mastered')
    return { icon: 'mdi-trophy-outline', title: t('notebook.empty.masteredTitle'), description: t('notebook.empty.masteredDescription') };
  return { icon: 'mdi-notebook-outline', title: t('notebook.empty.activeTitle'), description: t('notebook.empty.activeDescription') };
});

const maxDayTotal = computed(() => {
  const list = stats.value?.reviewsByDay || [];
  return Math.max(1, ...list.map((d) => d.correct + d.wrong));
});

const chartDaysWithData = computed(() => {
  const list = stats.value?.reviewsByDay || [];
  return list.filter((d) => d.correct + d.wrong > 0).length;
});

// ---- helpers ----
function truncate(text = '', max = 160) {
  return text.length <= max ? text : `${text.slice(0, max).trim()}...`;
}

function isDue(item) {
  if (item.status === 'MASTERED') return false;
  return new Date(item.nextReviewAt).getTime() <= Date.now();
}

function formatNextReview(item) {
  if (item.status === 'MASTERED') return t('notebook.masteredBadge');
  const diffMs = new Date(item.nextReviewAt).getTime() - Date.now();
  if (diffMs <= 0) return t('notebook.dueNow');
  const days = Math.max(1, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
  return t('notebook.reviewInDays', { days });
}

function openDetail(questionId) {
  detailQuestionId.value = questionId;
  detailOpen.value = true;
}

function onDismissed() {
  notebookStore.loadSummary();
  loadStats();
  loadChapters();
  loadItems();
}

function onFilterChange() {
  page.value = 1;
  loadItems();
}

// ---- data fetching ----
async function loadStats() {
  statsLoading.value = true;
  statsError.value = '';
  try {
    stats.value = await getStats();
  } catch (err) {
    statsError.value = err?.message || t('notebook.loadError');
  } finally {
    statsLoading.value = false;
  }
}

async function loadChapters() {
  try {
    chapters.value = await getChapters();
  } catch {
    chapters.value = [];
  }
}

async function loadItems() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const params = { page: page.value, limit };
    if (activeTab.value === 'due')      params.due = true;
    else if (activeTab.value === 'active')   params.status = 'ACTIVE';
    else if (activeTab.value === 'mastered') params.status = 'MASTERED';
    if (selectedChapterId.value) params.unit = selectedChapterId.value;
    const data = await getNotebook(params);
    items.value = data.items || [];
    total.value = Number(data.total ?? 0);
  } catch (err) {
    errorMessage.value = err?.message || t('notebook.loadError');
  } finally {
    loading.value = false;
  }
}

// Auto-select sensible default tab once summary is loaded
watch(dueToday, (val) => {
  if (activeTab.value === 'due' && val === 0) {
    activeTab.value = 'active';
  }
}, { immediate: false });

watch(activeTab, () => {
  page.value = 1;
  loadItems();
});

onMounted(async () => {
  await notebookStore.loadSummary();
  // After summary loads, pick default tab
  if (notebookStore.summary.dueToday === 0) {
    activeTab.value = 'active';
  }
  loadStats();
  loadChapters();
  loadItems();
});
</script>

<style scoped>
/* Leitner dots */
.leitner-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background-color: #dbe6f5;
  display: inline-block;
}
.leitner-dot-active {
  background-color: rgb(var(--v-theme-primary));
}
.cursor-pointer {
  cursor: pointer;
}

/* Stats expansion panel border */
.stats-panel {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)) !important;
}

/* 14-day chart */
.chart-bars {
  display: grid;
  grid-template-columns: repeat(14, minmax(0, 1fr));
  gap: 6px;
  align-items: end;
  height: 96px;
}
.chart-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}
.chart-stack {
  flex: 1;
  width: 100%;
  max-width: 18px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 1px;
  background: #e2e8f0; /* visible grey base even at 0 */
  border-radius: 4px;
  overflow: hidden;
}
.bar-correct {
  background-color: rgb(var(--v-theme-success));
  width: 100%;
}
.bar-wrong {
  background-color: rgb(var(--v-theme-error));
  width: 100%;
}
.chart-label {
  font-size: 10px;
  color: #64748b;
  margin-top: 4px;
}
.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  display: inline-block;
}

.notebook-backdrop {
  min-height: calc(100vh - 64px);
  background-color: #eef5f9;
  background-image:
    radial-gradient(circle at 10% 12%, rgba(20, 86, 111, 0.08), transparent 36%),
    radial-gradient(circle at 90% 85%, rgba(255, 181, 71, 0.12), transparent 34%),
    radial-gradient(#cbd5e1 1.1px, transparent 1.1px);
  background-size: auto, auto, 22px 22px;
}

.hero-card {
  background: #ffffff !important;
  border: 1px solid #dce8ee !important;
  border-left: 5px solid #14566f !important;
  box-shadow: 0 6px 18px rgba(20, 86, 111, 0.06) !important;
}

.notebook-heading { display: flex; align-items: end; justify-content: space-between; }
.notebook-title { color: #0f293a; letter-spacing: -0.025em; }
.notebook-list-toolbar { display: flex; align-items: end; justify-content: space-between; gap: 16px; }
.chapter-filter { flex: 0 1 280px; }
.hero-copy { min-width: min(100%, 280px); }
.hero-actions { flex: 0 0 auto; }

.notebook-backdrop :deep(.v-card),
.notebook-backdrop :deep(.v-alert),
.notebook-backdrop :deep(.v-expansion-panel) {
  border-radius: 12px !important;
}

.notebook-backdrop :deep(.v-btn),
.notebook-backdrop :deep(.v-field),
.notebook-pagination :deep(.v-btn) {
  border-radius: 8px !important;
}

.notebook-backdrop :deep(.v-chip),
.notebook-backdrop :deep(.v-progress-linear) {
  border-radius: 6px !important;
}

.hero-title {
  color: #0f293a !important;
}

.hero-hint {
  color: #475569;
}

.hero-streak-pill {
  background: #fef3c7;
  color: #92400e;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 999px;
}

.hero-cta-btn {
  background-color: #14566f !important;
  color: #ffffff !important;
  font-weight: 800 !important;
  padding: 0 24px !important;
}

.notebook-questions-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 959px) {
  .notebook-questions-grid { grid-template-columns: 1fr; }
}

.notebook-pagination { grid-column: 1 / -1; width: 100%; }

@media (max-width: 599px) {
  .notebook-title { font-size: 1.65rem !important; }
  .notebook-list-toolbar { align-items: stretch; flex-direction: column; gap: 8px; }
  .chapter-filter { flex: 1 1 auto; width: 100%; }
  .hero-copy, .hero-actions { width: 100%; }
  .hero-actions > * { flex: 1 1 auto; }
  .hero-cta-btn { min-height: 44px; }
}

.notebook-item-card {
  background: #ffffff !important;
  border: 1px solid #dce8ee !important;
  border-left-width: 4px !important;
  box-shadow: 0 3px 10px rgba(20, 86, 111, 0.05) !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease !important;
}

.notebook-item-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(20, 86, 111, 0.1) !important;
}

.notebook-item-card--due {
  border-left-color: #ffb547 !important;
}

.notebook-item-card--active {
  border-left-color: #14566f !important;
}

.notebook-item-card--mastered {
  border-left-color: #0f766e !important;
}

.notebook-item-question {
  font-size: 0.96rem;
  font-weight: 700;
  line-height: 1.45;
  color: #0f293a;
}

.notebook-item-footer {
  border-top: 1px solid #eef2f6;
}
</style>
