<template>
  <StudentDashboardLayout :grade-style="gradeStyle">
    <v-container class="student-home py-6 px-4 px-md-8" fluid>
      <v-row class="mb-5" align="stretch">
        <v-col cols="12" md="7">
          <StudentWelcomeCard
            :name="firstName"
            :grade-style="gradeStyle"
            :grade-style-label="gradeStyleLabel"
          />
        </v-col>
        <v-col cols="12" md="5">
          <v-card v-if="gamificationStore.me" class="progress-pack pa-4 h-100" rounded="xl" border elevation="0">
            <div class="d-flex align-center justify-space-between ga-3">
              <div class="d-flex align-center ga-3">
                <v-avatar class="progress-pack__duck" size="48">
                  <v-icon icon="mdi-duck" size="26" />
                </v-avatar>
                <div>
                  <div class="text-caption text-medium-emphasis">{{ t('studentDashboard.progressPackTitle') }}</div>
                  <div class="text-subtitle-1 font-weight-bold">
                    {{ t('gamification.level', { level: gamificationStore.me.level }) }}
                    · {{ isEn ? gamificationStore.me.nameEn : gamificationStore.me.name }}
                  </div>
                </div>
              </div>
              <v-chip color="deep-orange" variant="tonal" size="small" prepend-icon="mdi-fire">
                {{ t('gamification.streak', { days: gamificationStore.me.streak }) }}
              </v-chip>
            </div>

            <div class="d-flex align-center justify-space-between mt-4 mb-1 text-caption">
              <span class="text-medium-emphasis">{{ t('studentDashboard.levelProgress') }}</span>
              <span class="font-weight-bold">{{ gamificationStore.me.xpInLevel }} / {{ gamificationStore.me.xpToNext }} XP</span>
            </div>
            <v-progress-linear :model-value="xpPercent" color="amber-darken-1" bg-color="amber-lighten-4" height="9" rounded />
            <div class="d-flex align-center justify-space-between flex-wrap ga-2 mt-3">
              <div class="d-flex flex-wrap ga-1">
                <v-chip
                  v-for="badge in gamificationStore.me.recentBadges?.slice(0, 2) || []"
                  :key="badge.code"
                  color="amber-darken-2"
                  variant="tonal"
                  size="x-small"
                  :prepend-icon="badge.icon || 'mdi-medal-outline'"
                >
                  {{ isEn ? badge.nameEn : badge.nameVi }}
                </v-chip>
                <span v-if="!gamificationStore.me.recentBadges?.length" class="text-caption text-medium-emphasis">
                  {{ t('studentDashboard.xpEarnedToday', { count: gamificationStore.me.xpToday }) }}
                </span>
              </div>
              <v-btn size="small" variant="text" color="primary" @click="badgesOpen = true">
                {{ t('gamification.viewAllBadges') }}
              </v-btn>
            </div>
          </v-card>
          <v-skeleton-loader v-else-if="gamificationStore.loading" type="card" rounded="xl" />
        </v-col>
      </v-row>

      <StudentMissionMap
        class="mb-5"
        :overview="assistantStore.overview"
        :notebook-due="notebookStore.summary.dueToday"
        :loading="assistantStore.overviewLoading || notebookStore.summaryLoading"
      />

      <NextStepsWidget class="mb-6" />

      <StudentDashboardPanels
        :classes="dashboard.classes"
        :pending-requests="dashboard.pendingRequests"
        :is-loading="dashboard.isLoading"
        :error-message="displayError"
        @retry="dashboard.load"
      />
      <BadgesDialog
        v-model="badgesOpen"
        :all-badges="gamificationStore.me?.allBadges || []"
        :earned-badges="gamificationStore.me?.badges || []"
      />
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '../../stores/auth';
import { useStudentDashboardStore } from '../../stores/studentDashboard';
import { useNotebookStore } from '../../stores/notebook';
import { useGamificationStore } from '../../stores/gamification';
import { useAssistantStore } from '../../stores/assistant';
import StudentDashboardLayout from '../../layouts/StudentDashboardLayout.vue';
import StudentWelcomeCard from '../../components/student/StudentWelcomeCard.vue';
import StudentDashboardPanels from '../../components/student/StudentDashboardPanels.vue';
import StudentMissionMap from '../../components/student/StudentMissionMap.vue';
import NextStepsWidget from '../../components/student/NextStepsWidget.vue';
import BadgesDialog from '../../components/gamification/BadgesDialog.vue';

const { t, locale } = useI18n();
const authStore = useAuthStore();
const dashboard = useStudentDashboardStore();
const notebookStore = useNotebookStore();
const gamificationStore = useGamificationStore();
const assistantStore = useAssistantStore();
const badgesOpen = ref(false);
const isEn = computed(() => String(locale.value).startsWith('en'));

const xpPercent = computed(() => {
  const me = gamificationStore.me;
  if (!me || !me.xpToNext) return 0;
  return Math.min(100, Math.round((me.xpInLevel / me.xpToNext) * 100));
});

const firstName = computed(() => {
  const name = authStore.user?.fullName?.trim();
  return name?.split(/\s+/).at(-1) || t('studentDashboard.studentFallback');
});

const gradeStyle = computed(() => {
  const bands = new Set(
    dashboard.classes.map(({ gradeLevel }) => {
      if (gradeLevel >= 1 && gradeLevel <= 5) return 'primary';
      if (gradeLevel >= 6 && gradeLevel <= 9) return 'middle';
      if (gradeLevel >= 10 && gradeLevel <= 12) return 'high';
      return 'neutral';
    }),
  );
  return bands.size === 1 ? [...bands][0] : 'neutral';
});

const gradeStyleLabel = computed(() => t(`studentDashboard.gradeStyles.${gradeStyle.value}`));
const displayError = computed(() => dashboard.hasError
  ? dashboard.errorMessage || t('studentDashboard.loadError')
  : '');

onMounted(() => {
  dashboard.load();
  notebookStore.loadSummary();
  gamificationStore.loadMe();
  assistantStore.loadOverview();
});
</script>

<style scoped>
.student-home { max-width: 1240px; }
.progress-pack {
  border-color: #e7e4d8;
  background: linear-gradient(140deg, #fffdf4 0%, #f6fbf8 100%);
  box-shadow: 0 8px 24px rgba(47, 93, 80, .045);
}
.progress-pack__duck {
  color: #8a6923;
  background: #f8edc9;
}
</style>
