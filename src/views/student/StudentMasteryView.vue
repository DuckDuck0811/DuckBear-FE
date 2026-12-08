<template>
  <v-container class="py-4 py-md-6" fluid>
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Năng lực kiến thức</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Theo dõi điểm mạnh, lỗ hổng kiến thức và gợi ý ôn tập
        </p>
      </div>
      <v-btn
        color="primary"
        variant="tonal"
        prepend-icon="mdi-refresh"
        :loading="loading"
        @click="loadDashboard"
      >
        Làm mới
      </v-btn>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable>
      {{ error }}
    </v-alert>

    <v-row v-if="loading">
      <v-col v-for="n in 3" :key="n" cols="12" md="4">
        <v-skeleton-loader type="card" />
      </v-col>
    </v-row>

    <template v-else-if="items.length === 0">
      <v-card variant="outlined" class="pa-8 text-center">
        <v-icon icon="mdi-school-outline" size="48" color="medium-emphasis" class="mb-2" />
        <div class="text-subtitle-1 font-weight-medium">Chưa có dữ liệu kiến thức</div>
        <div class="text-body-2 text-medium-emphasis mt-1">
          Hãy làm bài tập, luyện tập hoặc thi thử để hệ thống đánh giá năng lực của bạn.
        </div>
      </v-card>
    </template>

    <template v-else>
      <!-- Top KC cần ôn -->
      <v-card v-if="weakestKcs.length > 0" variant="outlined" class="mb-6">
        <v-card-title class="text-subtitle-1 font-weight-bold d-flex align-center ga-2">
          <v-icon icon="mdi-alert-circle-outline" color="warning" />
          Kiến thức cần ưu tiên ôn tập
        </v-card-title>
        <v-divider />
        <v-list lines="two">
          <v-list-item v-for="kc in weakestKcs" :key="kc.kcId">
            <template #title>
              <span class="font-weight-medium">{{ kc.name }}</span>
              <v-chip size="x-small" class="ml-2" variant="tonal">{{ kc.subject }}</v-chip>
            </template>
            <template #subtitle>
              Mức đạt: {{ kc.masteryScore ?? 0 }}% · {{ kc.attemptCount }} lượt làm
            </template>
            <template #append>
              <v-btn
                color="primary"
                size="small"
                variant="flat"
                to="/student/notebook"
              >
                Luyện tập
              </v-btn>
            </template>
          </v-list-item>
        </v-list>
      </v-card>

      <!-- Danh sách theo môn -->
      <v-row>
        <v-col v-for="kc in items" :key="kc.kcId" cols="12" sm="6" lg="4">
          <v-card variant="outlined" class="h-100 d-flex flex-column justify-space-between">
            <v-card-text>
              <div class="d-flex align-center justify-space-between ga-2 mb-2">
                <v-chip size="x-small" variant="tonal" color="primary">
                  {{ kc.subject }}{{ kc.gradeLevel ? ` · Lớp ${kc.gradeLevel}` : '' }}
                </v-chip>
                <v-chip size="x-small" :color="statusColor(kc)" variant="tonal">
                  {{ statusLabel(kc) }}
                </v-chip>
              </div>
              <div class="text-subtitle-2 font-weight-bold mb-1">{{ kc.name }}</div>
              <div class="text-caption text-medium-emphasis mb-3">
                {{ kc.code }} · {{ kc.attemptCount }} lượt làm
              </div>
              <v-progress-linear
                v-if="kc.confidenceLevel !== 'INSUFFICIENT_DATA'"
                :model-value="kc.masteryScore ?? 0"
                :color="statusColor(kc)"
                height="8"
                rounded
              />
              <div v-else class="text-caption text-medium-emphasis font-italic">
                Cần tối thiểu 3 lượt làm để đánh giá sơ bộ
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { kcService } from '../../services/kc.service';

const loading = ref(false);
const error = ref('');
const items = ref([]);
const weakestKcs = ref([]);

function statusColor(kc) {
  if (kc.confidenceLevel === 'INSUFFICIENT_DATA') return 'grey';
  if (kc.confidenceLevel === 'LOW_CONFIDENCE') return 'info';
  if (kc.classification === 'MASTERED') return 'success';
  if (kc.classification === 'PASSING') return 'primary';
  return 'warning';
}

function statusLabel(kc) {
  if (kc.confidenceLevel === 'INSUFFICIENT_DATA') return 'Chưa đủ dữ liệu';
  if (kc.confidenceLevel === 'LOW_CONFIDENCE') return 'Đánh giá sơ bộ';
  if (kc.classification === 'MASTERED') return 'Vững';
  if (kc.classification === 'PASSING') return 'Đạt';
  return 'Cần ôn';
}

async function loadDashboard() {
  loading.value = true;
  error.value = '';
  try {
    const data = await kcService.getStudentDashboard();
    items.value = data.items || [];
    weakestKcs.value = data.weakestKcs || [];
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể tải dữ liệu năng lực.';
  } finally {
    loading.value = false;
  }
}

onMounted(loadDashboard);
</script>
