<template>
  <v-card v-if="enabled && (loading || steps.length > 0)" variant="outlined" rounded="xl" class="pa-4 bg-surface">
    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-map-marker-path" color="primary" />
        <span class="text-subtitle-1 font-weight-bold">Bước tiếp theo</span>
      </div>
      <v-btn variant="text" color="primary" size="small" to="/student/path">
        Xem thêm
      </v-btn>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="rounded" />

    <v-row v-else dense>
      <v-col v-for="step in steps" :key="step.kcId" cols="12" md="4">
        <v-card variant="tonal" rounded="lg" class="pa-3 h-100 d-flex flex-column justify-space-between">
          <div>
            <div class="d-flex align-center justify-space-between ga-1 mb-1">
              <v-chip size="x-small" color="primary" variant="flat">{{ step.subject }}</v-chip>
              <v-chip v-if="step.isTeacherPinned" size="x-small" color="error" variant="flat">
                Giáo viên giao
              </v-chip>
            </div>
            <div class="text-subtitle-2 font-weight-bold mb-1">{{ step.name }}</div>
            <div class="text-caption text-medium-emphasis">{{ step.reason }}</div>
          </div>
          <div class="d-flex justify-end mt-2">
            <v-btn size="x-small" color="primary" variant="flat" rounded="lg" @click="start(step)">
              Bắt đầu luyện
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-card>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { kcService } from '../../services/kc.service';

const router = useRouter();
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

function start(step) {
  kcService.recordPathEvent(step.kcId, 'CLICK').catch(() => {});
  router.push('/student/practice');
}
</script>
