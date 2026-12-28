<template>
  <v-layout class="pins-page min-vh-100">
    <AppHeader />
    <TeacherSidebar />

    <v-main>
      <v-container class="py-6 px-4 px-md-8" style="max-width: 1240px">
        <!-- Top Header -->
        <v-row align="center" class="mb-6">
          <v-col cols="12" md="7">
            <h1 class="pins-title mb-1">Ghim lộ trình học tập</h1>
            <p class="pins-subtitle mb-0">
              Cắm cột mốc để cả lớp hoặc từng bạn biết cần học gì trước
            </p>
          </v-col>
          <v-col cols="12" md="5" class="d-flex justify-md-end">
          <v-select
            v-model="selectedClassId"
            :items="classes"
            item-title="name"
            item-value="id"
            label="Lớp chủ nhiệm"
            prepend-inner-icon="mdi-google-classroom"
            density="comfortable"
            variant="outlined"
            rounded="pill"
            bg-color="surface"
            hide-details
            class="pins-class-select"
            @update:model-value="loadClassData"
          />
          </v-col>
        </v-row>

        <v-alert v-if="error" type="error" variant="tonal" rounded="lg" class="mb-4" closable>
          {{ error }}
        </v-alert>

        <v-card v-if="loading && !selectedClassId" variant="flat" rounded="xl" class="pins-empty-class pa-10 text-center">
          <v-progress-circular indeterminate color="primary" class="mb-3" />
          <div class="text-body-1">Đang tải lớp và kiến thức…</div>
        </v-card>

        <v-card v-else-if="!selectedClassId" variant="flat" rounded="xl" class="pins-empty-class pa-10 text-center">
          <v-icon icon="mdi-pin-off-outline" size="48" color="medium-emphasis" class="mb-2" />
          <div class="text-subtitle-1 font-weight-medium">Chưa có lớp chủ nhiệm</div>
          <div class="text-body-2 text-medium-emphasis mt-1">
            Chỉ giáo viên chủ nhiệm hoặc Admin mới có thể ghim lộ trình cho lớp.
          </div>
        </v-card>

        <v-row v-else align="start">
          <!-- Left Column: Sticky Note Form -->
          <v-col cols="12" md="5" lg="4" class="pins-left-col">
            <v-card variant="flat" class="pins-note-card pa-5">
              <div class="d-flex align-center ga-3 mb-4">
                <div class="pins-note-icon">
                  <v-icon icon="mdi-flag-variant-outline" size="20" color="#14566f" />
                </div>
                <div>
                  <div class="pins-note-heading">Cắm cột mốc mới</div>
                  <div class="pins-note-sub">Chọn kiến thức và đối tượng áp dụng</div>
                </div>
              </div>

              <div class="d-flex flex-column ga-4">
                <v-btn-toggle
                  v-model="targetMode"
                  mandatory
                  class="pins-toggle"
                  density="comfortable"
                  @update:model-value="onTargetModeChange"
                >
                  <v-btn value="class" class="flex-grow-1">
                    Cả lớp
                  </v-btn>
                  <v-btn value="student" class="flex-grow-1">
                    Cá nhân
                  </v-btn>
                </v-btn-toggle>

                <v-autocomplete
                  v-if="targetMode === 'student'"
                  v-model="form.studentId"
                  :items="students"
                  item-title="fullName"
                  item-value="id"
                  label="Chọn học sinh"
                  variant="outlined"
                  rounded="lg"
                  bg-color="surface"
                  density="comfortable"
                  hide-details
                  clearable
                />

                <div>
                  <div class="pins-field-label mb-1">Kiến thức (KC)</div>
                  <v-autocomplete
                    v-model="form.kcId"
                    :items="kcs"
                    item-title="name"
                    item-value="id"
                    placeholder="Chọn kiến thức"
                    variant="outlined"
                    rounded="lg"
                    bg-color="surface"
                    density="comfortable"
                    hide-details
                    clearable
                  />
                </div>

                <div>
                  <div class="pins-field-label mb-1">Hạn hoàn thành (tùy chọn)</div>
                  <v-text-field
                    v-model="form.dueDate"
                    type="date"
                    variant="outlined"
                    rounded="lg"
                    bg-color="surface"
                    density="comfortable"
                    hide-details
                  />
                </div>

                <div>
                  <div class="pins-field-label mb-1">Lời nhắn cho học sinh</div>
                  <v-textarea
                    v-model="form.note"
                    placeholder="Ví dụ: Ôn kỹ trước khi kiểm tra"
                    variant="outlined"
                    rounded="lg"
                    bg-color="surface"
                    density="comfortable"
                    rows="3"
                    hide-details
                  />
                </div>

                <v-btn
                  color="primary"
                  variant="flat"
                  rounded="lg"
                  size="large"
                  block
                  class="pins-submit-btn text-white"
                  :loading="saving"
                  :disabled="!form.kcId || (targetMode === 'student' && !form.studentId)"
                  @click="createPin"
                >
                  Ghim lên lộ trình
                </v-btn>
              </div>
            </v-card>
          </v-col>

          <!-- Right Column: Learning Path -->
          <v-col cols="12" md="7" lg="8">
            <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
              <div class="pins-section-heading">
                Đường học đang ghim ({{ pins.length }})
              </div>
              <v-chip-group v-model="pinFilter" mandatory class="pins-filter-group">
                <v-chip value="all" size="small" variant="flat" class="pins-filter-chip">Tất cả</v-chip>
                <v-chip value="class" size="small" variant="flat" class="pins-filter-chip">Cả lớp</v-chip>
                <v-chip value="student" size="small" variant="flat" class="pins-filter-chip">Cá nhân</v-chip>
              </v-chip-group>
            </div>

            <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4 rounded" />

            <div class="pins-path-board pa-4 pa-md-6">
              <div v-if="!loading && filteredPins.length === 0" class="pins-empty-path text-center py-5">
                <v-icon icon="mdi-map-marker-path" size="36" class="mb-2" aria-hidden="true" />
                <div class="text-subtitle-1 font-weight-bold">Chưa có cột mốc nào</div>
                <div class="text-body-2 mt-1">
                  Tạo cột mốc ở giấy note bên trái để bắt đầu con đường học tập.
                </div>
              </div>

              <v-timeline
                v-if="!loading"
                side="end"
                align="start"
                density="comfortable"
                line-color="#cbd5e1"
                class="pins-timeline"
              >
                <v-timeline-item
                  v-for="(p, idx) in filteredPins"
                  :key="p.id"
                  :dot-color="p.studentId ? '#14566f' : '#ffb547'"
                  fill-dot
                  :size="40"
                  class="pins-timeline-item"
                >
                  <template #icon>
                    <span :class="['pins-node-number', p.studentId ? 'pins-node-number--student' : '']">
                      {{ idx + 1 }}
                    </span>
                  </template>

                  <v-card
                    variant="flat"
                    rounded="xl"
                    :class="['pins-item-card pa-4', p.studentId ? 'pins-item-card--student' : 'pins-item-card--class']"
                  >
                    <div class="d-flex align-start justify-space-between ga-3">
                      <div class="pins-item-content">
                        <div class="d-flex flex-wrap align-center ga-2 mb-2">
                          <span class="pins-stage-tag">
                            Chặng {{ String(idx + 1).padStart(2, '0') }}
                          </span>
                          <v-chip
                            size="small"
                            variant="tonal"
                            :color="p.studentId ? 'teal' : 'primary'"
                            class="font-weight-bold"
                          >
                            {{ p.studentId ? studentNameById(p.studentId) : 'Cả lớp' }}
                          </v-chip>
                          <v-chip
                            size="small"
                            variant="tonal"
                            :color="p.dueDate ? 'warning' : 'grey'"
                            class="font-weight-bold"
                          >
                            {{ p.dueDate ? `Hạn ${formatDueDate(p.dueDate)}` : 'Không có hạn' }}
                          </v-chip>
                        </div>
                        <div class="pins-item-title mb-1">{{ kcNameById(p.kcId) }}</div>
                        <div class="pins-item-note">{{ p.note || 'Không có ghi chú' }}</div>
                      </div>

                      <v-btn
                        icon="mdi-delete-outline"
                        size="small"
                        variant="text"
                        color="error"
                        class="pins-delete-btn"
                        aria-label="Xóa ghim"
                        @click="deletePin(p.id)"
                      />
                    </div>
                  </v-card>
                </v-timeline-item>

                <v-timeline-item
                  dot-color="#ffffff"
                  icon="mdi-plus"
                  icon-color="#475569"
                  :size="40"
                  class="pins-timeline-end"
                >
                  <div class="pins-end-card">
                    Chặng tiếp theo đang chờ bạn ghim
                  </div>
                </v-timeline-item>
              </v-timeline>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import AppHeader from '../../components/shared/AppHeader.vue';
