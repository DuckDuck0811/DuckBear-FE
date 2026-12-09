<template>
  <v-layout class="qb-shell min-vh-100 bg-grey-lighten-5">
    <AppHeader />
    <TeacherSidebar />

    <v-main>
      <v-container fluid class="pa-0 qb-workspace">
        <div class="d-flex qb-split">
          <!-- Left Curriculum Tree (Desktop) -->
          <aside class="qb-sidebar d-none d-md-flex flex-column border-e bg-surface">
            <div class="pa-3 border-b">
              <div class="d-flex align-center justify-space-between mb-2">
                <span class="text-subtitle-2 font-weight-bold text-primary">
                  Giáo trình & Bài học
                </span>
                <v-chip size="x-small" variant="tonal" color="primary">
                  {{ books.length }} sách
                </v-chip>
              </div>
              <v-text-field
                v-model="treeSearch"
                placeholder="Tìm sách, chương, bài..."
                prepend-inner-icon="mdi-magnify"
                density="compact"
                variant="outlined"
                hide-details
                clearable
              />
            </div>

            <div class="qb-tree-scroll flex-grow-1 overflow-y-auto pa-2">
              <v-progress-linear v-if="loadingBooks" indeterminate color="primary" class="mb-2" />

              <v-alert v-if="errorMessage" type="error" variant="tonal" density="compact" class="ma-1">
                {{ errorMessage }}
              </v-alert>

              <div v-else-if="filteredBooks.length === 0" class="pa-4 text-center text-caption text-medium-emphasis">
                Không tìm thấy sách hoặc bài học phù hợp.
              </div>

              <v-list v-else density="compact" nav class="pa-0">
                <v-list-group
                  v-for="book in filteredBooks"
                  :key="book.id"
                  :value="`book-${book.id}`"
                >
                  <template #activator="{ props }">
                    <v-list-item
                      v-bind="props"
                      prepend-icon="mdi-book-open-variant"
                      :title="book.title"
                      :subtitle="`${book.subject || 'Môn'} · Lớp ${book.gradeLevel}`"
                      @click="ensureBookLoaded(book.id)"
                    />
                  </template>

                  <template v-if="bookDetails[book.id]">
                    <div
                      v-for="chapter in bookDetails[book.id].chapters"
                      :key="chapter.id"
                      class="pl-3"
                    >
                      <div class="text-caption font-weight-bold text-medium-emphasis px-3 py-1">
                        {{ chapter.title }}
                      </div>
                      <v-list-item
                        v-for="lesson in chapter.lessons"
                        :key="lesson.id"
                        :active="selectedLessonId === lesson.id"
                        active-color="primary"
                        rounded="lg"
                        class="mb-1"
                        @click="selectLesson(book, chapter, lesson)"
                      >
                        <template #title>
                          <span class="text-body-2">{{ lesson.title }}</span>
                        </template>
                        <template #append>
                          <v-chip
                            v-if="lesson._count?.questions !== undefined"
                            size="x-small"
                            variant="tonal"
                          >
                            {{ lesson._count.questions }}
                          </v-chip>
                        </template>
                      </v-list-item>
                    </div>
                  </template>
                  <v-progress-linear v-else indeterminate color="primary" class="mx-4 my-2" />
                </v-list-group>
              </v-list>
            </div>
          </aside>

          <!-- Mobile Drawer -->
          <v-navigation-drawer v-model="drawerOpen" temporary width="300" class="d-md-none">
            <div class="pa-3 border-b d-flex align-center justify-space-between">
              <span class="text-subtitle-2 font-weight-bold">Chọn bài học</span>
              <v-btn icon="mdi-close" variant="text" size="small" @click="drawerOpen = false" />
            </div>
            <div class="pa-2">
              <v-text-field
                v-model="treeSearch"
                placeholder="Tìm bài học..."
                prepend-inner-icon="mdi-magnify"
                density="compact"
                variant="outlined"
                hide-details
                class="mb-2"
              />
              <v-list density="compact" nav>
                <v-list-group v-for="book in filteredBooks" :key="book.id" :value="`m-book-${book.id}`">
                  <template #activator="{ props }">
                    <v-list-item
                      v-bind="props"
                      :title="book.title"
                      @click="ensureBookLoaded(book.id)"
                    />
                  </template>
                  <template v-if="bookDetails[book.id]">
                    <template v-for="chapter in bookDetails[book.id].chapters" :key="chapter.id">
                      <v-list-item
                        v-for="lesson in chapter.lessons"
                        :key="lesson.id"
                        :active="selectedLessonId === lesson.id"
                        :title="lesson.title"
                        @click="selectLesson(book, chapter, lesson); drawerOpen = false"
                      />
                    </template>
                  </template>
                </v-list-group>
              </v-list>
            </div>
          </v-navigation-drawer>

          <!-- Right Main Workspace -->
          <main class="flex-grow-1 qb-main">
            <!-- Sticky Top Header -->
            <div class="qb-header bg-surface border-b px-4 px-md-6 py-3 d-flex flex-wrap align-center justify-space-between ga-3">
              <div class="d-flex align-center ga-3">
                <v-btn
                  icon="mdi-menu"
                  variant="tonal"
                  size="small"
                  class="d-md-none"
                  @click="drawerOpen = true"
                />
                <div>
                  <div v-if="selectedLesson" class="qb-lesson-breadcrumb d-flex align-center ga-1 text-caption text-medium-emphasis mb-1">
                    <span>{{ selectedLesson.bookTitle }}</span>
                    <v-icon icon="mdi-chevron-right" size="14" />
                    <span>{{ selectedLesson.chapterTitle }}</span>
                  </div>
                  <h1 class="qb-lesson-title text-h6 text-md-h5 font-weight-bold text-high-emphasis">
                    {{ selectedLesson ? selectedLesson.title : 'Ngân hàng câu hỏi' }}
                  </h1>
                </div>
              </div>

              <div v-if="selectedLesson" class="d-flex flex-wrap align-center ga-2">
                <v-btn
                  variant="tonal"
                  color="primary"
                  rounded="lg"
                  prepend-icon="mdi-tag-multiple-outline"
                  @click="openKcDialog('lesson', selectedLesson.id)"
                >
                  Gắn kiến thức bài học
                </v-btn>
              </div>
            </div>

            <div class="pa-4 pa-md-6 qb-content-inner">

            <!-- Empty state when no lesson selected -->
            <v-card v-if="!selectedLesson" variant="outlined" class="pa-10 text-center bg-surface">
              <v-icon icon="mdi-book-search-outline" size="56" color="primary" class="mb-3" />
              <div class="text-h6 font-weight-bold mb-1">Chọn một bài học để bắt đầu</div>
              <div class="text-body-2 text-medium-emphasis mb-4">
                Duyệt cây giáo trình bên trái để xem, tạo mới, sinh AI hoặc gắn Knowledge Component cho câu hỏi.
              </div>
              <v-btn
                color="primary"
                class="d-md-none"
                prepend-icon="mdi-book-open-variant"
                @click="drawerOpen = true"
              >
                Mở danh sách bài học
              </v-btn>
            </v-card>

            <!-- Active Lesson Question Bank -->
            <template v-else>
              <QuestionBankSection
                :key="selectedLesson.id"
                inline
                :lesson-id="selectedLesson.id"
                :can-manage="selectedLesson.canEdit"
              />
            </template>
            </div>
          </main>
        </div>
      </v-container>
    </v-main>

    <!-- Quick KC Attach Dialog -->
    <v-dialog v-model="kcDialog" max-width="520">
      <v-card>
        <v-card-title>Gắn kiến thức cần theo dõi</v-card-title>
        <v-card-text class="d-flex flex-column ga-3">
          <p class="text-body-2 text-medium-emphasis mb-0">
            Chọn những kiến thức hoặc kỹ năng mà bài học rèn luyện. Dựa vào kết quả làm câu hỏi, hệ thống sẽ giúp giáo viên theo dõi học sinh đã vững phần nào và cần ôn phần nào. Đây là nhãn theo dõi, không phải nơi thêm tài liệu học.
          </p>
          <v-alert v-if="kcError" type="error" variant="tonal" density="compact">
            {{ kcError }}
          </v-alert>
          <v-progress-linear v-if="kcLoading" indeterminate color="primary" />
          <v-select
            v-if="kcList.length > 0"
            v-model="selectedKcIds"
            :items="kcList"
            item-title="name"
            item-value="id"
            label="Chọn kiến thức/kỹ năng của bài học"
            multiple
            chips
            variant="outlined"
            density="compact"
          />
          <v-alert
            v-else-if="!kcLoading && !kcError"
            type="info"
            variant="tonal"
            density="compact"
          >
            Chưa có kiến thức nào trong danh mục để gắn. Hãy nhờ Admin tạo danh mục kiến thức trước.
            <v-btn
              v-if="authStore.user?.role === 'ADMIN'"
              to="/teacher/kc"
              variant="text"
              size="small"
              class="mt-1"
            >
              Mở quản lý kiến thức
            </v-btn>
          </v-alert>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="kcDialog = false">Đóng</v-btn>
          <v-btn
            color="primary"
            :loading="kcSaving"
            :disabled="kcLoading || Boolean(kcError) || kcList.length === 0"
            @click="saveLessonKc"
          >
            Lưu
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppHeader from '../../components/shared/AppHeader.vue';
import TeacherSidebar from '../../components/shared/TeacherSidebar.vue';
import QuestionBankSection from '../../components/QuestionBankSection.vue';
import api from '../../services/api';
import { kcService } from '../../services/kc.service';
import { useAuthStore } from '../../stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const books = ref([]);
const bookDetails = ref({});
const loadingBooks = ref(false);
const errorMessage = ref('');
const treeSearch = ref('');
const drawerOpen = ref(false);

