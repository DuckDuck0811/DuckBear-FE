<template>
  <v-layout class="min-vh-100">
    <AppHeader />
    <StudentSidebar />

    <v-main class="path-page position-relative overflow-hidden">
    <!-- Subtle Decorative Background -->
    <div class="path-bg-decor d-none d-md-block" aria-hidden="true">
      <svg class="decor-cloud decor-cloud-1" viewBox="0 0 200 80" fill="none">
        <path d="M30 65h135a22 22 0 0 0 4-43.6A32 32 0 0 0 107 15a26 26 0 0 0-48 11A20 20 0 0 0 30 65Z" fill="#FFFFFF" fill-opacity="0.65" />
      </svg>
      <svg class="decor-cloud decor-cloud-2" viewBox="0 0 200 80" fill="none">
        <path d="M30 65h135a22 22 0 0 0 4-43.6A32 32 0 0 0 107 15a26 26 0 0 0-48 11A20 20 0 0 0 30 65Z" fill="#FFFFFF" fill-opacity="0.55" />
      </svg>
      <v-icon icon="mdi-send" class="decor-plane" size="28" color="#2F6BEB" />
      <v-icon icon="mdi-star-four-points" class="decor-star decor-star-1" size="18" color="#FFD23F" />
      <v-icon icon="mdi-star-four-points" class="decor-star decor-star-2" size="14" color="#2F6BEB" />
      <v-icon icon="mdi-trophy-outline" class="decor-trophy" size="36" color="#FFD23F" />
    </div>

    <v-container class="py-6 py-md-8 px-4 px-md-8 position-relative" style="max-width: 1160px; z-index: 1">
      <!-- Top Header -->
      <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
        <div class="d-flex align-center ga-3">
          <div class="path-logo-box d-flex align-center justify-center">
            <v-icon icon="mdi-school" color="white" size="28" />
          </div>
          <div>
            <div class="d-flex flex-wrap align-center ga-2 mb-1">
              <h1 class="path-title mb-0">Lộ trình học tập</h1>
              <span class="path-badge-pill">(Bước tiếp theo)</span>
            </div>
            <p class="path-subtitle mb-0">
              Gợi ý kiến thức nên học hoặc ôn tập tiếp theo dựa trên năng lực hiện tại của bạn
            </p>
          </div>
        </div>

        <v-btn
          color="#2F6BEB"
          variant="tonal"
          rounded="pill"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="loadPath"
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

      <v-card v-else-if="!enabled" variant="flat" rounded="xl" class="pa-8 text-center bg-white">
        <div class="text-subtitle-1 font-weight-bold" style="color: #14245C">
          Tính năng Lộ trình học tập đang tạm tắt
        </div>
      </v-card>

      <v-card v-else-if="displayedSteps.length === 0" variant="flat" rounded="xl" class="pa-10 text-center bg-white">
        <v-icon icon="mdi-map-marker-path" size="48" color="#9AA0BC" class="mb-2" />
        <div class="text-subtitle-1 font-weight-bold" style="color: #14245C">
          Chưa có đề xuất lộ trình
        </div>
        <div class="text-body-2 mt-1" style="color: #5B678C">
          Hãy làm bài tập hoặc luyện tập để hệ thống xây dựng lộ trình phù hợp cho bạn.
        </div>
      </v-card>

      <template v-else>
        <!-- Winding SVG Path (Desktop) -->
        <div class="path-canvas position-relative">
          <svg
            class="path-svg-road d-none d-md-block"
            viewBox="0 0 1000 180"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 40 90 Q 170 20, 330 95 T 660 85 T 960 95"
              fill="none"
              stroke="#C7D6FA"
              stroke-width="26"
              stroke-linecap="round"
            />
            <path
              d="M 40 90 Q 170 20, 330 95 T 660 85 T 960 95"
              fill="none"
              stroke="#FFFFFF"
              stroke-width="3"
              stroke-dasharray="10 10"
              stroke-linecap="round"
            />
          </svg>

          <v-row class="position-relative" style="z-index: 2">
            <v-col
              v-for="(step, idx) in displayedSteps"
              :key="step.kcId"
              cols="12"
              md="4"
              :class="['d-flex flex-column align-center', staggerClass(idx)]"
            >
              <v-card
                variant="flat"
                :class="[
                  'path-step-card w-100 pa-5 d-flex flex-column justify-space-between',
                  idx === 0 ? 'path-step-card--primary' : 'path-step-card--normal',
                  tiltClass(idx),
                ]"
              >
                <div>
                  <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
                    <v-chip size="x-small" variant="tonal" color="#2F6BEB" class="font-weight-bold">
                      {{ step.subject }}{{ step.gradeLevel ? ` · Lớp ${step.gradeLevel}` : '' }}
                    </v-chip>

                    <div class="d-flex flex-wrap ga-1">
                      <v-chip
                        v-if="idx === 0"
                        size="x-small"
                        color="#2F6BEB"
                        variant="flat"
                        class="text-white font-weight-bold"
                      >
                        Nên học trước
                      </v-chip>
                      <v-chip
                        v-else
                        size="x-small"
                        color="#5B678C"
                        variant="tonal"
                        class="font-weight-bold"
                      >
                        Tiếp theo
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
                  </div>

                  <div class="path-card-title mb-1">{{ step.name }}</div>
                  <div class="path-card-reason mb-3">{{ step.reason }}</div>

                  <v-alert
                    v-if="step.softNote"
                    type="info"
                    variant="tonal"
                    density="compact"
                    rounded="lg"
                    class="mb-3 text-caption"
                  >
                    {{ step.softNote }}
                  </v-alert>
                </div>

                <div class="d-flex align-center justify-space-between ga-2 pt-3 border-t">
                  <v-btn
                    v-if="!step.isTeacherPinned"
                    size="small"
                    variant="text"
                    color="#5B678C"
                    @click="dismissStep(step)"
                  >
                    Bỏ qua
                  </v-btn>
                  <v-spacer v-else />
                  <v-btn
                    color="#2F6BEB"
                    size="small"
                    variant="flat"
                    rounded="pill"
                    class="text-white px-4"
                    prepend-icon="mdi-play"
                    @click="startStep(step)"
                  >
                    Bắt đầu luyện
                  </v-btn>
                </div>
              </v-card>

              <!-- Milestone Node -->
              <div
                :class="[
                  'path-milestone-node mt-3 d-none d-md-flex align-center justify-center',
                  idx === 0 ? 'path-milestone-node--active' : '',
                ]"
              >
                <v-icon :icon="idx === 0 ? 'mdi-play' : 'mdi-flag-variant'" size="16" color="white" />
              </div>
            </v-col>
          </v-row>
        </div>

        <div v-if="allSteps.length > 3" class="text-center mt-8">
          <v-btn
            variant="outlined"
            color="#2F6BEB"
            rounded="pill"
            class="bg-white px-6"
            :append-icon="showAll ? 'mdi-chevron-up' : 'mdi-chevron-down'"
            @click="showAll = !showAll"
          >
            {{ showAll ? 'Thu gọn' : `Xem thêm (${allSteps.length - 3} bước khác)` }}
          </v-btn>
        </div>
      </template>
    </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppHeader from '../../components/shared/AppHeader.vue';
