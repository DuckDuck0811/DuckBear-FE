<template>
  <v-layout class="min-vh-100 bg-grey-lighten-5">
    <AppHeader />
    <TeacherSidebar />

    <v-main>
      <v-container class="py-6 px-4 px-md-8" style="max-width: 1240px">
        <!-- Top Header -->
        <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
          <div>
            <h1 class="text-h5 font-weight-bold mb-1">Ghim lộ trình học tập</h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Giao kiến thức ưu tiên cho cả lớp chủ nhiệm hoặc từng học sinh
            </p>
          </div>
          <v-select
            v-model="selectedClassId"
            :items="classes"
            item-title="name"
            item-value="id"
            label="Lớp chủ nhiệm"
            prepend-inner-icon="mdi-google-classroom"
            density="comfortable"
            variant="outlined"
            rounded="lg"
            bg-color="surface"
            hide-details
            style="min-width: 220px; max-width: 260px"
            @update:model-value="loadClassData"
          />
        </div>

        <v-alert v-if="error" type="error" variant="tonal" rounded="lg" class="mb-4" closable>
          {{ error }}
        </v-alert>

        <v-card v-if="!selectedClassId && !loading" variant="flat" rounded="xl" class="pa-10 text-center bg-surface border">
          <v-icon icon="mdi-pin-off-outline" size="48" color="medium-emphasis" class="mb-2" />
          <div class="text-subtitle-1 font-weight-medium">Chưa có lớp chủ nhiệm</div>
          <div class="text-body-2 text-medium-emphasis mt-1">
            Chỉ giáo viên chủ nhiệm hoặc Admin mới có thể ghim lộ trình cho lớp.
          </div>
        </v-card>

        <v-row v-else>
          <!-- Left Column: Create Pin Panel -->
          <v-col cols="12" md="5" lg="4">
            <v-card variant="flat" rounded="xl" class="bg-surface border pa-5" style="position: sticky; top: 84px">
              <div class="d-flex align-center ga-2 mb-4">
                <v-avatar color="primary" variant="tonal" size="36" rounded="lg">
                  <v-icon icon="mdi-pin-outline" size="20" />
                </v-avatar>
                <span class="text-subtitle-1 font-weight-bold">Giao kiến thức mới</span>
              </div>

              <div class="d-flex flex-column ga-4">
                <v-btn-toggle
                  v-model="targetMode"
                  mandatory
                  color="primary"
                  rounded="lg"
                  density="comfortable"
                  @update:model-value="onTargetModeChange"
                >
                  <v-btn value="class" class="flex-grow-1" prepend-icon="mdi-account-group-outline">
                    Cả lớp
                  </v-btn>
                  <v-btn value="student" class="flex-grow-1" prepend-icon="mdi-account-outline">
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
                  density="comfortable"
                  hide-details
                  clearable
                />

                <v-autocomplete
                  v-model="form.kcId"
                  :items="kcs"
                  item-title="name"
                  item-value="id"
                  label="Chọn Knowledge Component (KC)"
                  variant="outlined"
                  rounded="lg"
                  density="comfortable"
                  hide-details
                  clearable
                />

                <v-text-field
                  v-model="form.dueDate"
                  label="Hạn hoàn thành (tùy chọn)"
                  type="date"
                  variant="outlined"
                  rounded="lg"
                  density="comfortable"
                  hide-details
                />

                <v-textarea
                  v-model="form.note"
                  label="Ghi chú cho học sinh"
                  placeholder="VD: Ôn kỹ phần này trước khi kiểm tra 15 phút"
                  variant="outlined"
                  rounded="lg"
                  density="comfortable"
                  rows="2"
                  hide-details
                />

                <v-btn
                  color="primary"
                  variant="flat"
                  rounded="lg"
                  size="large"
                  block
                  prepend-icon="mdi-pin"
                  :loading="saving"
                  :disabled="!form.kcId || (targetMode === 'student' && !form.studentId)"
                  @click="createPin"
                >
                  Ghim kiến thức
                </v-btn>
              </div>
            </v-card>
          </v-col>

          <!-- Right Column: Active Pins Board -->
          <v-col cols="12" md="7" lg="8">
            <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
              <div class="text-subtitle-1 font-weight-bold">
                Ghim đang hoạt động ({{ filteredPins.length }})
              </div>
              <v-chip-group v-model="pinFilter" mandatory color="primary">
                <v-chip value="all" size="small" variant="tonal">Tất cả</v-chip>
                <v-chip value="class" size="small" variant="tonal">Cả lớp</v-chip>
                <v-chip value="student" size="small" variant="tonal">Cá nhân</v-chip>
              </v-chip-group>
            </div>

            <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4 rounded" />

            <v-card
              v-if="!loading && filteredPins.length === 0"
              variant="flat"
              rounded="xl"
              class="bg-surface border pa-10 text-center"
            >
              <v-icon icon="mdi-pin-outline" size="44" color="medium-emphasis" class="mb-2" />
              <div class="text-subtitle-1 font-weight-medium">Chưa có ghim nào</div>
              <div class="text-body-2 text-medium-emphasis mt-1">
                Chọn kiến thức ở cột bên trái để ghim ưu tiên cho học sinh.
              </div>
            </v-card>

            <v-row v-else dense>
              <v-col v-for="p in filteredPins" :key="p.id" cols="12" sm="6">
                <v-card variant="flat" rounded="xl" class="bg-surface border pa-4 h-100 d-flex flex-column justify-space-between">
                  <div>
                    <div class="d-flex align-center justify-space-between ga-2 mb-2">
                      <v-chip
                        size="x-small"
                        :color="p.studentId ? 'secondary' : 'primary'"
                        variant="tonal"
                        :prepend-icon="p.studentId ? 'mdi-account' : 'mdi-account-group'"
                      >
                        {{ p.studentId ? studentNameById(p.studentId) : 'Cả lớp' }}
                      </v-chip>
                      <v-btn
                        icon="mdi-delete-outline"
                        size="x-small"
                        variant="text"
                        color="error"
                        @click="deletePin(p.id)"
                      />
                    </div>
                    <div class="text-subtitle-2 font-weight-bold mb-1">
                      {{ kcNameById(p.kcId) }}
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      {{ p.note || 'Không có ghi chú' }}
                    </div>
                  </div>

                  <div v-if="p.dueDate" class="mt-3 pt-2 border-t d-flex align-center ga-1 text-caption text-medium-emphasis">
                    <v-icon icon="mdi-calendar-clock" size="14" />
                    <span>Hạn: {{ String(p.dueDate).slice(0, 10) }}</span>
                  </div>
                </v-card>
              </v-col>
            </v-row>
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
    error.value = err?.response?.data?.message || 'Không thể tải dữ liệu.';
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