import TeacherSidebar from '../../components/shared/TeacherSidebar.vue';
import api from '../../services/api';
import { kcService } from '../../services/kc.service';

const classes = ref([]);
const selectedClassId = ref(null);
const kcs = ref([]);
const students = ref([]);
const pins = ref([]);
const loading = ref(false);
const saving = ref(false);
const error = ref('');

const targetMode = ref('class');
const pinFilter = ref('all');

const form = ref({
  kcId: null,
  studentId: null,
  dueDate: '',
  note: '',
});

const filteredPins = computed(() => {
  if (pinFilter.value === 'class') return pins.value.filter((p) => !p.studentId);
  if (pinFilter.value === 'student') return pins.value.filter((p) => Boolean(p.studentId));
  return pins.value;
});

function onTargetModeChange(mode) {
  if (mode === 'class') {
    form.value.studentId = null;
  }
}

function kcNameById(id) {
  return kcs.value.find((k) => k.id === id)?.name || `KC #${id}`;
}

function studentNameById(id) {
  return students.value.find((s) => s.id === id)?.fullName || `HS #${id}`;
}

function formatDueDate(dateStr) {
  const iso = String(dateStr).slice(0, 10);
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

async function init() {
  loading.value = true;
  error.value = '';
  try {
    const [clsRes, kcRes] = await Promise.all([
      api.get('/classes/mine'),
      kcService.listKcs(),
    ]);
    classes.value = Array.isArray(clsRes?.classes) ? clsRes.classes : [];
    kcs.value = Array.isArray(kcRes) ? kcRes : [];
    if (classes.value.length > 0) {
      selectedClassId.value = classes.value[0].id;
      await loadClassData();
    }
  } catch (err) {
    error.value = err?.message || 'Không thể tải dữ liệu.';
  } finally {
    loading.value = false;
  }
}

async function loadClassData() {
  if (!selectedClassId.value) return;
  loading.value = true;
  error.value = '';
  try {
    const [dash, pinList] = await Promise.all([
      kcService.getTeacherClassDashboard(selectedClassId.value),
      kcService.listClassPins(selectedClassId.value),
    ]);
    students.value = dash?.students || [];
    pins.value = Array.isArray(pinList) ? pinList : [];
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể tải dữ liệu lớp.';
    pins.value = [];
  } finally {
    loading.value = false;
  }
}

async function createPin() {
  if (!selectedClassId.value || !form.value.kcId) return;
  saving.value = true;
  error.value = '';
  try {
    await kcService.createPin({
      classId: selectedClassId.value,
      kcId: form.value.kcId,
      studentId: targetMode.value === 'student' ? form.value.studentId : undefined,
      dueDate: form.value.dueDate || undefined,
      note: form.value.note || undefined,
    });
    form.value = { kcId: null, studentId: null, dueDate: '', note: '' };
    await loadClassData();
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể tạo ghim.';
  } finally {
    saving.value = false;
  }
}

async function deletePin(id) {
  try {
    await kcService.deletePin(id);
    await loadClassData();
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể xóa ghim.';
  }
}

onMounted(init);
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&display=swap');

.pins-page {
  font-family: 'Nunito', sans-serif;
  background-color: #f6f9fb;
}

.pins-title {
  font-family: 'Baloo 2', sans-serif;
  font-weight: 800;
  font-size: 1.85rem;
  line-height: 1.2;
  color: #17303d;
}

.pins-subtitle {
  color: #475569;
  font-size: 0.95rem;
}

.pins-class-select {
  min-width: 220px;
  max-width: 280px;
}

.pins-empty-class {
  color: #17303d;
  background-color: #ffffff;
  border: 1px solid #e2ecf0;
}

.pins-left-col {
  max-width: 420px;
}

.pins-note-card {
  background: #ffffff !important;
  border: 1px solid #dce8ee;
  border-radius: 20px !important;
  box-shadow: 0 6px 18px rgba(20, 86, 111, 0.06) !important;
}

.pins-note-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #e6f3f8;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.pins-note-heading {
  font-family: 'Baloo 2', sans-serif;
  font-weight: 700;
  font-size: 1.25rem;
  line-height: 1.15;
  color: #17303d;
}

