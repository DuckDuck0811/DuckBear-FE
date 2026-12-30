<template>
  <v-layout class="min-vh-100">
    <AppHeader />
    <StudentSidebar />

    <v-main class="path-page">
    <v-container class="py-6 py-md-8 px-4 px-md-8" style="max-width: 1160px">
      <!-- Top Header -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
        <div class="d-flex align-center ga-3">
          <div class="path-logo-box d-flex align-center justify-center">
          <v-icon icon="mdi-school" color="primary" size="24" />
          </div>
          <div>
            <div class="d-flex flex-wrap align-center ga-2 mb-1">
              <h1 class="path-title mb-0">{{ t('studentPath.title') }}</h1>
            </div>
            <p class="path-subtitle mb-0">
              {{ t('studentPath.subtitle') }}
            </p>
          </div>
        </div>

        <v-btn
          color="#2F6BEB"
          variant="tonal"
          rounded="pill"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="loadPath"
        >
          {{ t('studentPath.refresh') }}
        </v-btn>
      </div>

      <v-alert v-if="error" type="error" variant="tonal" rounded="xl" class="mb-4" closable>
        {{ error }}
      </v-alert>

      <v-row v-if="loading">
        <v-col v-for="n in 3" :key="n" cols="12" md="4">
          <v-skeleton-loader type="card" rounded="xl" />
        </v-col>
      </v-row>

      <v-card v-else-if="!enabled" variant="flat" rounded="xl" class="pa-8 text-center bg-white">
        <div class="text-subtitle-1 font-weight-bold" style="color: #14245C">
          {{ t('studentPath.disabled') }}
        </div>
      </v-card>

      <v-card v-else-if="displayedSteps.length === 0" variant="flat" rounded="xl" class="pa-10 text-center bg-white">
        <v-icon icon="mdi-map-marker-path" size="48" color="#9AA0BC" class="mb-2" />
        <div class="text-subtitle-1 font-weight-bold" style="color: #14245C">
          {{ t('studentPath.emptyTitle') }}
        </div>
        <div class="text-body-2 mt-1" style="color: #5B678C">
          {{ t('studentPath.emptyHint') }}
        </div>
      </v-card>

      <template v-else>
        <section class="path-guide mb-4">
          <v-icon icon="mdi-format-list-numbered" color="primary" size="24" />
          <div class="flex-grow-1">
            <div class="font-weight-bold">{{ t('studentPath.pathGuideTitle') }}</div>
            <div class="text-body-2 text-medium-emphasis">{{ t('studentPath.pathGuide') }}</div>
          </div>
          <v-chip size="small" variant="tonal" color="primary">
            {{ t('studentPath.stepCount', { count: allSteps.length }) }}
          </v-chip>
        </section>

        <div v-if="availableSubjects.length > 1" class="d-flex flex-wrap align-center ga-2 mb-4">
          <v-chip
            size="small"
            :color="selectedSubject === 'ALL' ? '#14566f' : 'grey'"
            :variant="selectedSubject === 'ALL' ? 'flat' : 'tonal'"
            class="cursor-pointer font-weight-bold"
            @click="selectedSubject = 'ALL'"
          >
            Tất cả ({{ allSteps.length }})
          </v-chip>
          <v-chip
            v-for="subj in availableSubjects"
            :key="subj"
            size="small"
            :color="selectedSubject === subj ? '#14566f' : 'grey'"
            :variant="selectedSubject === subj ? 'flat' : 'tonal'"
            class="cursor-pointer font-weight-bold"
            @click="selectedSubject = subj"
          >
            {{ subj }}
          </v-chip>
        </div>

        <div class="path-list">
          <v-card
            v-for="(step, index) in displayedSteps"
            :key="step.kcId"
            variant="flat"
            :class="['path-step-card pa-4 pa-md-5', index === 0 ? 'path-step-card--priority' : '']"
          >
            <div class="path-step-layout">
              <div class="path-step-index">{{ index + 1 }}</div>

              <div class="path-step-content">
                <div class="d-flex flex-wrap align-center ga-2 mb-2">
                  <v-chip size="x-small" variant="tonal" color="primary">
                    {{ step.subject }}{{ step.gradeLevel ? ` / ${t('studentPath.grade', { grade: step.gradeLevel })}` : '' }}
                  </v-chip>
                  <v-chip size="x-small" variant="tonal" :color="step.isTeacherPinned ? 'error' : 'secondary'">
                    {{ stepStatusLabel(step) }}
                  </v-chip>
                  <v-chip v-if="index === 0" size="x-small" color="primary" variant="flat">
                    {{ t('studentPath.topPriority') }}
                  </v-chip>
                </div>

                <h2 class="path-card-title">{{ step.name }}</h2>
                <p class="path-card-reason mb-0">{{ step.reason }}</p>

                <v-alert
                  v-if="step.softNote"
                  type="info"
                  variant="tonal"
                  density="compact"
                  rounded="lg"
                  class="mt-3 mb-0 text-body-2"
                >
                  {{ step.softNote }}
                </v-alert>

                <div v-if="step.masteryScore !== null && step.masteryScore !== undefined" class="path-mastery mt-3">
                  <div class="d-flex align-center justify-space-between text-caption mb-1">
                    <span>{{ t('studentPath.mastery', { score: step.masteryScore }) }}</span>
                  </div>
                  <v-progress-linear :model-value="step.masteryScore" color="primary" height="6" rounded />
                </div>
              </div>

              <div class="path-step-actions">
                <v-btn
                  v-if="!step.isTeacherPinned"
                  variant="text"
                  color="medium-emphasis"
                  @click="dismissStep(step)"
                >
                  {{ t('studentPath.dismiss') }}
                </v-btn>
                <v-btn
                  color="primary"
                  variant="flat"
                  prepend-icon="mdi-book-open-page-variant"
                  :to="`/student/learn/${step.kcId}`"
                >
                  {{ t('studentPath.startLearning') }}
                </v-btn>
              </div>
            </div>
          </v-card>
        </div>

        <div v-if="allSteps.length > 3" class="text-center mt-8">
          <v-btn
            variant="outlined"
            color="#2F6BEB"
            rounded="pill"
            class="bg-white px-6"
            :append-icon="showAll ? 'mdi-chevron-up' : 'mdi-chevron-down'"
            @click="showAll = !showAll"
          >
            {{ showAll ? t('studentPath.collapse') : t('studentPath.showMore', { count: allSteps.length - 3 }) }}
          </v-btn>
        </div>
      </template>
    </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import AppHeader from '../../components/shared/AppHeader.vue';
