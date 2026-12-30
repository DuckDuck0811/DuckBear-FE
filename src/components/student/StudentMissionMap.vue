<template>
  <section class="mission-map" aria-labelledby="mission-map-title">
    <div class="mission-map__heading">
      <div class="mission-map__heading-icon" aria-hidden="true">
        <v-icon icon="mdi-map-marker-path" size="23" />
      </div>
      <div>
        <h2 id="mission-map-title" class="text-h6 font-weight-bold mb-1">
          {{ t('studentDashboard.missionMapTitle') }}
        </h2>
        <p class="text-body-2 text-medium-emphasis mb-0">
          {{ t('studentDashboard.missionMapHint') }}
        </p>
      </div>
      <v-chip v-if="totalMissions > 0" class="ml-auto" color="primary" variant="tonal" size="small">
        {{ t('studentDashboard.missionCount', { count: totalMissions }) }}
      </v-chip>
    </div>

    <v-skeleton-loader v-if="loading" type="list-item-three-line" class="mission-map__loading" />

    <div v-else-if="primaryMission" class="mission-route">
      <article class="mission-primary">
        <div class="mission-primary__art" aria-hidden="true">
          <v-icon icon="mdi-duck" size="46" />
          <span class="mission-primary__spark mission-primary__spark--one">✦</span>
          <span class="mission-primary__spark mission-primary__spark--two">✦</span>
        </div>
        <div class="mission-primary__content">
          <div class="d-flex flex-wrap align-center ga-2 mb-2">
            <span class="mission-node mission-node--active">1</span>
            <v-chip size="x-small" :color="primaryMission.overdue ? 'error' : primaryMission.kind === 'review' ? 'primary' : 'warning'" variant="tonal">
              {{ primaryMission.overdue
                ? t('studentDashboard.missionOverdue')
                : primaryMission.kind === 'review'
                  ? t('studentDashboard.missionDueToday')
                  : t('studentDashboard.missionDueSoon') }}
            </v-chip>
            <span v-if="primaryMission.deadline" class="text-caption text-medium-emphasis">
              {{ formatDeadline(primaryMission.deadline) }}
            </span>
          </div>
          <h3 class="text-h6 font-weight-bold mb-1">{{ primaryMission.title }}</h3>
          <p class="text-body-2 text-medium-emphasis mb-4">{{ primaryMission.description }}</p>
          <v-btn :to="primaryMission.to" color="primary" rounded="lg" append-icon="mdi-arrow-right">
            {{ t('studentDashboard.missionStartAction') }}
          </v-btn>
        </div>
      </article>

      <div v-if="secondaryMissions.length" class="mission-next-list">
        <article v-for="(mission, index) in secondaryMissions" :key="mission.key" class="mission-next">
          <span class="mission-node" :class="mission.kind === 'path' ? 'mission-node--path' : ''">{{ index + 2 }}</span>
          <div class="mission-next__content">
            <div class="text-caption text-medium-emphasis">{{ mission.label }}</div>
            <div class="text-body-2 font-weight-bold">{{ mission.title }}</div>
            <div v-if="mission.description" class="text-caption text-medium-emphasis mt-1">{{ mission.description }}</div>
          </div>
          <v-btn :to="mission.to" icon variant="text" color="primary" :aria-label="mission.label">
            <v-icon icon="mdi-arrow-right" />
          </v-btn>
        </article>
      </div>
    </div>

    <div v-else class="mission-clear">
      <div class="mission-clear__icon" aria-hidden="true">
        <v-icon icon="mdi-flag-checkered" size="30" />
      </div>
      <div class="flex-grow-1">
        <h3 class="text-subtitle-1 font-weight-bold mb-1">{{ t('studentDashboard.missionAllClearTitle') }}</h3>
        <p class="text-body-2 text-medium-emphasis mb-0">{{ t('studentDashboard.missionAllClearHint') }}</p>
      </div>
      <v-btn to="/student/path" color="primary" variant="tonal" rounded="lg" append-icon="mdi-arrow-right">
        {{ t('studentDashboard.missionPathAction') }}
      </v-btn>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  overview: { type: Object, default: null },
  notebookDue: { type: Number, default: 0 },
  loading: { type: Boolean, default: false },
});

const { t, locale } = useI18n();

