<template>
  <StudentDashboardLayout>
    <v-container class="py-4 py-md-6" fluid>
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">{{ t("studentMastery.title") }}</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          {{ t("studentMastery.subtitle") }}
        </p>
      </div>
      <v-btn
        color="primary"
        variant="tonal"
        prepend-icon="mdi-refresh"
        :loading="loading"
        @click="loadDashboard"
      >
        {{ t("studentMastery.refresh") }}
      </v-btn>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable>
      {{ error }}
    </v-alert>

    <v-row v-if="loading">
      <v-col v-for="n in 3" :key="n" cols="12" md="4">
        <v-skeleton-loader type="card" />
      </v-col>
    </v-row>

    <template v-else-if="items.length === 0">
      <v-card variant="outlined" class="pa-8 text-center">
        <v-icon icon="mdi-school-outline" size="48" color="medium-emphasis" class="mb-2" />
        <div class="text-subtitle-1 font-weight-medium">{{ t("studentMastery.emptyTitle") }}</div>
        <div class="text-body-2 text-medium-emphasis mt-1">
          {{ t("studentMastery.emptyHint") }}
        </div>
      </v-card>
    </template>

    <template v-else>
      <!-- Topics to review -->
      <v-card v-if="weakestKcs.length > 0" variant="outlined" class="mb-6">
        <v-card-title class="text-subtitle-1 font-weight-bold d-flex align-center ga-2">
          <v-icon icon="mdi-alert-circle-outline" color="warning" />
          {{ t("studentMastery.weakestTitle") }}
        </v-card-title>
        <v-divider />
        <v-list lines="two">
          <v-list-item v-for="kc in weakestKcs" :key="kc.kcId">
            <template #title>
              <span class="font-weight-medium">{{ kc.name }}</span>
              <v-chip size="x-small" class="ml-2" variant="tonal">{{ kc.subject }}</v-chip>
            </template>
            <template #subtitle>
              {{ t("studentMastery.masteryScore", { score: kc.masteryScore ?? 0, count: kc.attemptCount }) }}
            </template>
            <template #append>
              <v-btn
                color="primary"
                size="small"
                variant="flat"
                :to="{
                  path: '/student/practice',
                  query: {
                    kcId: String(kc.kcId),
                    kcName: kc.name,
                  },
                }"
              >
                {{ t("studentMastery.practice") }}
              </v-btn>
            </template>
          </v-list-item>
        </v-list>
      </v-card>

      <!-- Danh sách theo môn -->
      <v-row>
        <v-col v-for="kc in items" :key="kc.kcId" cols="12" sm="6" lg="4">
          <v-card variant="outlined" class="h-100 d-flex flex-column justify-space-between">
            <v-card-text>
              <div class="d-flex align-center justify-space-between ga-2 mb-2">
                <v-chip size="x-small" variant="tonal" color="primary">
                  {{ kc.subject }}{{ kc.gradeLevel ? ` · ${t('studentMastery.grade', { grade: kc.gradeLevel })}` : '' }}
                </v-chip>
                <v-chip size="x-small" :color="statusColor(kc)" variant="tonal">
                  {{ statusLabel(kc) }}
                </v-chip>
              </div>
              <div class="text-subtitle-2 font-weight-bold mb-1">{{ kc.name }}</div>
              <div class="text-caption text-medium-emphasis mb-3">
                {{ kc.code }} · {{ t("studentMastery.attempts", { count: kc.attemptCount }) }}
              </div>
              <v-progress-linear
                v-if="kc.confidenceLevel !== 'INSUFFICIENT_DATA'"
                :model-value="kc.masteryScore ?? 0"
                :color="statusColor(kc)"
                height="8"
                rounded
              />
              <div v-else class="text-caption text-medium-emphasis font-italic">
                {{ t("studentMastery.minimumAttempts") }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import StudentDashboardLayout from '../../layouts/StudentDashboardLayout.vue';
import { kcService } from '../../services/kc.service';

const { t } = useI18n();
const loading = ref(false);
const error = ref('');
const items = ref([]);
const weakestKcs = ref([]);

function statusColor(kc) {
  if (kc.confidenceLevel === 'INSUFFICIENT_DATA') return 'grey';
  if (kc.confidenceLevel === 'LOW_CONFIDENCE') return 'info';
  if (kc.classification === 'MASTERED') return 'success';
  if (kc.classification === 'PASSING') return 'primary';
  return 'warning';
}

function statusLabel(kc) {
  if (kc.confidenceLevel === 'INSUFFICIENT_DATA') return t('studentMastery.insufficient');
  if (kc.confidenceLevel === 'LOW_CONFIDENCE') return t('studentMastery.preliminary');
  if (kc.classification === 'MASTERED') return t('studentMastery.mastered');
  if (kc.classification === 'PASSING') return t('studentMastery.passing');
  return t('studentMastery.needsReview');
}

async function loadDashboard() {
  loading.value = true;
  error.value = '';
  try {
    const data = await kcService.getStudentDashboard();
    items.value = data.items || [];
    weakestKcs.value = data.weakestKcs || [];
  } catch (err) {
    error.value = err?.message || t('studentMastery.loadError');
  } finally {
    loading.value = false;
  }
}

onMounted(loadDashboard);
</script>
