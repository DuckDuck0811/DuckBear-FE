<template>
  <v-layout class="min-vh-100 bg-shub-light">
    <AppHeader />
    <TeacherSidebar />

    <v-main class="bg-shub-light">
      <v-container class="py-4 py-md-6" fluid>
        <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
          <div>
            <h1 class="text-h5 font-weight-bold">Quản lý kiến thức bài học</h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Tạo các kiến thức cần theo dõi rồi gắn chúng vào bài học hoặc câu hỏi. Mã KC được tạo tự động; ID hệ thống tự tăng.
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
                <th>Mã kiến thức (tự tạo)</th>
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
        <v-dialog v-model="formDialog" max-width="600">
          <v-card class="kc-form-card" rounded="xl">
            <div class="kc-form-header">
              <v-avatar color="primary" variant="tonal" rounded="lg" size="44">
                <v-icon icon="mdi-brain" />
              </v-avatar>
              <div class="kc-form-copy">
                <h2 class="text-h6 font-weight-bold">
                  {{ editingId ? 'Cập nhật kiến thức' : 'Thêm kiến thức mới' }}
                </h2>
                <p class="text-body-2 text-medium-emphasis mb-0">
                  Khai báo kiến thức hoặc kỹ năng cần theo dõi ở bài học.
                </p>
              </div>
              <v-btn
                icon="mdi-close"
                variant="text"
                aria-label="Đóng biểu mẫu"
                @click="formDialog = false"
              />
            </div>
            <v-divider />

            <v-form ref="formRef" @submit.prevent="saveKc">
              <v-card-text class="kc-form-fields">
                <v-alert
                  v-if="formError"
                  type="error"
                  variant="tonal"
                  density="compact"
                  class="mb-1"
                >
                  {{ formError }}
                </v-alert>
                <v-text-field
                  v-model="form.name"
                  label="Tên kiến thức"
                  placeholder="Ví dụ: Phép cộng trong phạm vi 100"
                  variant="outlined"
                  density="comfortable"
                  :rules="[requiredNameRule]"
                  hide-details="auto"
                  autofocus
                />
                <template v-if="!editingId">
                  <v-autocomplete
                    v-model="selectedBookId"
                    :items="books"
                    item-title="title"
                    item-value="id"
                    label="Chọn giáo trình"
                    placeholder="Tìm và chọn giáo trình"
                    variant="outlined"
                    density="comfortable"
                    :loading="booksLoading"
                    :rules="[requiredSelectionRule]"
                    hide-details="auto"
                    no-data-text="Bạn chưa có giáo trình nào để chọn."
                    @update:model-value="loadBookLessons"
                  />
                  <v-autocomplete
                    v-model="selectedLessonId"
                    :items="availableLessons"
                    item-title="label"
                    item-value="id"
                    label="Chọn bài học để liên kết"
                    placeholder="Chọn giáo trình trước"
                    variant="outlined"
                    density="comfortable"
                    :loading="lessonsLoading"
                    :disabled="!selectedBookId || lessonsLoading"
                    :rules="[requiredSelectionRule]"
                    hide-details="auto"
                    no-data-text="Giáo trình này chưa có bài học."
                  />
                </template>
                <v-textarea
                  v-model="form.description"
                  label="Mô tả"
                  placeholder="Mô tả ngắn học sinh cần hiểu hoặc thực hiện được"
                  variant="outlined"
                  density="comfortable"
                  rows="3"
                  auto-grow
                  hide-details="auto"
                />
                <v-row v-if="editingId" class="kc-form-classification" dense>
                  <v-col cols="12" sm="7">
                    <v-text-field
                      v-model="form.subject"
                      label="Môn học"
                      placeholder="Ví dụ: Toán"
                      variant="outlined"
                      density="comfortable"
                      hide-details="auto"
                    />
                  </v-col>
                  <v-col cols="12" sm="5">
                    <v-text-field
                      v-model.number="form.gradeLevel"
                      label="Khối lớp"
                      type="number"
                      min="1"
                      max="12"
                      variant="outlined"
                      density="comfortable"
                      hide-details="auto"
                    />
                  </v-col>
                </v-row>
                <v-alert
                  class="kc-code-note"
                  type="info"
                  variant="tonal"
                  density="compact"
                  prepend-icon="mdi-auto-fix"
                >
                  {{ editingId
                    ? 'Mã KC hiện tại được giữ nguyên khi cập nhật.'
                    : 'ID và mã KC sẽ được hệ thống tự tạo khi lưu.' }}
                </v-alert>
                <div class="kc-status-row">
                  <div>
                    <div class="text-body-2 font-weight-bold">Đang hoạt động</div>
                    <p class="text-caption text-medium-emphasis mb-0">
                      KC đang hoạt động mới dùng được để gắn vào bài học và câu hỏi.
                    </p>
                  </div>
                  <v-switch
                    v-model="form.isActive"
                    color="primary"
                    hide-details
                    inset
                    :aria-label="'Bật hoặc tắt trạng thái kiến thức'"
                  />
                </div>
              </v-card-text>
              <v-divider />
              <v-card-actions class="kc-form-actions">
                <v-spacer />
                <v-btn variant="text" :disabled="saving" @click="formDialog = false">
                  Hủy
                </v-btn>
                <v-btn color="primary" type="submit" :loading="saving">
                  {{ editingId ? 'Lưu thay đổi' : 'Tạo kiến thức' }}
                </v-btn>
              </v-card-actions>
            </v-form>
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
    </v-main>
  </v-layout>