import StudentSidebar from '../../components/shared/StudentSidebar.vue';
import { kcService } from '../../services/kc.service';

const { t } = useI18n();
const loading = ref(false);
const error = ref('');
const enabled = ref(true);
const topSteps = ref([]);
const allSteps = ref([]);
const showAll = ref(false);
const selectedSubject = ref('ALL');

const availableSubjects = computed(() => {
  const set = new Set(allSteps.value.map((s) => s.subject).filter(Boolean));
  return Array.from(set);
});

const filteredSteps = computed(() =>
  selectedSubject.value === 'ALL'
    ? allSteps.value
    : allSteps.value.filter((s) => s.subject === selectedSubject.value),
);

const displayedSteps = computed(() => {
  if (selectedSubject.value !== 'ALL') return filteredSteps.value;
  return showAll.value ? allSteps.value : topSteps.value;
});

function stepStatusLabel(step) {
  if (step.isTeacherPinned) return t('studentPath.teacherAssigned');
  const labels = {
    WEAK_KC: 'studentPath.needsReview',
    STALE_REVIEW: 'studentPath.reviewDue',
    NEW_KC: 'studentPath.newTopic',
    SOFT_PREREQ: 'studentPath.foundationFirst',
  };
  return t(labels[step.source] || 'studentPath.next');
}

async function loadPath() {
  loading.value = true;
  error.value = '';
  try {
    const data = await kcService.getStudentPath();
    enabled.value = data.enabled !== false;
    topSteps.value = data.topSteps || [];
    allSteps.value = data.allSteps || [];
  } catch (err) {
    error.value = err?.response?.data?.message || t('studentPath.loadError');
  } finally {
    loading.value = false;
  }
}

async function dismissStep(step) {
  await kcService.recordPathEvent(step.kcId, 'DISMISS').catch(() => {});
  topSteps.value = topSteps.value.filter((s) => s.kcId !== step.kcId);
  allSteps.value = allSteps.value.filter((s) => s.kcId !== step.kcId);
}

onMounted(loadPath);
</script>

<style scoped>
.path-page {
  min-height: 100%;
  background: #f4f6fa;
  color: #202124;
}

.path-logo-box {
  display: flex;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: #e8f0fe;
}

.path-title {
  color: #202124;
  font-size: 1.55rem;
  font-weight: 700;
}

.path-subtitle {
  color: #667085;
  font-size: 0.92rem;
}

.path-guide {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border: 1px solid #dce3ec;
  border-radius: 14px;
  background: #fff;
}

.path-guide > .flex-grow-1 {
  min-width: 0;
}

.path-guide > .v-chip {
  flex: 0 0 auto;
  white-space: nowrap;
}

.path-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.path-step-card {
  border: 1px solid #dce3ec !important;
  border-radius: 16px !important;
  background: #fff !important;
  box-shadow: 0 2px 5px rgba(25, 40, 60, 0.08) !important;
}

.path-step-card--priority {
  border-color: #2f6beb !important;
  box-shadow: 0 2px 8px rgba(47, 107, 235, 0.12) !important;
}

.path-step-layout {
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) auto;
  align-items: start;
  gap: 16px;
}

.path-step-index {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border: 1px solid #d0d5dd;
  border-radius: 50%;
  background: #f8fafc;
  color: #475467;
  font-size: 0.95rem;
  font-weight: 700;
}

.path-step-card--priority .path-step-index {
  border-color: #2f6beb;
  background: #2f6beb;
  color: #fff;
}

.path-step-content {
  min-width: 0;
}

.path-card-title {
  margin: 0 0 4px;
  color: #202124;
  font-size: 1.05rem;
  font-weight: 650;
  line-height: 1.4;
}

.path-card-reason {
  color: #667085;
  font-size: 0.9rem;
  line-height: 1.5;
}

.path-mastery {
  max-width: 420px;
  color: #667085;
}

.path-step-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  align-self: center;
  white-space: nowrap;
}

@media (max-width: 700px) {
  .path-title {
    font-size: 1.3rem;
  }

  .path-guide {
    align-items: flex-start;
  }

  .path-guide > .v-chip {
    display: none;
  }

  .path-step-layout {
    grid-template-columns: 32px minmax(0, 1fr);
    gap: 12px;
  }

  .path-step-index {
    width: 32px;
    height: 32px;
  }

  .path-step-actions {
    grid-column: 2;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
}
</style>
