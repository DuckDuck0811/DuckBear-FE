<template>
  <section class="schedule-stats" :aria-label="t('schedule.title')">
    <button
      type="button"
      class="stat-card stat-card--overdue"
      :class="{ 'stat-card--active': stats.overdueCount > 0 }"
      @click="emit('focus-section', 'overdue')"
    >
      <span class="stat-icon-wrap" aria-hidden="true">
        <v-icon icon="mdi-alert-circle-outline" size="20" />
      </span>
      <span class="stat-copy">
        <strong class="stat-value">{{ stats.overdueCount }}</strong>
        <span class="stat-label">{{ t("schedule.overdue") }}</span>
      </span>
    </button>

    <button
      type="button"
      class="stat-card stat-card--today"
      @click="emit('focus-section', 'today')"
    >
      <span class="stat-icon-wrap" aria-hidden="true">
        <v-icon icon="mdi-calendar-today" size="20" />
      </span>
      <span class="stat-copy">
        <strong class="stat-value">{{ stats.todayCount }}</strong>
        <span class="stat-label">{{ t("schedule.today") }}</span>
      </span>
    </button>

    <button
      type="button"
      class="stat-card stat-card--upcoming"
      @click="emit('focus-section', 'nextThreeDays')"
    >
      <span class="stat-icon-wrap" aria-hidden="true">
        <v-icon icon="mdi-clock-outline" size="20" />
      </span>
      <span class="stat-copy">
        <strong class="stat-value">{{ stats.nextThreeDaysCount }}</strong>
        <span class="stat-label">{{ t("schedule.nextThreeDays") }}</span>
      </span>
    </button>

    <div class="stat-card stat-card--xp">
      <span class="stat-icon-wrap" aria-hidden="true">
        <v-icon icon="mdi-lightning-bolt-outline" size="20" />
      </span>
      <span class="stat-copy">
        <strong class="stat-value">{{ stats.totalXp }}</strong>
        <span class="stat-label">XP</span>
      </span>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from "vue-i18n";

defineProps({
  stats: {
    type: Object,
    default: () => ({
      overdueCount: 0,
      todayCount: 0,
      nextThreeDaysCount: 0,
      completedCount: 0,
      totalXp: 0,
    }),
  },
});

const emit = defineEmits(["focus-section"]);
const { t } = useI18n();
</script>

<style scoped>
.schedule-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid #dce8ee;
  border-radius: 16px;
  background: #ffffff;
  color: #0f172a;
  text-align: left;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}

button.stat-card {
  cursor: pointer;
}

button.stat-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(20, 86, 111, 0.09);
  border-color: rgba(20, 86, 111, 0.28);
}

button.stat-card:focus-visible {
  outline: 3px solid #14566f;
  outline-offset: 2px;
}

.stat-icon-wrap {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
  border-radius: 12px;
}

.stat-card--overdue .stat-icon-wrap {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
}
.stat-card--overdue.stat-card--active {
  border-color: rgba(220, 38, 38, 0.35);
}

.stat-card--today .stat-icon-wrap {
  background: rgba(20, 86, 111, 0.1);
  color: #14566f;
}

.stat-card--upcoming .stat-icon-wrap {
  background: rgba(217, 119, 6, 0.12);
  color: #d97706;
}

.stat-card--xp .stat-icon-wrap {
  background: rgba(22, 163, 74, 0.1);
  color: #15803d;
}

.stat-copy {
  display: grid;
  min-width: 0;
  gap: 1px;
}

.stat-value {
  font-size: 20px;
  font-weight: 800;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.stat-label {
  overflow: hidden;
  color: #475569;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 900px) {
  .schedule-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stat-card {
    transition: none;
  }
}
</style>
