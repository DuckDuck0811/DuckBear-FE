<template>
  <StudentDashboardLayout>
    <v-container fluid class="student-schedule-page px-4 py-4 px-md-6">
      <div class="schedule-top-card mb-4 pa-4">
        <StudentScheduleToolbar
          :view-mode="viewMode"
          :range-label="rangeLabel"
          @update:view-mode="schedule.setViewMode"
          @previous="schedule.movePeriod(-1)"
          @next="schedule.movePeriod(1)"
          @today="schedule.goToToday"
        />

        <div class="schedule-filter-row mt-3 pt-3">
          <StudentScheduleClassFilter
            :classes="classOptions"
            :selected-class-id="selectedClassId"
            @update:selected-class-id="selectedClassId = $event"
          />
          <FilterChips
            :model-value="selectedType"
            :items="typeFilterOptions"
            :title="t('schedule.filterTypeLabel')"
            @change="selectedType = $event"
          />
        </div>

        <div class="mt-3">
          <StudentScheduleLegend />
        </div>
      </div>

      <StudentScheduleStats
        v-if="!loading && !errorMessage"
        :stats="summaryStats"
        class="mb-4"
        @focus-section="scrollToUpcoming"
      />

      <v-alert
        v-if="errorMessage"
        type="error"
        variant="tonal"
        rounded="xl"
        class="mb-4"
        role="alert"
      >
        <div class="d-flex align-center justify-space-between ga-3">
          <span>{{ errorMessage }}</span>
          <v-btn variant="text" @click="loadSchedule">{{
            t("schedule.retry")
          }}</v-btn>
        </div>
      </v-alert>

      <div v-if="loading" class="schedule-skeleton-grid" aria-busy="true">
        <v-skeleton-loader type="card, card" class="rounded-xl" />
        <v-skeleton-loader type="list-item-three-line@4" class="rounded-xl" />
      </div>

      <section
        v-if="!loading && !errorMessage"
        class="student-schedule-content"
      >
        <div class="student-calendar-desktop">
          <StudentScheduleCalendar
            :mode="viewMode"
            :days="calendarDays"
            @open-event="openEvent"
            @select-day="selectDay"
          />
        </div>

        <div class="student-calendar-mobile">
          <StudentScheduleDayList
            :mode="viewMode"
            :days="calendarDays"
            @open-event="openEvent"
          />
        </div>

        <aside ref="upcomingRef" class="student-upcoming-sidebar">
          <StudentUpcomingDue
            :items="upcoming"
            @open-event="openEvent"
          />
        </aside>
      </section>

      <StudentScheduleDayDrawer
        :day="selectedDay"
        @close="closeDayDrawer"
        @open-event="openEvent"
      />
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { api } from "../../services/api";
import {
  getLocalDateKey,
  useStudentSchedule,
} from "../../composables/useStudentSchedule";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import FilterChips from "../../components/shared/FilterChips.vue";
import StudentScheduleToolbar from "../../components/schedule/StudentScheduleToolbar.vue";
import StudentScheduleClassFilter from "../../components/schedule/StudentScheduleClassFilter.vue";
import StudentScheduleLegend from "../../components/schedule/StudentScheduleLegend.vue";
import StudentScheduleStats from "../../components/schedule/StudentScheduleStats.vue";
import StudentScheduleCalendar from "../../components/schedule/StudentScheduleCalendar.vue";
import StudentScheduleDayList from "../../components/schedule/StudentScheduleDayList.vue";
import StudentScheduleDayDrawer from "../../components/schedule/StudentScheduleDayDrawer.vue";
import StudentUpcomingDue from "../../components/schedule/StudentUpcomingDue.vue";

const { t, locale } = useI18n();
const router = useRouter();
const assignments = ref([]);
const manualAssignments = ref([]);
const calendarEvents = ref([]);
const activityDays = ref([]);
const classes = ref([]);
const loading = ref(true);
const errorMessage = ref("");
const upcomingRef = ref(null);

const schedule = useStudentSchedule({
  assignments,
  manualAssignments,
  classes,
  calendarEvents,
  activityDays,
});
const {
  viewMode,
  classOptions,
  selectedClassId,
  selectedType,
  summaryStats,
  calendarDays,
  upcoming,
  selectedDay,
  selectedDayKey,
} = schedule;

