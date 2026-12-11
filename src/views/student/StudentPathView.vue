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
            <v-icon icon="mdi-school" color="white" size="28" />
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
        <div class="path-canvas">
          <div
            v-for="(row, rowIdx) in stepRows"
            :key="`row-${rowIdx}`"
            class="path-row position-relative mb-4 mb-md-6"
          >
            <svg
              v-if="row.length > 1"
              class="path-svg-road d-none d-md-block"
              viewBox="0 0 1000 58"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                :d="roadPath(rowIdx, row.length)"
                fill="none"
                stroke="#D7E2FB"
                stroke-width="14"
                vector-effect="non-scaling-stroke"
                stroke-linecap="round"
              />
              <path
                :d="roadPath(rowIdx, row.length)"
                fill="none"
                stroke="#FFFFFF"
                stroke-width="2"
                stroke-dasharray="4 9"
                vector-effect="non-scaling-stroke"
                stroke-linecap="round"
              />
            </svg>

            <v-row :class="['position-relative path-step-row', rowIdx % 2 === 1 ? 'flex-md-row-reverse' : '']">
              <v-col
                v-for="(step, colIdx) in row"
                :key="step.kcId"
                cols="12"
                md="4"
                class="d-flex flex-column"
              >
                <v-card
                  variant="flat"
                  :class="[
                    'path-step-card flex-grow-1 pa-5 d-flex flex-column justify-space-between',
                    rowIdx === 0 && colIdx === 0 ? 'path-step-card--primary' : 'path-step-card--normal',
                  ]"
                >
                  <div>
                    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
                      <v-chip size="x-small" variant="tonal" color="#2F6BEB" class="font-weight-bold">
                        {{ step.subject }}{{ step.gradeLevel ? ` · ${t('studentPath.grade', { grade: step.gradeLevel })}` : '' }}
                      </v-chip>
                      <div class="d-flex flex-wrap ga-1">
                        <v-chip
                          v-if="rowIdx === 0 && colIdx === 0"
                          size="x-small"
                          color="#2F6BEB"
                          variant="flat"
                          class="text-white font-weight-bold"
                        >
                          {{ t('studentPath.priority') }}
                        </v-chip>
                        <v-chip
                          v-else
                          size="x-small"
                          color="#5B678C"
                          variant="tonal"
                          class="font-weight-bold"
                        >
                          {{ t('studentPath.next') }}
                        </v-chip>
                        <v-chip
                          v-if="step.wrongCount > 0"
                          size="x-small"
                          color="deep-orange"
                          variant="tonal"
                          class="font-weight-bold"
                        >
                          {{ t('studentPath.wrongCount', { count: step.wrongCount }) }}
                        </v-chip>
                        <v-chip
                          v-if="step.isTeacherPinned"
                          size="x-small"
                          color="error"
                          variant="flat"
                          prepend-icon="mdi-pin"
                        >
                          {{ t('studentPath.teacherAssigned') }}
                        </v-chip>
                      </div>
                    </div>

                    <div class="path-card-title mb-1">{{ step.name }}</div>
                    <div class="path-card-reason mb-3">{{ step.reason }}</div>

                    <v-alert
                      v-if="step.softNote"
                      type="info"
                      variant="tonal"
                      density="compact"
                      rounded="lg"
                      class="mb-3 text-caption"
                    >
                      {{ step.softNote }}
                    </v-alert>
                  </div>

                  <div class="d-flex align-center justify-space-between ga-2 pt-3 border-t">
                    <v-btn
                      v-if="!step.isTeacherPinned"
                      size="small"
                      variant="text"
                      color="#5B678C"
                      @click="dismissStep(step)"
                    >
                      {{ t('studentPath.dismiss') }}
                    </v-btn>
                    <v-spacer v-else />
                    <v-btn
                      color="#2F6BEB"
                      size="small"
                      variant="flat"
                      rounded="pill"
                      class="text-white px-4"
                      prepend-icon="mdi-play"
                      @click="startStep(step)"
                    >
                      {{ t('studentPath.startPractice') }}
                    </v-btn>
                  </div>
                </v-card>

                <div
                  :class="[
                    'path-milestone-node mt-3 d-none d-md-flex align-center justify-center',
                    rowIdx === 0 && colIdx === 0 ? 'path-milestone-node--active' : '',
                  ]"
                >
                  <v-icon
                    :icon="rowIdx === 0 && colIdx === 0 ? 'mdi-play' : 'mdi-flag-variant'"
                    size="15"
                    color="white"
                  />
                </div>
              </v-col>
            </v-row>

            <svg
              v-if="rowIdx < stepRows.length - 1"
              :class="['path-uturn d-none d-md-block', rowIdx % 2 === 0 ? 'path-uturn--right' : 'path-uturn--left']"
              viewBox="0 0 80 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                :d="rowIdx % 2 === 0 ? 'M40 0 C76 0 76 100 40 100' : 'M40 0 C4 0 4 100 40 100'"
                fill="none"
                stroke="#D7E2FB"
                stroke-width="12"
                vector-effect="non-scaling-stroke"
                stroke-linecap="round"
              />
              <path
                :d="rowIdx % 2 === 0 ? 'M40 0 C76 0 76 100 40 100' : 'M40 0 C4 0 4 100 40 100'"
                fill="none"
                stroke="#FFFFFF"
                stroke-width="2"
                stroke-dasharray="4 9"
                vector-effect="non-scaling-stroke"
                stroke-linecap="round"
              />
            </svg>
          </div>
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
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import AppHeader from '../../components/shared/AppHeader.vue';
import StudentSidebar from '../../components/shared/StudentSidebar.vue';
import { kcService } from '../../services/kc.service';