</template>

<script setup>
import { nextTick, onMounted, ref } from 'vue';
import AppHeader from '../../components/shared/AppHeader.vue';
import TeacherSidebar from '../../components/shared/TeacherSidebar.vue';
import { kcService } from '../../services/kc.service';
import api from '../../services/api';

const kcs = ref([]);
const loading = ref(false);
const error = ref('');

const formDialog = ref(false);
const formRef = ref(null);
const formError = ref('');
const saving = ref(false);
const editingId = ref(null);
const form = ref({
  name: '',
  description: '',
  subject: 'Toán',
  gradeLevel: 9,
  isActive: true,
});
const requiredNameRule = (value) =>
  Boolean(String(value ?? '').trim()) || 'Vui lòng nhập tên kiến thức.';
const requiredSelectionRule = (value) => Boolean(value) || 'Vui lòng chọn mục này.';
const books = ref([]);
const booksLoading = ref(false);
const bookDetails = ref({});
const lessonsLoading = ref(false);
const selectedBookId = ref(null);
const selectedLessonId = ref(null);
const availableLessons = ref([]);
const pendingCreatedKc = ref(null);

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

async function loadBooks() {
  booksLoading.value = true;
  try {
    const data = await api.get('/books');
    books.value = Array.isArray(data) ? data : [];
  } catch (err) {
    error.value = err?.message || 'Không thể tải danh sách giáo trình.';
  } finally {
    booksLoading.value = false;
  }
}

async function loadBookLessons(bookId) {
  selectedLessonId.value = null;
  availableLessons.value = [];
  if (!bookId) return;
  lessonsLoading.value = true;
  try {
    let detail = bookDetails.value[bookId];
    if (!detail) {
      detail = await api.get(`/books/${bookId}`);
      bookDetails.value = { ...bookDetails.value, [bookId]: detail };
    }
    if (Number(selectedBookId.value) !== Number(bookId)) return;
    availableLessons.value = (detail?.chapters || []).flatMap((chapter) =>
      (chapter.lessons || []).map((lesson) => ({
        id: lesson.id,
        label: `${chapter.title} · ${lesson.title}`,
      })),
    );
  } catch (err) {
    formError.value = err?.message || 'Không thể tải bài học của giáo trình.';
  } finally {
    lessonsLoading.value = false;
  }
}

async function openCreate() {
  editingId.value = null;
  form.value = { name: '', description: '', subject: 'Toán', gradeLevel: 9, isActive: true };
  selectedBookId.value = null;
  selectedLessonId.value = null;
  availableLessons.value = [];
  pendingCreatedKc.value = null;
  formError.value = '';
  formDialog.value = true;
  await nextTick();
  formRef.value?.resetValidation();
}

async function openEdit(kc) {
  editingId.value = kc.id;
  form.value = {
    name: kc.name,
    description: kc.description || '',
    subject: kc.subject || '',
    gradeLevel: kc.gradeLevel || 9,
    isActive: kc.isActive,
  };
  formError.value = '';
  formDialog.value = true;
  await nextTick();
  formRef.value?.resetValidation();
}

async function saveKc() {
  const validation = await formRef.value?.validate();
  if (validation && !validation.valid) return;
  saving.value = true;
  formError.value = '';
  try {
    if (editingId.value) {
      await kcService.updateKc(editingId.value, form.value);
    } else {
      const selectedBook = books.value.find((book) => Number(book.id) === Number(selectedBookId.value));
      if (!selectedBook || !selectedLessonId.value) {
        formError.value = 'Vui lòng chọn giáo trình và bài học cần liên kết.';
        return;
      }
      if (!pendingCreatedKc.value) {
        pendingCreatedKc.value = await kcService.createKc({
          ...form.value,
          subject: selectedBook.subject || '',
          gradeLevel: selectedBook.gradeLevel,
        });
      }
      await kcService.attachToLesson(selectedLessonId.value, [{ kcId: pendingCreatedKc.value.id }]);
    }
    formDialog.value = false;
    await loadKcs();
  } catch (err) {
    formError.value = pendingCreatedKc.value
      ? `KC đã được tạo nhưng chưa liên kết được. Thử lưu lại để hoàn tất. ${err?.message || ''}`
      : err?.message || 'Không thể lưu kiến thức.';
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

onMounted(() => Promise.all([loadKcs(), loadBooks()]));
</script>

<style scoped>
.kc-form-card {
  overflow: hidden;
  border: 1px solid #e5edf6;
  box-shadow: 0 24px 64px rgba(24, 47, 78, 0.18);
}

.kc-form-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 22px 24px;
}

.kc-form-copy {
  min-width: 0;
  flex: 1;
}

.kc-form-copy h2 {
  margin: 0 0 3px;
}

.kc-form-fields {
  display: grid;
  gap: 18px;
  padding: 24px;
}

.kc-form-classification {
  margin-top: -6px;
}

.kc-code-note {
  margin-top: -4px;
}

.kc-status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid #e5edf6;
  border-radius: 14px;
  background: #f8fafc;
}

.kc-form-actions {
  gap: 8px;
  padding: 16px 24px;
}

@media (max-width: 599.98px) {
  .kc-form-header {
    align-items: flex-start;
    gap: 10px;
    padding: 18px 18px 14px;
  }

  .kc-form-fields {
    gap: 14px;
    padding: 18px;
  }

  .kc-form-actions {
    padding: 12px 18px;
  }
}
</style>