const typeFilterOptions = computed(() => [
  { label: t("schedule.filterAll"), value: "ALL" },
  { label: t("schedule.filterAssignments"), value: "ASSIGNMENT" },
  { label: t("schedule.filterNotebook"), value: "NOTEBOOK_REVIEW" },
  { label: t("schedule.filterLessons"), value: "LESSON_SCHEDULE" },
]);

const rangeLabel = computed(() => {
  if (viewMode.value === "month") {
    return new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-US", {
      month: "long",
      year: "numeric",
    }).format(schedule.anchorDate.value);
  }
  const first = calendarDays.value[0]?.date;
  const last = calendarDays.value.at(-1)?.date;
  if (!first || !last) return "";
  const shortDate = (date) =>
    new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-US", {
      day: "numeric",
      month: "numeric",
    }).format(date);
  return t("schedule.weekOf", {
    start: shortDate(first),
    end: shortDate(last),
  });
});

function getMonthBounds(anchor) {
  const y = anchor.getFullYear();
  const m = anchor.getMonth();
  const from = getLocalDateKey(new Date(y, m, 1));
  const to = getLocalDateKey(new Date(y, m + 1, 0));
  return { from, to };
}

async function loadSchedule() {
  loading.value = true;
  errorMessage.value = "";
  try {
    const { from, to } = getMonthBounds(schedule.anchorDate.value);
    const [calResult, classResult] = await Promise.all([
      api(`/schedule/student-calendar?from=${from}&to=${to}`),
      api("/classes/mine"),
    ]);
    calendarEvents.value = Array.isArray(calResult?.events)
      ? calResult.events
      : [];
    activityDays.value = Array.isArray(calResult?.activityDays)
      ? calResult.activityDays
      : [];
    classes.value = classResult?.classes || [];
  } catch (error) {
    errorMessage.value = error?.message || t("schedule.loadError");
  } finally {
    loading.value = false;
  }
}

watch(
  () =>
    `${schedule.anchorDate.value.getFullYear()}-${schedule.anchorDate.value.getMonth()}`,
  () => {
    loadSchedule();
  },
);

function selectDay(day) {
  selectedDayKey.value = day?.key || null;
}

function closeDayDrawer() {
  selectedDayKey.value = null;
}

function scrollToUpcoming() {
  upcomingRef.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openEvent(event) {
  if (event?.route) {
    return router.push(event.route);
  }
  if (event.type === "manual") {
    const classId = event.classId || event.class?.id;
    if (classId) {
      return router.push(
        `/classes/${classId}/manual-assignments?assignment=${event.manualAssignmentId}`,
      );
    }
    return router.push("/manual-assignments");
  }
  return router.push(`/assignments/${event.id}/do`);
}

onMounted(loadSchedule);
</script>

<style scoped>
.student-schedule-page {
  width: 100%;
  max-width: 1440px;
  min-height: calc(100vh - 64px);
  margin-inline: auto;
  background-color: #eef5f9;
  background-image:
    radial-gradient(
      circle at 12% 10%,
      rgba(20, 86, 111, 0.08),
      transparent 36%
    ),
    radial-gradient(
      circle at 88% 85%,
      rgba(255, 181, 71, 0.1),
      transparent 34%
    ),
    radial-gradient(#cbd5e1 1.1px, transparent 1.1px);
  background-size: auto, auto, 22px 22px;
}

.schedule-top-card {
  background: #ffffff;
  border: 1px solid #dce8ee;
  border-left: 5px solid #14566f;
  border-radius: 20px;
  box-shadow: 0 6px 20px rgba(20, 86, 111, 0.06);
}

.schedule-filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-top: 1px solid #eef2f6;
}

.student-schedule-content,
.schedule-skeleton-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(280px, 0.85fr);
  align-items: start;
  gap: 16px;
}

.student-upcoming-sidebar {
  position: sticky;
  top: 76px;
}

.student-calendar-mobile {
  display: none;
}

@media (max-width: 1023.98px) {
  .student-schedule-content,
  .schedule-skeleton-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .student-upcoming-sidebar {
    position: static;
  }
  .student-calendar-desktop {
    display: none;
  }
  .student-calendar-mobile {
    display: block;
  }
}
</style>
