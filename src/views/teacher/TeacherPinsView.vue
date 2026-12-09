<template>
  <v-layout class="min-vh-100 bg-grey-lighten-5">
    <AppHeader />
    <TeacherSidebar />

    <v-main>
      <v-container class="py-6 px-4 px-md-8" style="max-width: 1120px">
        <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
          <div>
            <h1 class="text-h5 font-weight-bold">Ghim lộ trình học tập</h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Giao kiến thức ưu tiên cho cả lớp chủ nhiệm hoặc từng học sinh
            </p>
          </div>
          <v-select
            v-model="selectedClassId"
            :items="classes"
            item-title="name"
            item-value="id"
            label="Chọn lớp"
            density="compact"
            variant="outlined"
            rounded="lg"
            hide-details
            style="min-width: 220px"
            @update:model-value="loadClassData"
          />
        </div>

        <v-alert v-if="error" type="error" variant="tonal" rounded="lg" class="mb-4" closable>
          {{ error }}
        </v-alert>

        <v-card v-if="!selectedClassId && !loading" variant="outlined" rounded="xl" class="pa-8 text-center bg-surface">
          <div class="text-subtitle-1 font-weight-medium">Chưa có lớp chủ nhiệm</div>
          <div class="text-body-2 text-medium-emphasis mt-1">
            Chỉ giáo viên chủ nhiệm hoặc Admin mới có thể ghim lộ trình cho lớp.
          </div>
        </v-card>

        <template v-else>
          <!-- Create Pin Form -->
          <v-card variant="outlined" rounded="xl" class="bg-surface pa-5 mb-5">
            <div class="text-subtitle-1 font-weight-bold mb-3">Tạo ghim mới</div>
            <v-row dense>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.kcId"
                  :items="kcs"
                  item-title="name"
                  item-value="id"
                  label="Chọn Knowledge Component (KC)"
                  variant="outlined"
                  rounded="lg"
                  density="comfortable"
                  hide-details
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.studentId"
                  :items="[{ id: null, fullName: 'Cả lớp' }, ...students]"
                  item-title="fullName"
                  item-value="id"
                  label="Đối tượng"
                  variant="outlined"
                  rounded="lg"
                  density="comfortable"
                  hide-details
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="form.dueDate"
                  label="Hạn hoàn thành (tùy chọn)"
                  type="date"
                  variant="outlined"
                  rounded="lg"
                  density="comfortable"
                  hide-details
                />
              </v-col>
              <v-col cols="12" sm="8">
                <v-text-field
                  v-model="form.note"
                  label="Ghi chú cho học sinh"
                  placeholder="VD: Ôn kỹ phần này trước khi kiểm tra 15 phút"
                  variant="outlined"
                  rounded="lg"
                  density="comfortable"
                  hide-details
                />
              </v-col>
            </v-row>
            <div class="d-flex justify-end mt-4">
              <v-btn
                color="primary"
                rounded="lg"
                prepend-icon="mdi-pin"
                :loading="saving"
                :disabled="!form.kcId"
                @click="createPin"
              >
                Ghim kiến thức
              </v-btn>
            </div>
          </v-card>

          <!-- Existing Pins -->
          <v-card variant="outlined" rounded="xl" class="bg-surface">
            <v-card-title class="text-subtitle-1 font-weight-bold">
              Danh sách ghim đang có ({{ pins.length }})
            </v-card-title>
            <v-divider />
            <v-progress-linear v-if="loading" indeterminate color="primary" />
            <v-list v-if="pins.length > 0" lines="two">
              <v-list-item v-for="p in pins" :key="p.id">
                <template #title>
                  <span class="font-weight-medium">{{ kcNameById(p.kcId) }}</span>
                  <v-chip size="x-small" class="ml-2" variant="tonal" color="primary">
                    {{ p.studentId ? studentNameById(p.studentId) : 'Cả lớp' }}
                  </v-chip>
                </template>
                <template #subtitle>
                  {{ p.note || 'Không có ghi chú' }}
                  {{ p.dueDate ? ` · Hạn: ${String(p.dueDate).slice(0, 10)}` : '' }}
                </template>
                <template #append>
                  <v-btn
                    icon="mdi-delete-outline"
                    size="small"
                    variant="text"
                    color="error"
                    @click="deletePin(p.id)"
                  />
                </template>
              </v-list-item>
            </v-list>
            <div v-else-if="!loading" class="pa-8 text-center text-body-2 text-medium-emphasis">
              Chưa có ghim nào cho lớp này.
            </div>
          </v-card>
        </template>
      </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { onMounted, ref } from 'vue';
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

const form = ref({
  kcId: null,
  studentId: null,
  dueDate: '',
  note: '',
});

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
    error.value = err?.message || 'Không thể tải dữ liệu lớp.';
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
      studentId: form.value.studentId || undefined,
      dueDate: form.value.dueDate || undefined,
      note: form.value.note || undefined,
    });
    form.value = { kcId: null, studentId: null, dueDate: '', note: '' };
    await loadClassData();
  } catch (err) {
    error.value = err?.message || 'Không thể tạo ghim.';
  } finally {
    saving.value = false;
  }
}

async function deletePin(id) {
  try {
    await kcService.deletePin(id);
    await loadClassData();
  } catch (err) {
    error.value = err?.message || 'Không thể xóa ghim.';
  }
}

onMounted(init);
</script>
