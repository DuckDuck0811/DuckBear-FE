<template>
  <v-layout class="min-vh-100" style="background-color: #f4f8ff">
    <AppHeader />
    <TeacherSidebar />
    <v-main>
      <v-container class="py-8" style="max-width: 1280px">
        <PageHeader
          tag="ADMIN"
          :title="t('adminCurriculumManagement.title')"
          :subtitle="t('adminCurriculumManagement.subtitle')"
          icon="mdi-book-cog-outline"
        >
          <template #actions>
            <v-btn
              color="primary"
              rounded="pill"
              prepend-icon="mdi-plus"
              @click="openCreate"
            >
              {{ t("adminCurriculumManagement.add") }}
            </v-btn>
          </template>
        </PageHeader>

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
          {{ error }}
        </v-alert>
        <v-alert v-if="notice" type="success" variant="tonal" class="mb-4">
          {{ notice }}
        </v-alert>

        <v-card rounded="xl" border>
          <div class="pa-4 d-flex align-center justify-space-between flex-wrap ga-3">
            <div class="text-subtitle-1 font-weight-bold">
              {{ filteredBooks.length }} / {{ books.length }}
            </div>
            <div class="d-flex flex-wrap ga-3">
              <v-text-field
                v-model="search"
                :label="t('adminCurriculumManagement.search')"
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                style="min-width: 240px"
              />
              <v-select
                v-model="selectedGrade"
                :items="gradeOptions"
                item-title="title"
                item-value="value"
                :label="t('adminCurriculumManagement.allGrades')"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                style="min-width: 180px"
              />
            </div>
          </div>
          <v-divider />
          <v-table>
            <thead>
              <tr>
                <th>{{ t("adminCurriculumManagement.titleColumn") }}</th>
                <th>{{ t("adminCurriculumManagement.subject") }}</th>
                <th>{{ t("adminCurriculumManagement.grade") }}</th>
                <th>{{ t("adminCurriculumManagement.author") }}</th>
                <th class="text-right">{{ t("adminCurriculumManagement.actions") }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="book in filteredBooks" :key="book.id">
                <td class="font-weight-medium">{{ book.title }}</td>
                <td>{{ book.subject }}</td>
                <td>{{ t("booksPage.gradeOption", { grade: book.gradeLevel }) }}</td>
                <td>{{ book.createdBy?.fullName || "—" }}</td>
                <td class="text-right">
                  <v-btn
                    icon="mdi-pencil-outline"
                    size="small"
                    variant="text"
                    :aria-label="`${t('adminCurriculumManagement.editTitle')}: ${book.title}`"
                    @click="openEdit(book)"
                  />
                  <v-btn
                    icon="mdi-delete-outline"
                    size="small"
                    color="error"
                    variant="text"
                    :aria-label="`${t('adminCurriculumManagement.deleteTitle')}: ${book.title}`"
                    @click="openDelete(book)"
                  />
                </td>
              </tr>
              <tr v-if="!loading && !filteredBooks.length">
                <td colspan="5" class="text-center text-medium-emphasis py-8">
                  {{ t("adminCurriculumManagement.empty") }}
                </td>
              </tr>
              <tr v-if="loading && !books.length">
                <td colspan="5" class="text-center py-8">
                  <v-progress-circular indeterminate color="primary" />
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-container>
    </v-main>

    <v-dialog v-model="editDialog" max-width="520">
      <v-card rounded="xl">
        <v-card-title class="pa-5">
          {{ editing ? t("adminCurriculumManagement.editTitle") : t("adminCurriculumManagement.createTitle") }}
        </v-card-title>
        <v-card-text>
          <v-text-field
            v-model="form.title"
            :label="t('adminCurriculumManagement.bookName')"
            variant="outlined"
            maxlength="160"
            autofocus
          />
          <v-select
            v-model="form.subject"
            :items="subjects"
            :label="t('adminCurriculumManagement.selectSubject')"
            variant="outlined"
          />
          <v-select
            v-model="form.gradeLevel"
            :items="gradeItems"
            item-title="title"
            item-value="value"
            :label="t('adminCurriculumManagement.selectGrade')"
            variant="outlined"
          />
          <div v-if="formError" class="text-error text-body-2">{{ formError }}</div>
        </v-card-text>
        <v-card-actions class="px-5 pb-5">
          <v-spacer />
          <v-btn variant="text" :disabled="saving" @click="editDialog = false">
            {{ t("adminCurriculumManagement.cancel") }}
          </v-btn>
          <v-btn color="primary" :loading="saving" @click="saveBook">
            {{ t("adminCurriculumManagement.save") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-model="deleteDialog"
      :title="t('adminCurriculumManagement.deleteTitle')"
      :message="t('adminCurriculumManagement.deleteMessage', { title: bookToDelete?.title || '' })"
      :loading="deleting"
      @confirm="deleteBook"
    />
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import AppHeader from "../../components/shared/AppHeader.vue";
import TeacherSidebar from "../../components/shared/TeacherSidebar.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import ConfirmDialog from "../../components/shared/ConfirmDialog.vue";
import { api } from "../../services/api";

const { t } = useI18n();
const books = ref([]);
const subjects = ref([]);
const search = ref("");
const selectedGrade = ref(null);
const loading = ref(false);
const saving = ref(false);
const deleting = ref(false);
const error = ref("");
const notice = ref("");
const formError = ref("");
const editDialog = ref(false);
const deleteDialog = ref(false);
const editing = ref(null);
const bookToDelete = ref(null);
const form = ref({ title: "", subject: "", gradeLevel: 1 });

const gradeItems = computed(() =>
  Array.from({ length: 12 }, (_, index) => ({
    title: t("booksPage.gradeOption", { grade: index + 1 }),
    value: index + 1,
  })),
);
const gradeOptions = computed(() => [
  { title: t("adminCurriculumManagement.allGrades"), value: null },
  ...gradeItems.value,
]);
const filteredBooks = computed(() => {
  const query = search.value?.trim().toLocaleLowerCase();
  return books.value.filter((book) => {
    const matchesQuery =
      !query ||
      `${book.title} ${book.subject} ${book.createdBy?.fullName || ""}`
        .toLocaleLowerCase()
        .includes(query);
    return matchesQuery && (!selectedGrade.value || book.gradeLevel === selectedGrade.value);
  });
});

async function loadData() {
  loading.value = true;
  error.value = "";
  try {
    const [bookList, subjectList] = await Promise.all([
      api("/books"),
      api("/books/base-subjects"),
    ]);
    books.value = Array.isArray(bookList) ? bookList : [];
    subjects.value = Array.isArray(subjectList) ? subjectList : [];
  } catch (err) {
    error.value = err?.message || t("adminCurriculumManagement.loadError");
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editing.value = null;
  form.value = { title: "", subject: "", gradeLevel: 1 };
  formError.value = "";
  editDialog.value = true;
}

function openEdit(book) {
  editing.value = book;
  form.value = {
    title: book.title,
    subject: book.subject,
    gradeLevel: book.gradeLevel,
  };
  formError.value = "";
  editDialog.value = true;
}

async function saveBook() {
  if (saving.value) return;
  const title = form.value.title.trim();
  const subject = form.value.subject?.trim();
  const gradeLevel = Number(form.value.gradeLevel);
  if (!title || !subject || gradeLevel < 1 || gradeLevel > 12) {
    formError.value = t("adminCurriculumManagement.required");
    return;
  }

  saving.value = true;
  formError.value = "";
  error.value = "";
  notice.value = "";
  try {
    const payload = { title, subject, gradeLevel };
    if (editing.value) {
      await api(`/books/${editing.value.id}`, { method: "PATCH", body: payload });
      notice.value = t("adminCurriculumManagement.updated");
    } else {
      await api("/books", { method: "POST", body: payload });
      notice.value = t("adminCurriculumManagement.created");
    }
    editDialog.value = false;
    await loadData();
  } catch (err) {
    error.value = err?.message || t("adminCurriculumManagement.loadError");
  } finally {
    saving.value = false;
  }
}

function openDelete(book) {
  bookToDelete.value = book;
  deleteDialog.value = true;
}

async function deleteBook() {
  if (!bookToDelete.value || deleting.value) return;
  deleting.value = true;
  error.value = "";
  notice.value = "";
  try {
    await api(`/books/${bookToDelete.value.id}`, { method: "DELETE" });
    deleteDialog.value = false;
    notice.value = t("adminCurriculumManagement.deleted");
    await loadData();
  } catch (err) {
    error.value = err?.message || t("adminCurriculumManagement.loadError");
  } finally {
    deleting.value = false;
  }
}

onMounted(loadData);
</script>
