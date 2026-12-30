<template>
  <StudentDashboardLayout>
  <v-container class="py-6 px-4 px-md-8" fluid style="max-width: 1200px">
    <!-- Header -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-5">
      <div>
        <h1 class="text-h5 font-weight-bold mb-1">Năng lực kiến thức</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Theo dõi kết quả làm bài theo từng kiến thức, kèm số câu đúng và nguồn ghi nhận.
        </p>
      </div>
      <v-btn
        color="primary"
        variant="tonal"
        rounded="pill"
        prepend-icon="mdi-refresh"
        :loading="loading"
        @click="loadDashboard"
      >
        Làm mới
      </v-btn>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" rounded="xl" class="mb-4" closable>
      {{ error }}
    </v-alert>

    <v-row v-if="loading">
      <v-col v-for="n in 3" :key="n" cols="12" md="4">
        <v-skeleton-loader type="card" rounded="xl" />
      </v-col>
    </v-row>

    <v-card v-else-if="summary.totalItems === 0" variant="flat" rounded="xl" class="pa-10 text-center bg-surface border">
      <v-icon icon="mdi-school-outline" size="48" color="medium-emphasis" class="mb-2" />
      <div class="text-subtitle-1 font-weight-medium">Chưa có dữ liệu kiến thức</div>
      <div class="text-body-2 text-medium-emphasis mt-1">
        Hãy làm bài tập, luyện tập hoặc thi thử để hệ thống đánh giá năng lực của bạn.
      </div>
    </v-card>

    <template v-else>
      <!-- KPI Summary Strip -->
      <v-row dense class="mb-5">
        <v-col cols="12" sm="4">
          <v-card variant="flat" rounded="xl" class="bg-surface border pa-4 d-flex align-center ga-3">
            <v-avatar color="primary" variant="tonal" rounded="lg" size="44">
              <v-icon icon="mdi-chart-arc" />
            </v-avatar>
            <div>
              <div class="text-caption text-medium-emphasis">Đã có đánh giá sơ bộ</div>
              <div class="text-h6 font-weight-bold">{{ evaluatedCount }} / {{ summary.totalItems }}</div>
            </div>
          </v-card>
        </v-col>
        <v-col cols="6" sm="4">
          <v-card variant="flat" rounded="xl" class="bg-surface border pa-4 d-flex align-center ga-3">
            <v-avatar color="success" variant="tonal" rounded="lg" size="44">
              <v-icon icon="mdi-check-decagram-outline" />
            </v-avatar>
            <div>
              <div class="text-caption text-medium-emphasis">Vững</div>
              <div class="text-h6 font-weight-bold text-success">{{ masteredCount }}</div>
            </div>
          </v-card>
        </v-col>
        <v-col cols="6" sm="4">
          <v-card variant="flat" rounded="xl" class="bg-surface border pa-4 d-flex align-center ga-3">
            <v-avatar color="warning" variant="tonal" rounded="lg" size="44">
              <v-icon icon="mdi-alert-circle-outline" />
            </v-avatar>
            <div>
              <div class="text-caption text-medium-emphasis">Cần ôn</div>
              <div class="text-h6 font-weight-bold text-warning">{{ needsReviewCount }}</div>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- Top KC cần ôn -->
      <v-card v-if="weakestKcs.length > 0" variant="flat" rounded="xl" class="bg-surface border mb-5 overflow-hidden">
        <div class="px-5 py-3 bg-amber-lighten-5 d-flex align-center ga-2 border-b">
          <v-icon icon="mdi-alert-circle-outline" color="warning" size="20" />
          <span class="text-subtitle-2 font-weight-bold">Kiến thức cần ưu tiên ôn tập</span>
        </div>
        <v-list lines="two" class="pa-0">
          <v-list-item v-for="kc in weakestKcs" :key="kc.kcId" class="px-5 py-3">
            <template #title>
              <span class="font-weight-bold">{{ kc.name }}</span>
              <v-chip size="x-small" class="ml-2" variant="tonal" color="primary">{{ kc.subject }}</v-chip>
            </template>
            <template #subtitle>
              {{ kc.correctCount }} / {{ kc.attemptCount }} câu đúng ·
              {{ kc.masteryScore ?? 0 }}% mức nắm vững
            </template>
            <template #append>
              <div class="d-flex ga-2">
                <v-btn
                  color="primary"
                  size="small"
                  variant="tonal"
                  rounded="pill"
                  :to="`/student/learn/${kc.kcId}`"
                >
                  Học kiến thức
                </v-btn>
                <v-btn
                  color="primary"
                  size="small"
                  variant="flat"
                  rounded="pill"
                  :to="practiceLink(kc)"
                >
                  Luyện tập
                </v-btn>
              </div>
            </template>
          </v-list-item>
        </v-list>
      </v-card>

      <!-- Filter Bar -->
      <v-card variant="flat" rounded="xl" class="bg-surface border pa-3 mb-5">
        <v-row dense align="center">
          <v-col cols="12" sm="4">
            <v-text-field
              v-model="search"
              placeholder="Tìm kiến thức..."
              prepend-inner-icon="mdi-magnify"
              density="compact"
              variant="outlined"
              rounded="lg"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="6" sm="3">
            <v-select
              v-model="filterSubject"
              :items="subjectOptions"
              label="Môn học"
              density="compact"
              variant="outlined"
              rounded="lg"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="6" sm="2">
            <v-select
              v-model="filterStatus"
              :items="statusOptions"
              label="Trạng thái"
              density="compact"
              variant="outlined"
              rounded="lg"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" sm="3" class="d-flex justify-sm-end">
            <v-switch
              v-model="onlyPracticed"
              label="Chỉ hiện KC đã làm"
              color="primary"
              density="compact"
              hide-details
              inset
            />
          </v-col>
        </v-row>
      </v-card>

      <!-- KC Grid -->
      <v-card v-if="items.length === 0" variant="flat" rounded="xl" class="bg-surface border pa-8 text-center">
        <div class="text-body-1 font-weight-medium">Không có kiến thức nào phù hợp bộ lọc</div>
      </v-card>

      <v-row v-else>
        <v-col v-for="kc in items" :key="kc.kcId" cols="12" sm="6" lg="4">
          <v-card variant="flat" rounded="xl" class="bg-surface border h-100 d-flex flex-column justify-space-between pa-4">
            <div>
              <div class="d-flex align-center justify-space-between ga-2 mb-2">
                <v-chip size="x-small" variant="tonal" color="primary" class="font-weight-medium">
                  {{ kc.subject }}{{ kc.gradeLevel ? ` · Lớp ${kc.gradeLevel}` : '' }}
                </v-chip>
                <v-chip size="x-small" :color="statusColor(kc)" variant="tonal" class="font-weight-bold">
                  {{ statusLabel(kc) }}
                </v-chip>
              </div>
              <div class="text-subtitle-2 font-weight-bold mb-1">{{ kc.name }}</div>
              <div class="text-caption text-medium-emphasis mb-2">
                {{ kc.code }} · {{ kc.attemptCount }} câu đã ghi nhận
              </div>

              <div class="mastery-evidence mb-3">
                <div class="d-flex align-center justify-space-between text-body-2">
                  <span class="text-medium-emphasis">Trả lời đúng</span>
                  <strong>{{ kc.correctCount }} / {{ kc.attemptCount }} câu</strong>
                </div>
                <div class="d-flex flex-wrap ga-1 mt-2">
                  <v-chip v-if="kc.sourceCounts?.practice" size="x-small" variant="tonal" color="primary">
                    Luyện tập · {{ kc.sourceCounts.practice }} câu
                  </v-chip>
                  <v-chip v-if="kc.sourceCounts?.assignment" size="x-small" variant="tonal" color="secondary">
                    Bài tập · {{ kc.sourceCounts.assignment }} câu
                  </v-chip>
                  <v-chip v-if="kc.sourceCounts?.mockExam" size="x-small" variant="tonal" color="info">
                    Thi thử · {{ kc.sourceCounts.mockExam }} câu
                  </v-chip>
                  <v-chip v-if="kc.sourceCounts?.wrongReview" size="x-small" variant="tonal" color="warning">
                    Ôn câu sai · {{ kc.sourceCounts.wrongReview }} câu
                  </v-chip>
                  <span v-if="kc.attemptCount === 0" class="text-caption text-medium-emphasis">
                    Chưa có câu trả lời được ghi nhận
                  </span>
                </div>
                <div v-if="kc.lastPracticedAt" class="text-caption text-medium-emphasis mt-2">
                  Gần nhất: {{ formatDate(kc.lastPracticedAt) }}
                </div>
              </div>

              <template v-if="kc.confidenceLevel !== 'INSUFFICIENT_DATA'">
                <div class="d-flex justify-space-between text-caption mb-1">
                  <span class="text-medium-emphasis">Mức độ nắm vững</span>
                  <span class="font-weight-bold">{{ kc.masteryScore ?? 0 }}%</span>
                </div>
                <v-progress-linear
                  :model-value="kc.masteryScore ?? 0"
                  :color="statusColor(kc)"
                  height="8"
                  rounded
                />
                <div class="text-caption text-medium-emphasis mt-1">
                  Điểm này ưu tiên câu trả lời gần đây; số câu đúng phía trên là kết quả thô.
                </div>
              </template>
              <div v-else class="mastery-confidence text-caption text-medium-emphasis">
                Cần thêm {{ Math.max(0, 3 - kc.attemptCount) }} câu để có đánh giá sơ bộ. Từ 6 câu, kết quả mới được xem là đủ tin cậy.
              </div>
              <div v-if="kc.confidenceLevel === 'LOW_CONFIDENCE'" class="mastery-confidence text-caption text-info mt-2">
                Đánh giá sơ bộ từ {{ kc.attemptCount }} câu; cần {{ Math.max(0, 6 - kc.attemptCount) }} câu nữa để tăng độ tin cậy.
              </div>
              <div v-else-if="kc.confidenceLevel === 'RELIABLE'" class="mastery-confidence text-caption text-success mt-2">
                Đủ {{ kc.attemptCount }} câu trả lời để phân loại mức độ nắm vững.
              </div>
            </div>

            <div class="d-flex flex-wrap justify-end ga-1 mt-3 pt-2 border-t">
              <v-btn
                size="small"
                variant="tonal"
                color="primary"
                prepend-icon="mdi-pencil-outline"
                :to="practiceLink(kc)"
              >
                Luyện kiến thức này
              </v-btn>
              <v-btn
                size="small"
                variant="text"
                color="primary"
                prepend-icon="mdi-book-open-outline"
                :to="`/student/learn/${kc.kcId}`"
              >
                Học kiến thức
              </v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>
      <ListPagination
        v-model="page"
        :total="pagination.total"
        :page-size="pagination.limit"
      />
    </template>
  </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { kcService } from '../../services/kc.service';
