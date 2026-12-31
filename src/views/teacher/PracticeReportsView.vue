<template>
  <v-layout class="reports-page min-vh-100">
    <AppHeader />
    <TeacherSidebar />
    <v-main>
      <v-container class="reports-container py-7 px-4 px-md-8">
        <header class="reports-heading mb-5">
          <div class="reports-heading-icon"><v-icon icon="mdi-flag-checkered" size="26" /></div>
          <div>
            <div class="text-overline text-primary">{{ t('practiceReportsPage.eyebrow') }}</div>
            <h1 class="text-h4 font-weight-black">{{ t('practiceReportsPage.title') }}</h1>
            <p class="text-body-2 text-medium-emphasis mb-0">{{ t('practiceReportsPage.subtitle') }}</p>
          </div>
        </header>

        <v-tabs v-model="status" color="primary" class="mb-4">
          <v-tab value="pending">{{ t('practiceReportsPage.pending') }}</v-tab>
          <v-tab value="resolved">{{ t('practiceReportsPage.resolved') }}</v-tab>
        </v-tabs>

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable @click:close="error = ''">
          {{ error }}
        </v-alert>

        <div v-if="loading" class="d-flex flex-column ga-3">
          <v-skeleton-loader v-for="index in 3" :key="index" type="article" rounded="xl" />
        </div>
        <EmptyState
          v-else-if="!reports.length"
          icon="mdi-flag-checkered"
          :title="t(status === 'pending' ? 'practiceReportsPage.emptyPending' : 'practiceReportsPage.emptyResolved')"
        />
        <div v-else class="reports-list">
          <v-card v-for="report in reports" :key="report.id" rounded="xl" variant="flat" class="report-card pa-4 pa-md-5">
            <div class="report-meta d-flex flex-wrap align-center ga-2 mb-3">
              <v-chip size="small" color="primary" variant="tonal">{{ report.session.student.fullName }}</v-chip>
              <v-chip
                v-for="membership in report.session.student.classMemberships"
                :key="membership.class.id"
                size="small"
                variant="outlined"
              >{{ membership.class.name }}</v-chip>
              <span class="text-caption text-medium-emphasis ml-md-auto">{{ formatDate(report.reportedAt) }}</span>
            </div>

            <div class="text-caption text-medium-emphasis mb-1">
              {{ report.session.lesson?.title || report.session.kc?.name || t('practiceReportsPage.practiceSession') }}
            </div>
            <h2 class="text-subtitle-1 font-weight-bold mb-2">{{ report.content }}</h2>
            <v-alert density="compact" variant="tonal" color="warning" class="mb-3">
              <strong>{{ t('practiceReportsPage.reason') }}:</strong>
              {{ report.reportReason ? t(`questionReport.reasons.${report.reportReason}`) : t('practiceReportsPage.noReason') }}
            </v-alert>

            <v-expansion-panels v-if="questionOptions(report).length || report.explanation" class="mb-3" flat>
              <v-expansion-panel rounded="lg" class="report-details">
                <v-expansion-panel-title>{{ t('practiceReportsPage.questionDetails') }}</v-expansion-panel-title>
                <v-expansion-panel-text>
                  <v-list v-if="questionOptions(report).length" density="compact" class="mb-3">
                    <v-list-item v-for="(option, index) in questionOptions(report)" :key="option.id ?? index">
                      <v-list-item-title>{{ optionLabel(option) }}</v-list-item-title>
                      <template #append>
                        <v-icon v-if="option.id === report.correctOptionId" color="success" icon="mdi-check-circle-outline" />
                      </template>
                    </v-list-item>
                  </v-list>
                  <div v-if="report.explanation" class="text-body-2">
                    <strong>{{ t('practiceReportsPage.explanation') }}:</strong> {{ report.explanation }}
                  </div>
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>

            <div v-if="report.resolution" class="text-body-2 text-medium-emphasis mb-3">
              {{ t('practiceReportsPage.resolution') }}: {{ t(`practiceReportsPage.${report.resolution.toLowerCase()}`) }}
              <span v-if="report.resolvedBy"> · {{ report.resolvedBy.fullName }}</span>
              <span v-if="report.resolvedAt"> · {{ formatDate(report.resolvedAt) }}</span>
            </div>
            <div v-if="status === 'pending'" class="d-flex flex-wrap ga-2">
              <v-btn color="success" variant="tonal" :loading="resolvingId === report.id" :disabled="Boolean(resolvingId)" @click="resolve(report.id, 'CONFIRMED')">
                <v-icon start icon="mdi-check" />{{ t('practiceReportsPage.confirm') }}
              </v-btn>
              <v-btn color="error" variant="tonal" :loading="resolvingId === report.id" :disabled="Boolean(resolvingId)" @click="resolve(report.id, 'DISMISSED')">
                <v-icon start icon="mdi-close" />{{ t('practiceReportsPage.dismiss') }}
              </v-btn>
            </div>
          </v-card>
          <ListPagination v-model="page" :total="total" :page-size="pageSize" @update:model-value="loadReports" />
        </div>
      </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppHeader from '../../components/shared/AppHeader.vue';
import TeacherSidebar from '../../components/shared/TeacherSidebar.vue';
import EmptyState from '../../components/shared/EmptyState.vue';
import ListPagination from '../../components/shared/ListPagination.vue';
import { getPracticeReports, resolvePracticeReport } from '../../services/practice';

const { t, locale } = useI18n();
const status = ref('pending');
const page = ref(1);
const pageSize = 20;
const total = ref(0);
const reports = ref([]);
const loading = ref(false);
const error = ref('');
const resolvingId = ref(null);

async function loadReports() {
  loading.value = true;
  error.value = '';
  try {
    const result = await getPracticeReports({ status: status.value, page: page.value, limit: pageSize });
    if (!result.items?.length && page.value > 1 && Number(result.total || 0) > 0) {
      page.value -= 1;
      return await loadReports();
    }
    reports.value = result.items || [];
    total.value = Number(result.total || 0);
  } catch (err) {
    error.value = err?.message || t('practiceReportsPage.loadError');
  } finally {
    loading.value = false;
  }
}

async function resolve(questionId, resolution) {
  resolvingId.value = questionId;
  error.value = '';
  try {
    await resolvePracticeReport(questionId, resolution);
    await loadReports();
  } catch (err) {
    error.value = err?.message || t('practiceReportsPage.updateError');
  } finally {
    resolvingId.value = null;
  }
}

function questionOptions(report) {
  return Array.isArray(report.options) ? report.options : [];
}

function optionLabel(option) {
  if (typeof option === 'string') return option;
  return option?.content ?? option?.text ?? JSON.stringify(option);
}

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(locale.value === 'vi' ? 'vi-VN' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

watch(status, () => {
  page.value = 1;
  loadReports();
});

onMounted(loadReports);
</script>

<style scoped>
.reports-page { background: #f5f8fb; }
.reports-container { max-width: 1160px; }
.reports-heading { display: flex; align-items: center; gap: 16px; }
.reports-heading h1 { color: #0f293a; }
.reports-heading-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: rgba(20, 86, 111, 0.1);
  color: #14566f;
}
.reports-list { display: flex; flex-direction: column; gap: 14px; }
.report-card { border: 1px solid #dce8ee; box-shadow: 0 4px 14px rgba(20, 86, 111, 0.04); }
.report-details { border: 1px solid #e4ebf0; }
@media (max-width: 600px) {
  .reports-heading { align-items: flex-start; }
  .reports-heading-icon { width: 44px; height: 44px; flex: 0 0 auto; }
}
</style>
