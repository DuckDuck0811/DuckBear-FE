<template>
  <button
    type="button"
    class="student-schedule-event"
    :class="[
      `student-schedule-event--${event.status || 'pending'}`,
      `student-schedule-event--type-${event.type || 'ONLINE_ASSIGNMENT'}`,
      { 'student-schedule-event--compact': compact },
    ]"
    :title="event.title"
    :aria-label="eventAriaLabel"
    @click.stop="emit('open', event)"
  >
    <span class="event-status-icon" aria-hidden="true">
      <v-icon :icon="statusIcon" :size="compact ? 14 : 16" />
    </span>
    <span class="event-copy">
      <strong class="event-title">{{ event.title }}</strong>
      <span v-if="!compact" class="event-meta">
        <span v-if="className">{{ className }}</span>
        <span v-if="event.meta?.subject">{{ event.meta.subject }}</span>
        <span v-if="timeLabel" class="event-time">{{ timeLabel }}</span>
      </span>
      <span v-else-if="timeLabel" class="event-meta event-time">{{ timeLabel }}</span>
    </span>
    <v-icon
      v-if="!compact"
      icon="mdi-chevron-right"
      size="18"
      class="event-open-icon"
      aria-hidden="true"
    />
  </button>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  event: { type: Object, required: true },
  compact: Boolean,
});
const emit = defineEmits(["open"]);
const { t, locale } = useI18n();

const className = computed(
  () => props.event.meta?.className || props.event.class?.name || props.event.className || "",
);

const statusIcon = computed(() => {
  if (props.event.status === "overdue") return "mdi-alert-circle";
  if (props.event.status === "submitted" || props.event.status === "done") {
    return "mdi-check-circle";
  }
  return (
    {
      ONLINE_ASSIGNMENT: "mdi-file-document-edit-outline",
      MANUAL_ASSIGNMENT: "mdi-clipboard-text-outline",
      NOTEBOOK_REVIEW: "mdi-notebook-check-outline",
      LESSON_SCHEDULE: "mdi-book-open-page-variant-outline",
    }[props.event.type] || "mdi-clock-outline"
  );
});

const timeLabel = computed(() => {
  if (props.event.time) return props.event.time;
  if (
    props.event.deadlineDate instanceof Date &&
    !Number.isNaN(props.event.deadlineDate.getTime())
  ) {
    if (
      props.event.type === "NOTEBOOK_REVIEW" ||
      props.event.type === "LESSON_SCHEDULE"
    ) {
      return "";
    }
    return new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(props.event.deadlineDate);
  }
  return "";
});

const eventAriaLabel = computed(() =>
  t("schedule.studentEventLabel", {
    title: props.event.title,
    status: t(`schedule.${props.event.status || "pending"}`),
    time: timeLabel.value || props.event.date || "",
  }),
);
</script>

<style scoped>
.student-schedule-event {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 11px;
  border: 1px solid rgba(20, 86, 111, 0.16);
  border-left: 3px solid #14566f;
  border-radius: 10px;
  background: rgba(20, 86, 111, 0.055);
  color: #0f172a;
  text-align: left;
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;
}

.student-schedule-event:hover {
  transform: translateY(-1px);
  border-color: rgba(20, 86, 111, 0.42);
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.08);
}

.student-schedule-event:focus-visible {
  outline: 3px solid #14566f;
  outline-offset: 2px;
}

.student-schedule-event--type-MANUAL_ASSIGNMENT {
  border-color: rgba(109, 40, 217, 0.18);
  border-left-color: #6d28d9;
  background: rgba(109, 40, 217, 0.06);
}
.student-schedule-event--type-MANUAL_ASSIGNMENT .event-status-icon {
  color: #6d28d9;
}

.student-schedule-event--type-NOTEBOOK_REVIEW {
  border-color: rgba(21, 128, 61, 0.18);
  border-left-color: #15803d;
  background: rgba(21, 128, 61, 0.06);
}
.student-schedule-event--type-NOTEBOOK_REVIEW .event-status-icon {
  color: #15803d;
}

.student-schedule-event--type-LESSON_SCHEDULE {
  border-color: rgba(15, 118, 110, 0.18);
  border-left-color: #0f766e;
  background: rgba(15, 118, 110, 0.06);
}
.student-schedule-event--type-LESSON_SCHEDULE .event-status-icon {
  color: #0f766e;
}

.student-schedule-event--submitted,
.student-schedule-event--done {
  border-color: rgba(22, 163, 74, 0.22);
  border-left-color: #16a34a;
  background: rgba(22, 163, 74, 0.06);
  opacity: 0.86;
}
.student-schedule-event--submitted .event-status-icon,
.student-schedule-event--done .event-status-icon {
  color: #16a34a;
}

.student-schedule-event--overdue {
  border-color: rgba(220, 38, 38, 0.28) !important;
  border-left-color: #dc2626 !important;
  background: rgba(220, 38, 38, 0.07) !important;
}
.student-schedule-event--overdue .event-status-icon {
  color: #dc2626 !important;
}

.student-schedule-event--inProgress {
  border-left-color: #d97706;
  background: rgba(217, 119, 6, 0.07);
}
.student-schedule-event--inProgress .event-status-icon {
  color: #d97706;
}

.event-status-icon {
  flex: 0 0 auto;
  color: #14566f;
  margin-top: 1px;
}

.event-copy {
  display: grid;
  min-width: 0;
  flex: 1;
  gap: 2px;
}

.event-title {
  overflow: hidden;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  text-overflow: ellipsis;
}

.event-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
  color: #475569;
  font-size: 11.5px;
  line-height: 1.2;
}

.event-time {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.event-open-icon {
  align-self: center;
  flex: 0 0 auto;
  color: #64748b;
}

.student-schedule-event--compact {
  align-items: center;
  gap: 5px;
  padding: 5px 6px;
  border-left-width: 2.5px;
  border-radius: 7px;
}
.student-schedule-event--compact .event-title {
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}
.student-schedule-event--compact .event-meta {
  font-size: 10px;
}

@media (prefers-reduced-motion: reduce) {
  .student-schedule-event {
    transition: none;
  }
}
</style>
