<template>
  <v-card v-if="enabled && (loading || steps.length > 0)" variant="flat" rounded="xl" class="next-path-card pa-4 pa-md-5">
    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-4">
      <div class="d-flex align-center ga-2">
        <div class="widget-icon"><v-icon icon="mdi-compass-outline" color="primary" /></div>
        <div>
          <div class="text-subtitle-1 font-weight-bold">{{ t('studentPath.nextStepsTitle') }}</div>
          <div class="text-caption text-medium-emphasis">{{ t('studentPath.nextStepsHint') }}</div>
        </div>
      </div>
      <v-btn variant="text" color="primary" size="small" append-icon="mdi-arrow-right" to="/student/path">
        {{ t('studentPath.viewPath') }}
      </v-btn>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="rounded" />

    <div v-else class="next-path-list">
      <div v-for="(step, index) in steps" :key="step.kcId" class="next-path-item">
        <div class="next-path-copy">
          <div class="d-flex flex-wrap align-center ga-2 mb-1">
            <span class="next-path-label">{{ index === 0 ? t('studentPath.startHere') : t('studentPath.priorityNumber', { number: index + 1 }) }}</span>
            <v-chip size="x-small" variant="tonal" color="primary">{{ step.subject }}</v-chip>
            <v-chip v-if="step.isTeacherPinned" size="x-small" variant="tonal" color="error">{{ t('studentPath.teacherAssigned') }}</v-chip>
          </div>
          <div class="next-path-name">{{ step.name }}</div>
          <div v-if="index === 0" class="next-path-reason mt-1">{{ step.reason }}</div>
        </div>
        <v-btn class="next-path-action" icon variant="tonal" color="primary" :aria-label="t('studentPath.startLearning')" :to="`/student/learn/${step.kcId}`">
          <v-icon icon="mdi-arrow-right" />
        </v-btn>
      </div>
    </div>
  </v-card>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { kcService } from '../../services/kc.service';

const { t } = useI18n();
const loading = ref(false);
const enabled = ref(true);
const steps = ref([]);

onMounted(async () => {
  loading.value = true;
  try {
    const data = await kcService.getStudentPath();
    enabled.value = data.enabled !== false;
    steps.value = (data.topSteps || []).slice(0, 3);
  } catch {
    enabled.value = false;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.next-path-card { border: 1px solid #e2e8f1; background: #fff; box-shadow: 0 4px 16px rgba(30, 49, 79, .045); }
.widget-icon { display: grid; width: 38px; height: 38px; place-items: center; border-radius: 12px; background: #edf3ff; }
.next-path-list { display: flex; flex-direction: column; }
.next-path-item { display: grid; grid-template-columns: minmax(0, 1fr) 44px; align-items: center; gap: 12px; padding: 12px 0; }
.next-path-item + .next-path-item { border-top: 1px solid #edf0f5; }
.next-path-copy { min-width: 0; padding-top: 1px; }
.next-path-label { color: #60718b; font-size: .875rem; font-weight: 750; }
.next-path-name { color: #22324a; font-size: 1rem; font-weight: 700; line-height: 1.4; }
.next-path-reason { color: #596981; font-size: 1rem; line-height: 1.5; }
.next-path-action { width: 44px !important; height: 44px !important; }
@media (max-width: 600px) {
  .next-path-item { gap: 8px; }
}
</style>
