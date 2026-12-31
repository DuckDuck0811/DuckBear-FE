<template>
  <header class="student-schedule-toolbar">
    <div class="toolbar-title-group">
      <span class="toolbar-icon" aria-hidden="true">
        <v-icon icon="mdi-calendar-month-outline" size="22" />
      </span>
      <h1>{{ t("schedule.title") }}</h1>
    </div>

    <div class="schedule-toolbar-controls">
      <div
        class="view-switcher"
        role="group"
        :aria-label="t('schedule.calendarView')"
      >
        <button
          type="button"
          class="view-switcher-btn"
          :class="{ 'view-switcher-btn--active': viewMode === 'week' }"
          :aria-pressed="viewMode === 'week'"
          @click="emit('update:view-mode', 'week')"
        >
          {{ t("schedule.weekView") }}
        </button>
        <button
          type="button"
          class="view-switcher-btn"
          :class="{ 'view-switcher-btn--active': viewMode === 'month' }"
          :aria-pressed="viewMode === 'month'"
          @click="emit('update:view-mode', 'month')"
        >
          {{ t("schedule.monthView") }}
        </button>
      </div>

      <div
        class="schedule-range-controls"
        :aria-label="t('schedule.dateNavigation')"
      >
        <v-btn
          icon="mdi-chevron-left"
          variant="text"
          color="primary"
          size="small"
          density="comfortable"
          :aria-label="
            t(
              viewMode === 'week'
                ? 'schedule.previousWeek'
                : 'schedule.previousMonth',
            )
          "
          @click="emit('previous')"
        />
        <strong class="schedule-range-label" aria-live="polite">{{
          rangeLabel
        }}</strong>
        <v-btn
          icon="mdi-chevron-right"
          variant="text"
          color="primary"
          size="small"
          density="comfortable"
          :aria-label="
            t(viewMode === 'week' ? 'schedule.nextWeek' : 'schedule.nextMonth')
          "
          @click="emit('next')"
        />
      </div>

      <v-btn
        variant="tonal"
        color="primary"
        size="small"
        rounded="pill"
        class="today-button"
        @click="emit('today')"
        >{{
          t(
            viewMode === "week"
              ? "schedule.todayButton"
              : "schedule.currentMonth",
          )
        }}</v-btn
      >
    </div>
  </header>
</template>

<script setup>
import { useI18n } from "vue-i18n";

defineProps({
  viewMode: { type: String, required: true },
  rangeLabel: { type: String, required: true },
});
const emit = defineEmits(["update:view-mode", "previous", "next", "today"]);
const { t } = useI18n();
</script>

<style scoped>
.student-schedule-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 18px;
}

.toolbar-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.toolbar-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: rgba(20, 86, 111, 0.1);
  color: #14566f;
}

.student-schedule-toolbar h1 {
  margin: 0;
  color: #0f172a;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.schedule-toolbar-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.view-switcher {
  display: inline-flex;
  padding: 3px;
  border: 1px solid #dce8ee;
  border-radius: 999px;
  background: #f1f5f9;
}

.view-switcher-btn {
  padding: 5px 14px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #475569;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.view-switcher-btn--active {
  background: #ffffff;
  color: #14566f;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

.view-switcher-btn:focus-visible,
.student-schedule-toolbar :deep(.v-btn:focus-visible) {
  outline: 3px solid #14566f;
  outline-offset: 2px;
}

.schedule-range-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #ffffff;
}

.schedule-range-label {
  min-width: 136px;
  color: #0f172a;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.today-button {
  min-width: 78px;
  font-weight: 700;
}

@media (max-width: 640px) {
  .student-schedule-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }
  .schedule-toolbar-controls {
    width: 100%;
    justify-content: space-between;
  }
  .schedule-range-label {
    min-width: 112px;
    font-size: 12.5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .view-switcher-btn {
    transition: none;
  }
}
</style>