.pins-note-sub {
  font-size: 0.82rem;
  color: #64748b;
  font-weight: 600;
}

.pins-field-label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #17303d;
}

.pins-toggle {
  background: transparent;
  gap: 8px;
}

.pins-toggle :deep(.v-btn) {
  border-radius: 10px !important;
  border: 1px solid #dce8ee !important;
  font-weight: 700;
  color: #334e68;
}

.pins-toggle :deep(.v-btn--active) {
  background: #14566f !important;
  color: #ffffff !important;
  border-color: #14566f !important;
  box-shadow: 0 4px 12px rgba(20, 86, 111, 0.18) !important;
}

.pins-submit-btn {
  font-weight: 800;
  letter-spacing: 0.2px;
  background-color: #ffb547 !important;
  color: #451a03 !important;
}

.pins-submit-btn:disabled {
  background-color: #e2e8f0 !important;
  color: #64748b !important;
  opacity: 1 !important;
}

.pins-section-heading {
  font-family: 'Baloo 2', sans-serif;
  font-weight: 700;
  font-size: 1.2rem;
  color: #17303d;
}

.pins-filter-chip {
  background-color: #ffffff !important;
  color: #475569 !important;
  border: 1px solid #dce8ee;
  font-weight: 700;
}

.pins-filter-group :deep(.v-chip--selected) {
  background: #14566f !important;
  color: #ffffff !important;
  border-color: #14566f;
}