const selectedLesson = ref(null);
const selectedLessonId = computed(() => selectedLesson.value?.id ?? null);

const kcDialog = ref(false);
const kcList = ref([]);
const kcLoading = ref(false);
const selectedKcIds = ref([]);
const kcSaving = ref(false);
const kcError = ref('');

const filteredBooks = computed(() => {
  const q = treeSearch.value.trim().toLowerCase();
  if (!q) return books.value;
  return books.value.filter((b) =>
    `${b.title} ${b.subject || ''}`.toLowerCase().includes(q),
  );
});

async function loadBooks() {
  loadingBooks.value = true;
  errorMessage.value = '';
  try {
    const data = await api.get('/books');
    books.value = Array.isArray(data) ? data : [];
    const qBookId = Number(route.query.bookId) || books.value[0]?.id;
    if (qBookId) {
      await ensureBookLoaded(qBookId);
      const detail = bookDetails.value[qBookId];
      const qLessonId = Number(route.query.lessonId);
      if (detail?.chapters?.length) {
        for (const ch of detail.chapters) {
          const found = qLessonId
            ? ch.lessons?.find((l) => l.id === qLessonId)
            : ch.lessons?.[0];
          if (found) {
            selectLesson(detail, ch, found);
            break;
          }
        }
      }
    }
  } catch (err) {
    errorMessage.value = err?.message || 'Không thể tải danh sách sách.';
  } finally {
    loadingBooks.value = false;
  }
}

