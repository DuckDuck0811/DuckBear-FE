<template>
  <v-container class="py-4 py-md-6" fluid>
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Quản lý Knowledge Component (KC)</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Danh mục kiến thức chuẩn và gắn kiến thức cho bài học / câu hỏi
        </p>
      </div>
      <div class="d-flex ga-2">
        <v-btn variant="tonal" prepend-icon="mdi-link-variant" @click="attachDialog = true">
          Gắn KC
        </v-btn>
        <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreate">
          Thêm KC
        </v-btn>
      </div>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable>
      {{ error }}
    </v-alert>

    <v-card variant="outlined">
      <v-progress-linear v-if="loading" indeterminate color="primary" />
      <v-table v-if="kcs.length > 0" density="comfortable">
        <thead>
          <tr>
            <th>Mã KC</th>
            <th>Tên kiến thức</th>
            <th>Môn / Khối</th>
            <th>Trạng thái</th>
            <th class="text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="kc in kcs" :key="kc.id">
            <td class="font-weight-medium">{{ kc.code }}</td>
            <td>
              <div>{{ kc.name }}</div>
              <div v-if="kc.description" class="text-caption text-medium-emphasis">
                {{ kc.description }}
              </div>
            </td>
            <td>{{ kc.subject || '—' }}{{ kc.gradeLevel ? ` · Lớp ${kc.gradeLevel}` : '' }}</td>
            <td>
              <v-chip size="x-small" :color="kc.isActive ? 'success' : 'grey'" variant="tonal">
                {{ kc.isActive ? 'Hoạt động' : 'Ẩn' }}
              </v-chip>
            </td>
            <td class="text-right">
              <v-btn icon="mdi-pencil" size="small" variant="text" @click="openEdit(kc)" />
              <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click="removeKc(kc.id)" />
            </td>
          </tr>
        </tbody>
      </v-table>
      <div v-else-if="!loading" class="pa-8 text-center text-body-2 text-medium-emphasis">
        Chưa có Knowledge Component nào.
      </div>
    </v-card>

    <!-- Create/Edit Dialog -->
    <v-dialog v-model="formDialog" max-width="520">
      <v-card>
        <v-card-title>{{ editingId ? 'Cập nhật KC' : 'Thêm KC mới' }}</v-card-title>
        <v-card-text class="d-flex flex-column ga-3">
          <v-text-field v-model="form.code" label="Mã KC" variant="outlined" density="compact" />
          <v-text-field v-model="form.name" label="Tên kiến thức" variant="outlined" density="compact" />
          <v-textarea v-model="form.description" label="Mô tả" variant="outlined" density="compact" rows="2" />
          <v-row>
            <v-col cols="6">
              <v-text-field v-model="form.subject" label="Môn học" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="form.gradeLevel"
                label="Khối lớp"
                type="number"
                variant="outlined"
                density="compact"
              />
            </v-col>
          </v-row>
          <v-switch v-model="form.isActive" label="Đang hoạt động" color="primary" hide-details />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="formDialog = false">Hủy</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveKc">Lưu</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Attach Dialog -->
    <v-dialog v-model="attachDialog" max-width="520">
      <v-card>
        <v-card-title>Gắn KC vào Bài học / Câu hỏi</v-card-title>
        <v-card-text class="d-flex flex-column ga-3">
          <v-btn-toggle v-model="attachTargetType" mandatory color="primary" density="compact">
            <v-btn value="lesson">Bài học</v-btn>
            <v-btn value="question">Câu hỏi</v-btn>
          </v-btn-toggle>
          <v-text-field
            v-model.number="attachTargetId"
            :label="attachTargetType === 'lesson' ? 'Lesson ID' : 'Question ID'"
            type="number"
            variant="outlined"
            density="compact"
          />
          <v-select
            v-model="attachKcIds"
            :items="kcs.filter((k) => k.isActive)"
            item-title="name"
            item-value="id"
            label="Chọn các KC"
            multiple
            chips
            variant="outlined"
            density="compact"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="attachDialog = false">Đóng</v-btn>
          <v-btn color="primary" :loading="attaching" @click="submitAttach">Lưu gắn KC</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { kcService } from '../../services/kc.service';

const kcs = ref([]);
const loading = ref(false);
const error = ref('');

const formDialog = ref(false);
const saving = ref(false);
const editingId = ref(null);
const form = ref({
  code: '',
  name: '',
  description: '',
  subject: 'Toán',
  gradeLevel: 9,
  isActive: true,
});

const attachDialog = ref(false);
const attaching = ref(false);
const attachTargetType = ref('lesson');
const attachTargetId = ref(null);
const attachKcIds = ref([]);

async function loadKcs() {
  loading.value = true;
  error.value = '';
  try {
    kcs.value = await kcService.listKcs({ includeInactive: true });
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể tải danh sách KC.';
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  form.value = { code: '', name: '', description: '', subject: 'Toán', gradeLevel: 9, isActive: true };
  formDialog.value = true;
}

function openEdit(kc) {
  editingId.value = kc.id;
  form.value = {
    code: kc.code,
    name: kc.name,
    description: kc.description || '',
    subject: kc.subject || '',
    gradeLevel: kc.gradeLevel || 9,
    isActive: kc.isActive,
  };
  formDialog.value = true;
}

async function saveKc() {
  saving.value = true;
  error.value = '';
  try {
    if (editingId.value) {
      await kcService.updateKc(editingId.value, form.value);
    } else {
      await kcService.createKc(form.value);
    }
    formDialog.value = false;
    await loadKcs();
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể lưu KC.';
  } finally {
    saving.value = false;
  }
}

async function removeKc(id) {
  try {
    await kcService.deleteKc(id);
    await loadKcs();
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể xóa KC.';
  }
}

async function submitAttach() {
  if (!attachTargetId.value) return;
  attaching.value = true;
  error.value = '';
  try {
    const payload = attachKcIds.value.map((kcId) => ({ kcId }));
    if (attachTargetType.value === 'lesson') {
      await kcService.attachToLesson(attachTargetId.value, payload);
    } else {
      await kcService.attachToQuestion(attachTargetId.value, payload);
    }
    attachDialog.value = false;
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể gắn KC.';
  } finally {
    attaching.value = false;
  }
}

onMounted(loadKcs);
</script>
