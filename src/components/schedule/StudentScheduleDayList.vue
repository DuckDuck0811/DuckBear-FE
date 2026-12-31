<template>
  <section
    class="student-day-list"
    :aria-label="
      t(mode === 'week' ? 'schedule.weekCalendar' : 'schedule.monthCalendar')
    "
  >
    <template v-for="day in displayDays" :key="day.key">
      <section
        class="student-day-group"
        :class="{ 'student-day-group--today': day.isToday }"
      >
        <header class="student-day-heading">
          <div class="d-flex align-center ga-2">
            <h2>{{ formatDay(day.date) }}</h2>
            <v-chip
              v-if="day.isToday"
              size="x-small"
              color="primary"
              variant="flat"
              class="font-weight-bold"
              >{{ t("schedule.today") }}</v-chip
            >
          </div>
          <span class="day-event-count">{{
            t("schedule.dayEventCount", { count: day.events.length })
          }}</span>
        </header>

        <div v-if="day.events.length" class="student-day-events">
          <StudentScheduleEvent
            v-for="event in day.events"
            :key="event.id"
            :event="event"
            @open="emit('open-event', $event)"
          />
        </div>
        <p v-else class="day-no-events">{{ t("schedule.noDayEventsFree") }}</p>

        <div
          v-if="day.activity && (day.activity.xp > 0 || day.activity.lessonsCompleted > 0)"
          class="day-activity-pill"
        >
          <v-icon icon="mdi-fire" size="14" color="amber-darken-2" aria-hidden="true" />
          <span>{{
            t("schedule.activitySummary", {
              xp: day.activity.xp,
              lessons: day.activity.lessonsCompleted,
            })
          }}</span>
        </div>
      </section>
    </template>

    <v-card
      v-if="!displayDays.length"
      class="pa-6 text-center text-medium-emphasis rounded-xl"
      variant="tonal"
      >{{ t("schedule.noEventsInRange") }}</v-card
    >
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
const emit = defineEmits(["open-event"]);
const { t, locale } = useI18n();

const displayDays = computed(() =>
  props.days.filter((day) => day.events.length || day.isToday),
);

function formatDay(date) {
  return new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
</script>

<style scoped>
.student-day-list {
  display: grid;
  gap: 12px;
}

.student-day-group {
  min-width: 0;
  padding: 14px;
  border: 1px solid #dce8ee;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.student-day-group--today {
  border-color: rgba(20, 86, 111, 0.45);
  box-shadow: 0 6px 16px rgba(20, 86, 111, 0.08);
}

.student-day-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.student-day-heading h2 {
  margin: 0;
  color: #0f172a;
  font-size: 14.5px;
  font-weight: 800;
}

.day-event-count {
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
}

.day-no-events {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.student-day-events {
  display: grid;
  gap: 8px;
}

.day-activity-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 181, 71, 0.14);
  color: #92400e;
  font-size: 12px;
  font-weight: 600;
}
</style>