async function ensureBookLoaded(bookId) {
  if (bookDetails.value[bookId]) return;
  try {
    const detail = await api.get(`/books/${bookId}`);
    bookDetails.value = { ...bookDetails.value, [bookId]: detail };
  } catch (err) {
    errorMessage.value = err?.message || 'Không thể tải chi tiết giáo trình.';
  }
}

function selectLesson(book, chapter, lesson) {
  const userId = authStore.user?.id;
  const isAdmin = authStore.user?.role === 'ADMIN';
  selectedLesson.value = {
    id: lesson.id,
    title: lesson.title,
    bookId: book.id,
    bookTitle: book.title,
    chapterTitle: chapter.title,
    canEdit: isAdmin || book.createdById === userId,
  };
  router.replace({
    query: { ...route.query, bookId: String(book.id), lessonId: String(lesson.id) },
  });
}

async function openKcDialog() {
  kcDialog.value = true;
  kcError.value = '';
  if (kcList.value.length === 0) {
    kcLoading.value = true;
    try {
      kcList.value = await kcService.listKcs();
    } catch (err) {
      kcError.value = err?.message || 'Không thể tải danh sách kiến thức.';
    } finally {
      kcLoading.value = false;
    }
  }
}

async function saveLessonKc() {
  if (!selectedLesson.value) return;
  kcSaving.value = true;
  kcError.value = '';
  try {
    await kcService.attachToLesson(
      selectedLesson.value.id,
      selectedKcIds.value.map((kcId) => ({ kcId })),
    );
    kcDialog.value = false;
  } catch (err) {
    kcError.value = err?.response?.data?.message || 'Không thể gắn KC.';
  } finally {
    kcSaving.value = false;
  }
}

onMounted(loadBooks);
</script>

<style scoped>
.qb-shell {
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
}
.qb-workspace {
  height: calc(100dvh - 70px);
  overflow: hidden;
}
.qb-split {
  height: 100%;
  min-height: 0;
}
.qb-sidebar {
  width: 320px;
  flex-shrink: 0;
  align-self: flex-start;
  height: 100%;
  overflow: hidden;
  font-family: var(--font-main) !important;
  background-color: #f8fafc !important;
}
.qb-sidebar :deep(.v-list-item-title),
.qb-sidebar :deep(.v-list-item-subtitle),
.qb-sidebar :deep(.v-field),
.qb-sidebar :deep(.v-field__input),
.qb-sidebar :deep(.v-field input),
.qb-sidebar :deep(.v-field input::placeholder) {
  font-family: var(--font-main) !important;
}
.qb-tree-scroll {
  min-height: 0;
  overscroll-behavior: contain;
}
.qb-header {
  position: sticky;
  top: 0;
  z-index: 5;
  min-height: 104px;
  padding-block: 14px !important;
  box-shadow: 0 6px 18px rgba(24, 47, 78, 0.06);
}
.qb-lesson-title {
  margin: 0;
  line-height: 1.2;
}
.qb-lesson-breadcrumb {
  color: #718096;
  font-size: 13px;
}
.qb-main {
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  background-color: #f1f5f9;
}
.qb-content-inner {
  max-width: 1440px;
  margin: 0 auto;
}
</style>