.pins-path-board {
  background-color: #f3f8fb;
  background-image: radial-gradient(#cbd5e1 1.2px, transparent 1.2px);
  background-size: 20px 20px;
  border: 1px solid #d5e6ed;
  border-radius: 24px;
  min-height: 190px;
  box-shadow: 0 6px 18px rgba(20, 86, 111, 0.05);
}

.pins-empty-path {
  color: #334e68;
}

.pins-timeline {
  color: #17303d;
}

.pins-timeline :deep(.v-timeline-divider__before),
.pins-timeline :deep(.v-timeline-divider__after) {
  background-color: transparent !important;
  background-image: repeating-linear-gradient(
    to bottom,
    #cbd5e1 0 5px,
    transparent 5px 10px
  ) !important;
}

.pins-timeline :deep(.pins-timeline-item .v-timeline-divider__inner-dot) {
  display: grid;
  place-items: center;
}

.pins-node-number {
  color: #451a03;
  font-family: 'Baloo 2', sans-serif;
  font-weight: 800;
  font-size: 1.05rem;
  line-height: 1;
}

.pins-node-number--student {
  color: #ffffff;
}

.pins-timeline :deep(.pins-timeline-end .v-timeline-divider__dot) {
  background: #ffffff !important;
  border: 2px dashed #94a3b8;
  box-shadow: none !important;
}

.pins-timeline :deep(.pins-timeline-end .v-timeline-divider__inner-dot) {
  background: transparent !important;
}

.pins-item-card {
  background-color: #ffffff !important;
  border: 1px solid #dce8ee;
  border-left-width: 5px;
  border-radius: 16px !important;
  width: 100%;
  min-width: 0;
  box-shadow: 0 4px 12px rgba(20, 86, 111, 0.06) !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.pins-item-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(20, 86, 111, 0.1) !important;
}

.pins-item-card--class {
  border-left-color: #ffb547;
}

.pins-item-card--student {
  border-left-color: #14566f;
}

.pins-stage-tag {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #14566f;
  background: #e6f3f8;
  padding: 3px 8px;
  border-radius: 6px;
}

.pins-delete-btn {
  opacity: 0.55;
  transition: opacity 0.15s ease;
}

.pins-item-card:hover .pins-delete-btn,
.pins-delete-btn:focus-visible {
  opacity: 1;
}

.pins-end-card {
  display: inline-flex;
  align-items: center;
  padding: 12px 18px;
  border-radius: 14px;
  border: 2px dashed #94a3b8;
  background: rgba(255, 255, 255, 0.78);
  color: #334e68;
  font-weight: 700;
  font-size: 0.92rem;
}

.pins-item-content {
  min-width: 0;
  overflow-wrap: anywhere;
}

.pins-item-title {
  font-weight: 800;
  font-size: 1rem;
  color: #1D2939;
}

.pins-item-note {
  font-size: 0.875rem;
  color: #64748B;
}

.pins-end-label {
  color: #475569;
  font-weight: 700;
  font-size: 0.92rem;
}

@media (max-width: 600px) {
  .pins-title {
    font-size: 1.65rem;
  }

  .pins-class-select {
    width: 100%;
    max-width: none;
  }

  .pins-path-board {
    border-radius: 24px;
    padding-inline: 12px !important;
  }

  .pins-item-card {
    padding: 12px !important;
  }
}
</style>
