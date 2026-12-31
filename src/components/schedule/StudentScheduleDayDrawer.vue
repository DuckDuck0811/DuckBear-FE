<template>
  <v-navigation-drawer
    :model-value="Boolean(day)"
    location="right"
    temporary
    :width="400"
    class="schedule-day-drawer"
    @update:model-value="!$event && emit('close')"
  >
    <div v-if="day" class="drawer-inner">
      <header class="drawer-header">
        <div>
          <p class="drawer-kicker mb-1">
            {{ day.isToday ? t("schedule.today") : formatWeekday(day.date) }}
          </p>
          <h2 class="drawer-title">{{ formatDate(day.date) }}</h2>
        </div>
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          :aria-label="t('common.close') || 'Close'"
          @click="emit('close')"
        />
      </header>

      <div
        v-if="day.activity && (day.activity.xp > 0 || day.activity.lessonsCompleted > 0)"
        class="drawer-activity"
      >
        <v-icon icon="mdi-fire" color="amber-darken-2" size="18" aria-hidden="true" />
        <span>{{
          t("schedule.activitySummary", {
            xp: day.activity.xp,
            lessons: day.activity.lessonsCompleted,
          })
        }}</span>
      </div>

      <div class="drawer-body">
        <p class="drawer-count">
          {{ t("schedule.dayEventCount", { count: day.events.length }) }}
        </p>

        <div v-if="day.events.length" class="drawer-events">
          <StudentScheduleEvent
            v-for="event in day.events"
            :key="event.id"
            :event="event"
            @open="emit('open-event', $event)"
          />
        </div>
        <div v-else class="drawer-empty">
          <v-icon icon="mdi-calendar-blank-outline" size="36" color="grey-lighten-1" />
          <p>{{ t("schedule.noDayEventsFree") }}</p>
        </div>
      </div>
    </div>
  </v-navigation-drawer>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import StudentScheduleEvent from "./StudentScheduleEvent.vue";

defineProps({
  day: { type: Object, default: null },
});

const emit = defineEmits(["close", "open-event"]);
const { t, locale } = useI18n();

function formatWeekday(date) {
  return new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-US", {
    weekday: "long",
  }).format(date);
}

function formatDate(date) {
  return new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
</script>

<style scoped>
.drawer-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
}

.drawer-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 20px 14px;
  border-bottom: 1px solid #eef2f6;
}

.drawer-kicker {
  color: #14566f;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.drawer-title {
  margin: 0;
  color: #0f172a;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.25;
}

.drawer-activity {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 14px 20px 0;
  padding: 10px 12px;
  border: 1px solid rgba(255, 181, 71, 0.4);
  border-radius: 12px;
  background: rgba(255, 181, 71, 0.12);
  color: #92400e;
  font-size: 13px;
  font-weight: 600;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px 24px;
}

.drawer-count {
  margin: 0 0 12px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.drawer-events {
  display: grid;
  gap: 10px;
}

.drawer-empty {
  display: grid;
  place-items: center;
  gap: 8px;
  padding: 40px 16px;
  color: #64748b;
  text-align: center;
  font-size: 14px;
}
</style>