import ListPagination from '../../components/shared/ListPagination.vue';
import StudentDashboardLayout from '../../layouts/StudentDashboardLayout.vue';

const loading = ref(false);
const error = ref('');
const items = ref([]);
const weakestKcs = ref([]);
const summary = ref({
  evaluatedCount: 0,
  masteredCount: 0,
  needsReviewCount: 0,
  totalItems: 0,
  subjectOptions: [],
});
const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 0 });

const search = ref('');
const filterSubject = ref(null);
const filterStatus = ref(null);
const onlyPracticed = ref(false);
const page = ref(1);
const pageSize = 10;

function practiceLink(kc) {
  return { path: '/student/practice', query: { kcId: String(kc.kcId), kcName: kc.name } };
}

function formatDate(value) {
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date(value));
}

const evaluatedCount = computed(
  () => summary.value.evaluatedCount,
);
const masteredCount = computed(
  () => summary.value.masteredCount,
);
const needsReviewCount = computed(
  () => summary.value.needsReviewCount,
);

const subjectOptions = computed(() => summary.value.subjectOptions);

const statusOptions = [
  { title: 'Cần ôn', value: 'NEEDS_REVIEW' },
  { title: 'Đạt', value: 'PASSING' },
  { title: 'Vững', value: 'MASTERED' },
  { title: 'Chưa đủ dữ liệu', value: 'INSUFFICIENT_DATA' },
];

watch([search, filterSubject, filterStatus, onlyPracticed], () => {
  if (page.value === 1) {
    loadDashboard();
  } else {
    page.value = 1;
  }
});

watch(page, loadDashboard);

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
    const data = await kcService.getStudentDashboard({
      page: page.value,
      limit: pageSize,
      search: search.value.trim() || undefined,
      subject: filterSubject.value || undefined,
      status: filterStatus.value || undefined,
      onlyPracticed: onlyPracticed.value,
    });
    items.value = data.items || [];
    weakestKcs.value = data.weakestKcs || [];
    if (data.summary) summary.value = data.summary;
    if (data.pagination) {
      pagination.value = data.pagination;
      page.value = data.pagination.page;
    }
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể tải dữ liệu năng lực.';
  } finally {
    loading.value = false;
  }
}

onMounted(loadDashboard);
</script>
