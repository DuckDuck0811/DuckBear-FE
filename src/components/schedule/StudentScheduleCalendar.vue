<template>
  <section
    class="student-calendar"
    :class="`student-calendar--${mode}`"
    :aria-label="
      t(mode === 'week' ? 'schedule.weekCalendar' : 'schedule.monthCalendar')
    "
  >
    <div class="calendar-weekdays" aria-hidden="true">
      <span v-for="weekday in weekdays" :key="weekday">{{ weekday }}</span>
    </div>
    <div class="calendar-days">
      <section
        v-for="day in days"
        :key="day.key"
        class="calendar-day"
        :class="{
          'calendar-day--week': mode === 'week',
          'calendar-day--outside': !day.isCurrentMonth && mode === 'month',
          'calendar-day--today': day.isToday,
        }"
        :aria-label="dayLabel(day)"
        @click="emit('select-day', day)"
      >
        <header class="calendar-day-header">
          <strong class="day-number" :class="{ 'day-number--today': day.isToday }">
            {{ day.date.getDate() }}
          </strong>
          <div class="d-flex align-center ga-1">
            <span
              v-if="day.activity && (day.activity.xp > 0 || day.activity.lessonsCompleted > 0)"
              class="activity-dot"
              :title="
                t('schedule.activityTooltip', {
                  xp: day.activity.xp,
                  lessons: day.activity.lessonsCompleted,
                })
              "
              :aria-label="
                t('schedule.activityTooltip', {
                  xp: day.activity.xp,
                  lessons: day.activity.lessonsCompleted,
                })
              "
            />
            <span v-if="day.isToday" class="today-mark">{{
              t("schedule.today")
            }}</span>
          </div>
        </header>

        <div class="calendar-day-events">
          <StudentScheduleEvent
            v-for="event in day.events.slice(0, maxVisible)"
            :key="event.id"
            :event="event"
            compact
            @open="emit('open-event', $event)"
          />
          <button
            v-if="day.events.length > maxVisible"
            type="button"
            class="calendar-day-more"
            @click.stop="emit('select-day', day)"
          >
            {{ t("schedule.moreEvents", { count: day.events.length - maxVisible }) }}
          </button>
          <span
            v-if="mode === 'week' && !day.events.length"
            class="calendar-day-empty"
            >{{ t("schedule.noDayEventsFree") }}</span
          >
        </div>
      </section>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import StudentScheduleEvent from "./StudentScheduleEvent.vue";

const props = defineProps({
  mode: { type: String, required: true },
  days: { type: Array, default: () => [] },
});
const emit = defineEmits(["open-event", "select-day"]);
const { t, locale } = useI18n();

const maxVisible = computed(() => (props.mode === "week" ? 6 : 3));

const weekdays = computed(() =>
  Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-US", {
      weekday: "short",
    }).format(new Date(2024, 0, index + 1)),
  ),
);

function dayLabel(day) {
  return new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(day.date);
}
</script>

<style scoped>
.student-calendar {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #dce8ee;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 6px 20px rgba(20, 86, 111, 0.06);
}

.calendar-weekdays,
.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.calendar-weekdays {
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.calendar-weekdays span {
  padding: 11px 6px;
  color: #475569;
  font-size: 11.5px;
  font-weight: 800;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.calendar-day {
  min-width: 0;
  min-height: 118px;
  padding: 8px;
  border-right: 1px solid #eef2f6;
  border-bottom: 1px solid #eef2f6;
  cursor: pointer;
  transition: background-color 0.14s ease;
}

.calendar-day:hover {
  background: #f8fbfd;
}

.calendar-day:nth-child(7n) {
  border-right: 0;
}

.calendar-day--week {
  min-height: 280px;
}

.calendar-day--outside {
  background: #f8fafc;
  color: #94a3b8;
}

.calendar-day--today {
  background: rgba(20, 86, 111, 0.04);
}

.calendar-day--today:hover {
  background: rgba(20, 86, 111, 0.075);
}

.calendar-day-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin-bottom: 8px;
}

.day-number {
  display: inline-grid;
  place-items: center;
  min-width: 26px;
  height: 26px;
  padding: 0 5px;
  border-radius: 999px;
  color: #0f172a;
  font-size: 12.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.calendar-day--outside .day-number {
  color: #94a3b8;
}

.day-number--today {
  background: #14566f;
  color: #ffffff;
}

.activity-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.22);
}

.today-mark {
  color: #14566f;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.calendar-day-events {
  display: grid;
  align-content: start;
  gap: 5px;
}

.calendar-day-more {
  width: 100%;
  padding: 3px 6px;
  border: 1px dashed #cbd5e1;
  border-radius: 6px;
  background: transparent;
  color: #14566f;
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.calendar-day-more:hover {
  background: rgba(20, 86, 111, 0.06);
  border-color: #14566f;
}

.calendar-day-more:focus-visible {
  outline: 2px solid #14566f;
  outline-offset: 2px;
}

.calendar-day-empty {
  padding: 6px 4px;
  color: #94a3b8;
  font-size: 11px;
}

@media (max-width: 1180px) {
  .calendar-day {
    padding: 5px;
  }
  .calendar-day--week {
    min-height: 220px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .calendar-day,
  .calendar-day-more {
    transition: none;
  }
}
</style>