const assignmentMissions = computed(() => {
  const tasks = props.overview?.todayTasks;
  const online = (tasks?.onlineAssignmentsDue || []).map((assignment) => ({
    key: `online-${assignment.id}`,
    kind: 'assignment',
    title: assignment.title,
    description: assignment.overdue
      ? t('studentDashboard.missionAssignmentOverdue')
      : t('studentDashboard.missionAssignmentSoon'),
    overdue: Boolean(assignment.overdue),
    deadline: assignment.deadline,
    to: `/assignments/${assignment.id}/do`,
  }));
  const manual = (tasks?.manualAssignmentsDue || []).map((assignment) => ({
    key: `manual-${assignment.id}`,
    kind: 'assignment',
    title: assignment.title,
    description: assignment.overdue
      ? t('studentDashboard.missionAssignmentOverdue')
      : t('studentDashboard.missionAssignmentSoon'),
    overdue: Boolean(assignment.overdue),
    deadline: assignment.deadline,
    to: '/manual-assignments',
  }));

  return [...online, ...manual].sort((a, b) => {
    if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
    const aTime = a.deadline ? new Date(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.deadline ? new Date(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });
});

const reviewMission = computed(() => props.notebookDue > 0 ? {
  key: 'notebook-review',
  kind: 'review',
  title: t('studentDashboard.missionReviewTitle', { count: props.notebookDue }),
  description: t('studentDashboard.missionReviewHint'),
  overdue: false,
  deadline: null,
  to: '/student/notebook/review?mode=due',
} : null);

const missions = computed(() => [
  ...assignmentMissions.value,
  ...(reviewMission.value ? [reviewMission.value] : []),
]);

const primaryMission = computed(() => missions.value[0] || null);
const totalMissions = computed(() => missions.value.length);
const secondaryMissions = computed(() => {
  const next = missions.value.slice(1, 3).map((mission) => ({
    ...mission,
    label: mission.kind === 'review'
      ? t('studentDashboard.missionReviewLabel')
      : t('studentDashboard.missionAssignmentLabel'),
  }));
  if (next.length < 2) {
    next.push({
      key: 'learning-path',
      kind: 'path',
      label: t('studentDashboard.missionPathLabel'),
      title: t('studentDashboard.missionPathTitle'),
      description: t('studentDashboard.missionPathHint'),
      to: '/student/path',
    });
  }
  return next.slice(0, 2);
});

function formatDeadline(value) {
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(new Date(value));
}
</script>

<style scoped>
.mission-map {
  overflow: hidden;
  border: 1px solid #dce8e8;
  border-radius: 24px;
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 10px 28px rgba(37, 69, 79, .055);
}
.mission-map__heading {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(42, 74, 84, .08);
}
.mission-map__heading-icon, .mission-clear__icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 15px;
  color: #257d77;
  background: #e7f4f0;
}
.mission-route { position: relative; padding: 22px 24px 24px; }
.mission-primary {
  position: relative;
  display: flex;
  gap: 20px;
  min-height: 188px;
  padding: 22px;
  overflow: hidden;
  border: 1px solid #e5e9d8;
  border-radius: 20px;
  background: linear-gradient(118deg, #f7f8e9 0%, #edf6f2 62%, #edf3f8 100%);
}
.mission-primary__content { position: relative; z-index: 1; max-width: 680px; }
.mission-primary__art {
  position: relative;
  display: grid;
  width: 92px;
  height: 92px;
  flex: 0 0 auto;
  place-items: center;
  align-self: center;
  border: 1px solid rgba(44, 110, 105, .13);
  border-radius: 28px;
  color: #337f72;
  background: rgba(255, 255, 255, .72);
}
.mission-primary__spark { position: absolute; color: #c49134; font-size: 17px; }
.mission-primary__spark--one { top: 10px; right: 12px; }
.mission-primary__spark--two { bottom: 11px; left: 12px; font-size: 12px; }
.mission-node {
  display: inline-grid;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid #d8e1e7;
  border-radius: 50%;
  color: #637486;
  background: #fff;
  font-size: .8rem;
  font-weight: 800;
}
.mission-node--active { border-color: #287d76; color: #fff; background: #287d76; }
.mission-node--path { border-color: #c6d5ed; color: #476a9a; }
.mission-next-list { position: relative; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin: 14px 0 0 16px; }
.mission-next {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px;
  border: 1px solid #e5ebef;
  border-radius: 16px;
  background: #fff;
}
.mission-next__content { min-width: 0; flex: 1; }
.mission-clear { display: flex; align-items: center; gap: 16px; padding: 24px; }
.mission-map__loading { margin: 20px 24px; }
@media (max-width: 680px) {
  .mission-map__heading { align-items: flex-start; padding: 16px; }
  .mission-map__heading-icon { width: 40px; height: 40px; }
  .mission-route { padding: 16px; }
  .mission-primary { flex-direction: column; gap: 12px; padding: 18px; }
  .mission-primary__art { width: 66px; height: 66px; align-self: flex-start; border-radius: 20px; }
  .mission-next-list { grid-template-columns: 1fr; margin-left: 0; }
  .mission-clear { align-items: flex-start; flex-wrap: wrap; padding: 18px; }
}
</style>
