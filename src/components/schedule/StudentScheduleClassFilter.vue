<template>
  <div
    v-if="classes.length"
    class="student-class-filter"
    role="group"
    :aria-label="t('schedule.filterByClass')"
  >
    <span class="class-filter-label">{{ t("schedule.filterByClass") }}</span>
    <div class="class-filter-track">
      <button
        type="button"
        class="class-pill"
        :class="{ 'class-pill--active': selectedClassId === null }"
        :aria-pressed="selectedClassId === null"
        @click="emit('update:selected-class-id', null)"
      >
        {{ t("schedule.allClasses") }}
      </button>
      <button
        v-for="schoolClass in classes"
        :key="schoolClass.id"
        type="button"
        class="class-pill"
        :class="{ 'class-pill--active': isSelected(schoolClass) }"
        :aria-pressed="isSelected(schoolClass)"
        @click="
          emit(
            'update:selected-class-id',
            isSelected(schoolClass) ? null : schoolClass.id,
          )
        "
      >
        {{ schoolClass.name }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

const props = defineProps({
  classes: { type: Array, default: () => [] },
  selectedClassId: { type: [Number, String], default: null },
});
const emit = defineEmits(["update:selected-class-id"]);
const { t } = useI18n();

function isSelected(schoolClass) {
  return (
    props.selectedClassId !== null &&
    Number(props.selectedClassId) === Number(schoolClass.id)
  );
}
</script>

<style scoped>
.student-class-filter {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.class-filter-label {
  flex: 0 0 auto;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.class-filter-track {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 2px;
}

.class-filter-track::-webkit-scrollbar {
  display: none;
}

.class-pill {
  flex: 0 0 auto;
  padding: 5px 12px;
  border: 1px solid #d5e2ea;
  border-radius: 999px;
  background: #ffffff;
  color: #334155;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.class-pill:hover {
  border-color: #14566f;
  color: #14566f;
}

.class-pill--active {
  border-color: #14566f;
  background: #14566f;
  color: #ffffff;
}

.class-pill--active:hover {
  color: #ffffff;
}

.class-pill:focus-visible {
  outline: 3px solid #14566f;
  outline-offset: 2px;
}
</style>
