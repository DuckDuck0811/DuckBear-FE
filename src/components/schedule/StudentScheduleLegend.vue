<template>
  <div
    class="student-schedule-legend"
    role="group"
    :aria-label="t('schedule.statusLegend')"
  >
    <span class="legend-chip legend-chip--online">
      <v-icon icon="mdi-file-document-edit-outline" size="14" aria-hidden="true" />
      {{ t("schedule.typeOnline") }}
    </span>
    <span class="legend-chip legend-chip--manual">
      <v-icon icon="mdi-clipboard-text-outline" size="14" aria-hidden="true" />
      {{ t("schedule.typeManual") }}
    </span>
    <span class="legend-chip legend-chip--notebook">
      <v-icon icon="mdi-notebook-check-outline" size="14" aria-hidden="true" />
      {{ t("schedule.typeNotebook") }}
    </span>
    <span class="legend-chip legend-chip--lesson">
      <v-icon icon="mdi-book-open-page-variant-outline" size="14" aria-hidden="true" />
      {{ t("schedule.typeLesson") }}
    </span>
    <span class="legend-chip legend-chip--overdue">
      <v-icon icon="mdi-alert-circle" size="14" aria-hidden="true" />
      {{ t("schedule.overdue") }}
    </span>
    <span class="legend-chip legend-chip--done">
      <v-icon icon="mdi-check-circle" size="14" aria-hidden="true" />
      {{ t("schedule.submitted") }}
    </span>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
const { t } = useI18n();
</script>

<style scoped>
.student-schedule-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
}

.legend-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.3;
}

.legend-chip--online {
  background: rgba(20, 86, 111, 0.08);
  color: #14566f;
}
.legend-chip--manual {
  background: rgba(109, 40, 217, 0.08);
  color: #6d28d9;
}
.legend-chip--notebook {
  background: rgba(21, 128, 61, 0.08);
  color: #15803d;
}
.legend-chip--lesson {
  background: rgba(15, 118, 110, 0.08);
  color: #0f766e;
}
.legend-chip--overdue {
  background: rgba(220, 38, 38, 0.09);
  color: #b91c1c;
}
.legend-chip--done {
  background: rgba(22, 163, 74, 0.09);
  color: #15803d;
}
</style>
