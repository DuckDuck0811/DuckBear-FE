<template>
  <v-layout class="min-vh-100 bg-grey-lighten-5">
    <AppHeader />
    <TeacherSidebar />

    <v-main>
      <v-container class="py-6 px-4 px-md-8" style="max-width: 1240px">
        <!-- Header -->
        <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-5">
          <div>
            <h1 class="text-h5 font-weight-bold text-high-emphasis mb-1">
              Quản lý kiến thức bài học (KC)
            </h1>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Quản lý danh mục kiến thức; gắn KC trực tiếp trong từng câu hỏi.
            </p>
          </div>
          <div class="d-flex ga-2">
            <v-btn
              color="primary"
              rounded="lg"
              prepend-icon="mdi-plus"
              @click="openCreate"
            >
              Thêm KC
            </v-btn>
          </div>
        </div>

        <!-- KPI Summary Strip -->
        <v-row dense class="mb-5">
          <v-col cols="12" sm="4">
            <v-card variant="outlined" rounded="xl" class="bg-surface pa-4 d-flex align-center ga-3">
              <v-avatar color="primary" variant="tonal" rounded="lg" size="44">
                <v-icon icon="mdi-tag-multiple-outline" />
              </v-avatar>
              <div>
                <div class="text-caption text-medium-emphasis">Tổng số KC</div>
                <div class="text-h6 font-weight-bold">{{ kcs.length }}</div>
              </div>
            </v-card>
          </v-col>
          <v-col cols="6" sm="4">
            <v-card variant="outlined" rounded="xl" class="bg-surface pa-4 d-flex align-center ga-3">
              <v-avatar color="success" variant="tonal" rounded="lg" size="44">
                <v-icon icon="mdi-check-circle-outline" />
              </v-avatar>
              <div>
                <div class="text-caption text-medium-emphasis">Đang hoạt động</div>
                <div class="text-h6 font-weight-bold">{{ activeCount }}</div>
              </div>
            </v-card>
          </v-col>
          <v-col cols="6" sm="4">
            <v-card variant="outlined" rounded="xl" class="bg-surface pa-4 d-flex align-center ga-3">
              <v-avatar color="info" variant="tonal" rounded="lg" size="44">
                <v-icon icon="mdi-book-education-outline" />
              </v-avatar>
              <div>
                <div class="text-caption text-medium-emphasis">Nhóm Môn / Khối</div>
                <div class="text-h6 font-weight-bold">{{ groupedKcs.length }}</div>
              </div>
            </v-card>
          </v-col>
        </v-row>

        <v-alert v-if="error" type="error" variant="tonal" rounded="lg" class="mb-4" closable>
          {{ error }}
        </v-alert>

        <!-- Filter & View Toggle Bar -->
        <v-card variant="outlined" rounded="xl" class="bg-surface mb-5 pa-3">
          <v-row dense align="center">
            <v-col cols="12" sm="5" md="4">
              <v-text-field
                v-model="search"
                placeholder="Tìm theo mã hoặc tên kiến thức..."
                prepend-inner-icon="mdi-magnify"
                density="compact"
                variant="outlined"
                rounded="lg"
                hide-details
                clearable
              />
            </v-col>
            <v-col cols="6" sm="3" md="3">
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
            <v-col cols="6" sm="4" md="3">
              <v-select
                v-model="filterStatus"
                :items="[
                  { title: 'Hoạt động', value: 'active' },
                  { title: 'Đang ẩn', value: 'inactive' },
                ]"
                label="Trạng thái"
                density="compact"
                variant="outlined"
                rounded="lg"
                hide-details
                clearable
              />
            </v-col>
            <v-col cols="12" md="2" class="d-flex justify-end">
              <v-btn-toggle v-model="viewMode" mandatory color="primary" density="compact" rounded="lg">
                <v-btn value="cards" icon="mdi-view-grid-outline" title="Dạng thẻ nhóm" />
                <v-btn value="table" icon="mdi-table" title="Dạng bảng" />
              </v-btn-toggle>
            </v-col>
          </v-row>
        </v-card>

        <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4 rounded" />

        <v-card
          v-if="!loading && filteredKcs.length === 0"
          variant="outlined"
          rounded="xl"
          class="bg-surface pa-10 text-center"
        >
          <v-icon icon="mdi-tag-off-outline" size="48" color="medium-emphasis" class="mb-2" />
          <div class="text-subtitle-1 font-weight-medium">Không có Knowledge Component nào phù hợp</div>
        </v-card>

        <!-- Grouped Card View -->
        <template v-else-if="viewMode === 'cards'">
          <div v-for="group in groupedKcs" :key="group.label" class="mb-6">
            <div class="d-flex align-center ga-2 mb-3">
              <v-icon icon="mdi-folder-outline" size="18" color="primary" />
              <span class="text-subtitle-1 font-weight-bold">{{ group.label }}</span>
              <v-chip size="x-small" variant="tonal" color="primary">{{ group.items.length }}</v-chip>
            </div>
            <v-row>
              <v-col v-for="kc in group.items" :key="kc.id" cols="12" sm="6" lg="4">
                <v-card variant="outlined" rounded="xl" class="bg-surface h-100 d-flex flex-column justify-space-between pa-4">
                  <div>
                    <div class="d-flex align-center justify-space-between ga-2 mb-2">
                      <v-chip size="x-small" variant="tonal" color="primary" class="font-weight-medium">
                        {{ kc.code }}
                      </v-chip>
                      <v-switch
                        :model-value="kc.isActive"
                        color="success"
                        density="compact"
                        hide-details
                        inset
                        @update:model-value="toggleActive(kc, $event)"
                      />
                    </div>
                    <div class="text-subtitle-2 font-weight-bold mb-1">{{ kc.name }}</div>
                    <div v-if="kc.description" class="text-caption text-medium-emphasis">
                      {{ kc.description }}
                    </div>
                  </div>

                  <div class="d-flex align-center justify-end ga-1 mt-3 pt-2 border-t">
                    <v-btn
                      size="small"
                      variant="text"
                      color="primary"
                      prepend-icon="mdi-book-multiple-outline"
                      @click="openCurriculumDialog(kc)"
                    >
                      Giáo trình
                    </v-btn>
                    <v-btn
                      size="small"
                      variant="text"
                      color="primary"
                      prepend-icon="mdi-pencil-outline"
                      @click="openEdit(kc)"
                    >
                      Sửa
                    </v-btn>
                    <v-btn
                      size="small"
                      variant="text"
                      color="error"
                      prepend-icon="mdi-delete-outline"
                      @click="confirmDelete(kc)"
                    >
                      Xóa
                    </v-btn>
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </template>

        <!-- Table View -->
        <v-card v-else variant="outlined" rounded="xl" class="bg-surface overflow-hidden">
          <v-table density="comfortable" hover>
            <thead class="bg-grey-lighten-4">
              <tr>
                <th class="text-caption font-weight-bold text-uppercase text-no-wrap">Mã KC</th>
                <th class="text-caption font-weight-bold text-uppercase text-no-wrap">Tên kiến thức</th>
                <th class="text-caption font-weight-bold text-uppercase text-no-wrap">Môn / Khối</th>
                <th class="text-caption font-weight-bold text-uppercase text-no-wrap">Hoạt động</th>
                <th class="text-caption font-weight-bold text-uppercase text-no-wrap text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="kc in filteredKcs" :key="kc.id">
                <td style="width: 200px">
                  <v-chip size="small" variant="tonal" color="primary" class="font-weight-medium">
                    {{ kc.code }}
                  </v-chip>
                </td>
                <td class="py-3">
                  <div class="font-weight-medium text-body-2">{{ kc.name }}</div>
                  <div v-if="kc.description" class="text-caption text-medium-emphasis mt-0.5">
                    {{ kc.description }}
                  </div>
                </td>
                <td style="width: 150px">
                  <span class="text-body-2">{{ kc.subject || '—' }}</span>
                  <span v-if="kc.gradeLevel" class="text-caption text-medium-emphasis">
                    · Lớp {{ kc.gradeLevel }}
                  </span>
                </td>
                <td class="text-no-wrap">
                  <v-switch
                    :model-value="kc.isActive"
                    color="success"
                    density="compact"
                    hide-details
                    inset
                    @update:model-value="toggleActive(kc, $event)"
                  />
                </td>
                <td class="text-right text-no-wrap">
                  <div class="d-inline-flex align-center ga-1 flex-nowrap">
                    <v-btn icon="mdi-book-multiple-outline" size="small" variant="text" color="primary" title="Gắn bài giáo trình" @click="openCurriculumDialog(kc)" />
                    <v-btn icon="mdi-pencil-outline" size="small" variant="text" color="primary" @click="openEdit(kc)" />
                    <v-btn icon="mdi-delete-outline" size="small" variant="text" color="error" @click="confirmDelete(kc)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-container>
    </v-main>

    <!-- Create / Edit Dialog -->
    <v-dialog v-model="formDialog" max-width="560" persistent>
      <v-card rounded="xl">
        <v-card-title class="d-flex align-center justify-space-between px-6 pt-5 pb-3">
          <span class="text-h6 font-weight-bold">
            {{ editingId ? 'Cập nhật Knowledge Component' : 'Thêm Knowledge Component' }}
          </span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="formDialog = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="px-6 py-5 d-flex flex-column ga-4">
          <v-text-field
            v-model="form.code"
            label="Mã KC"
            placeholder="VD: MATH1-CONG-10"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            hide-details="auto"
          />
          <v-text-field
            v-model="form.name"
            label="Tên kiến thức"
            placeholder="VD: Phép cộng trong phạm vi 10"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            hide-details="auto"
          />
          <v-textarea
            v-model="form.description"
            label="Mô tả ngắn"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            rows="2"
            hide-details="auto"
          />
          <v-row dense>
            <v-col cols="6">
              <v-text-field
                v-model="form.subject"
                label="Môn học"
                variant="outlined"
                rounded="lg"
                density="comfortable"
                hide-details
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="form.gradeLevel"
                label="Khối lớp"
                type="number"
                variant="outlined"
                rounded="lg"
                density="comfortable"
                hide-details
              />
            </v-col>
          </v-row>
          <v-switch
            v-model="form.isActive"
            label="Kích hoạt (hiển thị để giáo viên chọn)"
            color="primary"
            hide-details
          />
        </v-card-text>
        <v-divider />
        <v-card-actions class="px-6 py-4">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="formDialog = false">Hủy</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" :loading="saving" @click="saveKc">
            {{ editingId ? 'Lưu thay đổi' : 'Tạo KC' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="curriculumDialog" max-width="760" persistent>
      <v-card rounded="xl">
        <v-card-title class="d-flex align-center justify-space-between px-6 pt-5 pb-3">
          <div>
            <div class="text-h6 font-weight-bold">Gắn bài học giáo trình</div>
            <div class="text-body-2 text-medium-emphasis mt-1">{{ curriculumKc?.name }}</div>
          </div>
          <v-btn icon="mdi-close" variant="text" size="small" @click="curriculumDialog = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="px-6 py-5">
          <p class="text-body-2 text-medium-emphasis mb-4">
            Chọn bài trực tiếp từ sách và chương. Các bài đã chọn sẽ được lưu thành liên kết dữ liệu với KC này.
          </p>
          <v-progress-linear v-if="curriculumLoading" indeterminate color="primary" class="mb-4 rounded" />
          <v-alert v-if="curriculumError" type="error" variant="tonal" rounded="lg" class="mb-4">
            {{ curriculumError }}
          </v-alert>
          <v-select
            v-model="selectedCurriculumLessonIds"
            :items="curriculumLessonOptions"
            item-title="label"
            item-value="id"
            label="Bài học trong giáo trình"
            hint="Có thể chọn nhiều bài thuộc cùng một năng lực."
            persistent-hint
            multiple
            chips
            closable-chips
            variant="outlined"
            rounded="lg"
            :disabled="curriculumLoading"
            no-data-text="Không tìm thấy bài học trong giáo trình có thể truy cập."
          />
        </v-card-text>
        <v-divider />
        <v-card-actions class="px-6 py-4">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="curriculumDialog = false">Hủy</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" :loading="curriculumSaving" :disabled="curriculumLoading" @click="saveCurriculumLinks">
            Lưu liên kết
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirm Dialog -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card rounded="xl">
        <v-card-title class="px-6 pt-5 text-h6 font-weight-bold">Xác nhận xóa KC</v-card-title>
        <v-card-text class="px-6 py-3 text-body-2">
          Bạn có chắc muốn xóa <strong>{{ deletingKc?.name }}</strong> ({{ deletingKc?.code }})?
        </v-card-text>
        <v-card-actions class="px-6 pb-4">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="deleteDialog = false">Hủy</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" :loading="deleting" @click="executeDelete">
            Xóa
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import AppHeader from '../../components/shared/AppHeader.vue';
import TeacherSidebar from '../../components/shared/TeacherSidebar.vue';
import api from '../../services/api';
import { kcService } from '../../services/kc.service';

const kcs = ref([]);
const loading = ref(false);
const error = ref('');

const viewMode = ref('cards');
const search = ref('');
const filterSubject = ref(null);
const filterStatus = ref(null);

const activeCount = computed(() => kcs.value.filter((k) => k.isActive).length);

const subjectOptions = computed(() => {
  const set = new Set(kcs.value.map((k) => k.subject).filter(Boolean));
  return [...set];
});

const filteredKcs = computed(() => {
  const q = search.value.trim().toLowerCase();
  return kcs.value.filter((kc) => {
    if (q && !`${kc.code} ${kc.name} ${kc.description || ''}`.toLowerCase().includes(q)) {
      return false;
    }
    if (filterSubject.value && kc.subject !== filterSubject.value) return false;
    if (filterStatus.value === 'active' && !kc.isActive) return false;
    if (filterStatus.value === 'inactive' && kc.isActive) return false;
    return true;
  });
});

const groupedKcs = computed(() => {
  const map = new Map();
  for (const kc of filteredKcs.value) {
    const label = `${kc.subject || 'Khác'}${kc.gradeLevel ? ` · Lớp ${kc.gradeLevel}` : ''}`;
    const list = map.get(label) ?? [];
    list.push(kc);
    map.set(label, list);
  }
  return [...map.entries()].map(([label, items]) => ({ label, items }));
});

const formDialog = ref(false);
const saving = ref(false);
const editingId = ref(null);
const form = ref({
  code: '',
  name: '',
  description: '',
  subject: 'Toán',
  gradeLevel: 1,
  isActive: true,
});

const deleteDialog = ref(false);
const deleting = ref(false);
const deletingKc = ref(null);
const curriculumDialog = ref(false);
const curriculumLoading = ref(false);
const curriculumSaving = ref(false);
const curriculumError = ref('');
const curriculumKc = ref(null);
const curriculumLessonOptions = ref([]);
const selectedCurriculumLessonIds = ref([]);

async function openCurriculumDialog(kc) {
  curriculumKc.value = kc;
  curriculumDialog.value = true;
  curriculumLoading.value = true;
  curriculumError.value = '';
  curriculumLessonOptions.value = [];
  selectedCurriculumLessonIds.value = [];
  try {
    const [books, linkedLessons] = await Promise.all([
      api('/books'),
      kcService.listKcLessons(kc.id),
    ]);
    const details = await Promise.all(
      (Array.isArray(books) ? books : []).map((book) => api(`/books/${book.id}`).catch(() => null)),
    );
    curriculumLessonOptions.value = details
      .filter(Boolean)
      .flatMap((book) => (book.chapters || []).flatMap((chapter) =>
        (chapter.lessons || []).map((lesson) => ({
          id: lesson.id,
          label: [book.title, chapter.title, lesson.title].filter(Boolean).join(' · '),
        })),
      ));
    selectedCurriculumLessonIds.value = (Array.isArray(linkedLessons) ? linkedLessons : [])
      .map((link) => link.lessonId);
  } catch (err) {
    curriculumError.value = err?.message || 'Không tải được danh sách giáo trình.';
  } finally {
    curriculumLoading.value = false;
  }
}

async function saveCurriculumLinks() {
  if (!curriculumKc.value) return;
  curriculumSaving.value = true;
  curriculumError.value = '';
  try {
    await kcService.setKcLessons(curriculumKc.value.id, selectedCurriculumLessonIds.value);
    curriculumDialog.value = false;
  } catch (err) {
    curriculumError.value = err?.message || 'Không lưu được liên kết giáo trình.';
  } finally {
    curriculumSaving.value = false;
  }
}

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

async function toggleActive(kc, value) {
  try {
    await kcService.updateKc(kc.id, { isActive: Boolean(value) });
    kc.isActive = Boolean(value);
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể cập nhật trạng thái KC.';
  }
}

function openCreate() {
  editingId.value = null;
  form.value = { code: '', name: '', description: '', subject: 'Toán', gradeLevel: 1, isActive: true };
  formDialog.value = true;
}

function openEdit(kc) {
  editingId.value = kc.id;
  form.value = {
    code: kc.code,
    name: kc.name,
    description: kc.description || '',
    subject: kc.subject || '',
    gradeLevel: kc.gradeLevel || 1,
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

function confirmDelete(kc) {
  deletingKc.value = kc;
  deleteDialog.value = true;
}

async function executeDelete() {
  if (!deletingKc.value) return;
  deleting.value = true;
  try {
    await kcService.deleteKc(deletingKc.value.id);
    deleteDialog.value = false;
    await loadKcs();
  } catch (err) {
    error.value = err?.response?.data?.message || 'Không thể xóa KC.';
  } finally {
    deleting.value = false;
  }
}

onMounted(loadKcs);
</script>