const router = useRouter();
const { t } = useI18n();
const loading = ref(false);
const error = ref('');
const enabled = ref(true);
const topSteps = ref([]);
const allSteps = ref([]);
const showAll = ref(false);

const displayedSteps = computed(() =>
  showAll.value ? allSteps.value : topSteps.value,
);

const stepRows = computed(() => {
  const rows = [];
  for (let i = 0; i < displayedSteps.value.length; i += 3) {
    rows.push(displayedSteps.value.slice(i, i + 3));
  }
  return rows;
});

function roadPath(rowIndex, stepCount) {
  const first = rowIndex % 2 === 0 ? 166 : 834;
  const direction = rowIndex % 2 === 0 ? 1 : -1;
  const last = first + direction * 334 * (stepCount - 1);

  if (stepCount === 2) {
    return `M ${first} 29 Q ${(first + last) / 2} 7 ${last} 29`;
  }

  return rowIndex % 2 === 0
    ? 'M 166 29 C 270 7 396 7 500 29 S 730 51 834 29'
    : 'M 834 29 C 730 7 604 7 500 29 S 270 51 166 29';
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

async function startStep(step) {
  kcService.recordPathEvent(step.kcId, 'CLICK').catch(() => {});
  router.push({
    name: 'student-practice',
    query: {
      kcId: String(step.kcId),
      kcName: step.name,
    },
  });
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
  background-color: #F0F3FD;
  color: #14245C;
}

.path-logo-box {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: linear-gradient(135deg, #2F6BEB, #4F86F7);
  box-shadow: 0 8px 20px rgba(47, 107, 235, 0.28);
  flex-shrink: 0;
}

.path-title {
  font-size: 1.65rem;
  font-weight: 800;
  color: #14245C;
}

.path-subtitle {
  color: #5B678C;
  font-size: 0.92rem;
}

.path-row {
  --path-row-gap: 24px;
}

.path-step-row {
  z-index: 2;
}

.path-svg-road {
  position: absolute;
  bottom: -12px;
  left: 0;
  width: 100%;
  height: 58px;
  z-index: 1;
  pointer-events: none;
}

.path-milestone-node {
  position: relative;
  z-index: 2;
  align-self: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background-color: #9AA8CD;
  border: 3px solid #FFFFFF;
  box-shadow: 0 3px 10px rgba(20, 36, 92, 0.12);
}

.path-milestone-node--active {
  background-color: #2F6BEB;
  box-shadow: 0 0 0 4px rgba(47, 107, 235, 0.14);
}

.path-uturn {
  position: absolute;
  top: calc(100% - 17px);
  width: 80px;
  height: calc(100% + var(--path-row-gap));
  z-index: 1;
  pointer-events: none;
}

.path-uturn--right {
  right: calc(16.6667% - 40px);
}

.path-uturn--left {
  left: calc(16.6667% - 40px);
}

.path-step-card {
  background-color: #FFFFFF !important;
  min-height: 224px;
  border-radius: 18px !important;
  box-shadow: 0 7px 20px rgba(20, 36, 92, 0.07) !important;
  transition: box-shadow 0.18s ease;
}

.path-step-card--primary {
  border: 1.5px solid #2F6BEB !important;
  box-shadow: 0 8px 22px rgba(47, 107, 235, 0.13) !important;
}

.path-step-card--normal {
  border: 1px solid #E3E8F2 !important;
}

.path-step-card:hover {
  box-shadow: 0 10px 24px rgba(20, 36, 92, 0.1) !important;
}

.path-card-title {
  font-weight: 800;
  font-size: 1.05rem;
  color: #14245C;
}

.path-card-reason {
  font-size: 0.875rem;
  color: #5B678C;
}

@media (max-width: 600px) {
  .path-title {
    font-size: 1.45rem;
  }

  .path-logo-box {
    width: 44px;
    height: 44px;
    border-radius: 14px;
  }

  .path-step-card {
    padding: 16px !important;
    min-height: 0;
  }
}
</style>