import StudentSidebar from '../../components/shared/StudentSidebar.vue';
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

function staggerClass(idx) {
  if (idx % 3 === 1) return 'mt-md-8';
  if (idx % 3 === 2) return 'mt-md-3';
  return '';
}

function tiltClass(idx) {
  if (idx % 3 === 0) return 'path-tilt-left';
  if (idx % 3 === 2) return 'path-tilt-right';
  return '';
}

async function loadPath() {
  loading.value = true;
  error.value = '';
  try {
    const data = await kcService.getStudentPath();
    enabled.value = data.enabled !== false;
    topSteps.value = data.topSteps || [];
    allSteps.value = data.allSteps || [];
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể tải lộ trình học tập.';
  } finally {
    loading.value = false;
  }
}

async function startStep(step) {
  kcService.recordPathEvent(step.kcId, 'CLICK').catch(() => {});
  router.push('/student/practice');
}

async function dismissStep(step) {
  await kcService.recordPathEvent(step.kcId, 'DISMISS').catch(() => {});
  topSteps.value = topSteps.value.filter((s) => s.kcId !== step.kcId);
  allSteps.value = allSteps.value.filter((s) => s.kcId !== step.kcId);
}

onMounted(loadPath);
</script>

<style scoped>
.path-page {
  background-color: #F0F3FD;
  color: #14245C;
}

.path-bg-decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.decor-cloud {
  position: absolute;
  width: 220px;
}

.decor-cloud-1 {
  top: 24px;
  right: 8%;
}

.decor-cloud-2 {
  bottom: 40px;
  left: 4%;
}

.decor-plane {
  position: absolute;
  top: 90px;
  right: 22%;
  transform: rotate(-20deg);
  opacity: 0.55;
}

.decor-star {
  position: absolute;
  opacity: 0.7;
}

.decor-star-1 {
  top: 150px;
  left: 6%;
}

.decor-star-2 {
  bottom: 110px;
  right: 12%;
}

.decor-trophy {
  position: absolute;
  bottom: 24px;
  right: 4%;
  opacity: 0.75;
}

.path-logo-box {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: linear-gradient(135deg, #2F6BEB, #4F86F7);
  box-shadow: 0 8px 20px rgba(47, 107, 235, 0.28);
  flex-shrink: 0;
}

.path-title {
  font-size: 1.65rem;
  font-weight: 800;
  color: #14245C;
}

.path-badge-pill {
  background-color: #DCE7FE;
  color: #2F6BEB;
  font-size: 0.82rem;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 999px;
}

.path-subtitle {
  color: #5B678C;
  font-size: 0.92rem;
}

.path-svg-road {
  position: absolute;
  top: 110px;
  left: 0;
  width: 100%;
  height: 180px;
  z-index: 1;
}

.path-step-card {
  background-color: #FFFFFF !important;
  border-radius: 20px !important;
  box-shadow: 0 10px 28px rgba(20, 36, 92, 0.08) !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.path-step-card--primary {
  border: 2px solid #2F6BEB !important;
  box-shadow: 0 12px 32px rgba(47, 107, 235, 0.22) !important;
}

.path-step-card--normal {
  border: 1px solid #E2E8F0 !important;
}

@media (min-width: 960px) {
  .path-tilt-left {
    transform: rotate(-1.5deg);
  }
  .path-tilt-right {
    transform: rotate(1.5deg);
  }
  .path-step-card:hover {
    transform: translateY(-4px) rotate(0deg);
  }
}

.path-card-title {
  font-weight: 800;
  font-size: 1.05rem;
  color: #14245C;
}

.path-card-reason {
  font-size: 0.875rem;
  color: #5B678C;
}

.path-milestone-node {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background-color: #9AA0BC;
  border: 3px solid #FFFFFF;
  box-shadow: 0 4px 12px rgba(20, 36, 92, 0.15);
}

.path-milestone-node--active {
  background-color: #2F6BEB;
  box-shadow: 0 0 0 6px rgba(47, 107, 235, 0.2);
}
</style>
