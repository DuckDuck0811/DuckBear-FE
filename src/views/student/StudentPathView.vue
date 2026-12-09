<template>
  <StudentDashboardLayout>
    <v-container class="py-4 py-md-6" fluid style="max-width: 1120px">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Lộ trình học tập (Bước tiếp theo)</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Gợi ý kiến thức nên học hoặc ôn tập tiếp theo dựa trên năng lực hiện tại của bạn
        </p>
      </div>
      <v-btn
        color="primary"
        variant="tonal"
        rounded="lg"
        prepend-icon="mdi-refresh"
        :loading="loading"
        @click="loadPath"
      >
        Làm mới
      </v-btn>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" rounded="lg" class="mb-4" closable>
      {{ error }}
    </v-alert>

    <v-row v-if="loading">
      <v-col v-for="n in 3" :key="n" cols="12" md="4">
        <v-skeleton-loader type="card" />
      </v-col>
    </v-row>

    <v-card v-else-if="!enabled" variant="outlined" rounded="xl" class="pa-8 text-center">
      <div class="text-subtitle-1 font-weight-medium">Tính năng Lộ trình học tập đang tạm tắt</div>
    </v-card>

    <v-card v-else-if="displayedSteps.length === 0" variant="outlined" rounded="xl" class="pa-8 text-center">
      <v-icon icon="mdi-map-marker-path" size="48" color="medium-emphasis" class="mb-2" />
      <div class="text-subtitle-1 font-weight-medium">Chưa có đề xuất lộ trình</div>
      <div class="text-body-2 text-medium-emphasis mt-1">
        Hãy làm bài tập hoặc luyện tập để hệ thống xây dựng lộ trình phù hợp cho bạn.
      </div>
    </v-card>

    <template v-else>
      <v-row>
        <v-col v-for="step in displayedSteps" :key="step.kcId" cols="12" md="4">
          <v-card variant="outlined" rounded="xl" class="h-100 d-flex flex-column justify-space-between pa-4">
            <div>
              <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-2">
                <v-chip size="x-small" variant="tonal" color="primary">
                  {{ step.subject }}{{ step.gradeLevel ? ` · Lớp ${step.gradeLevel}` : '' }}
                </v-chip>
                <v-chip
                  v-if="step.isTeacherPinned"
                  size="x-small"
                  color="error"
                  variant="flat"
                  prepend-icon="mdi-pin"
                >
                  Giáo viên giao
                </v-chip>
              </div>

              <div class="text-subtitle-1 font-weight-bold mb-1">{{ step.name }}</div>
              <div class="text-body-2 text-medium-emphasis mb-2">{{ step.reason }}</div>

              <v-alert
                v-if="step.softNote"
                type="info"
                variant="tonal"
                density="compact"
                rounded="lg"
                class="mb-2 text-caption"
              >
                {{ step.softNote }}
              </v-alert>
            </div>

            <div class="d-flex align-center justify-space-between ga-2 mt-3 pt-2 border-t">
              <v-btn
                v-if="!step.isTeacherPinned"
                size="small"
                variant="text"
                color="medium-emphasis"
                @click="dismissStep(step)"
              >
                Bỏ qua
              </v-btn>
              <v-spacer v-else />
              <v-btn
                color="primary"
                size="small"
                variant="flat"
                rounded="lg"
                prepend-icon="mdi-play"
                @click="startStep(step)"
              >
                Bắt đầu luyện
              </v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <div v-if="allSteps.length > 3" class="text-center mt-5">
        <v-btn variant="tonal" rounded="lg" @click="showAll = !showAll">
          {{ showAll ? 'Thu gọn' : `Xem thêm (${allSteps.length - 3} bước khác)` }}
        </v-btn>
      </div>
    </template>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import StudentDashboardLayout from '../../layouts/StudentDashboardLayout.vue';
import { kcService } from '../../services/kc.service';

const router = useRouter();
const loading = ref(false);
const error = ref('');
const enabled = ref(true);
const topSteps = ref([]);
const allSteps = ref([]);
const showAll = ref(false);

const displayedSteps = computed(() =>
  showAll.value ? allSteps.value : topSteps.value,
);

async function loadPath() {
  loading.value = true;
  error.value = '';
  try {
    const data = await kcService.getStudentPath();
    enabled.value = data.enabled !== false;
    topSteps.value = data.topSteps || [];
    allSteps.value = data.allSteps || [];
  } catch (err) {
    error.value = err?.message || 'Không thể tải lộ trình học tập.';
  } finally {
    loading.value = false;
  }
}

async function startStep(step) {
  kcService.recordPathEvent(step.kcId, 'CLICK').catch(() => {});
  router.push({ path: '/student/practice', query: { kcId: String(step.kcId) } });
}

async function dismissStep(step) {
  await kcService.recordPathEvent(step.kcId, 'DISMISS').catch(() => {});
  topSteps.value = topSteps.value.filter((s) => s.kcId !== step.kcId);
  allSteps.value = allSteps.value.filter((s) => s.kcId !== step.kcId);
}

onMounted(loadPath);
</script>
