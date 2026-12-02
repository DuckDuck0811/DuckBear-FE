<template>
  <v-layout class="min-vh-100 bg-shub-light">
    <TeacherSidebar />
    <AppHeader />

    <v-main class="bg-shub-light">
      <v-container class="py-6 px-4 px-md-8 subjects-container">
        <PageHeader
          :title="t('adminSubjects.title')"
          :subtitle="t('adminSubjects.subtitle')"
          tag="ADMIN"
          icon="mdi-book-cog-outline"
        >
          <template #actions>
            <v-btn
              color="primary"
              rounded="pill"
              prepend-icon="mdi-plus"
              class="font-weight-bold text-none"
              @click="openCreate"
            >
              {{ t("adminSubjects.add") }}
            </v-btn>
          </template>
        </PageHeader>

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
          <div class="d-flex align-center justify-space-between ga-2 flex-wrap">
            <span>{{ error }}</span>
            <v-btn
              size="small"
              color="error"
              variant="flat"
              class="text-none font-weight-bold"
              @click="loadSubjects"
            >
              {{ t("admin.subjects.retry") }}
            </v-btn>
          </div>
        </v-alert>

        <v-card rounded="xl" elevation="0" class="subjects-card bg-white">
          <div class="pa-4 pa-md-5 d-flex flex-column ga-3">
            <div class="d-flex align-center justify-space-between flex-wrap ga-3">
              <v-chip
                color="primary"
                variant="tonal"
                prepend-icon="mdi-book-multiple-outline"
                class="font-weight-bold"
              >
                {{
                  isFiltering
                    ? t("admin.subjects.filteredCount", {
                        filtered: filteredSubjects.length,
                        total: subjects.length,
                      })
                    : t("admin.subjects.totalCount", { count: subjects.length })
                }}
              </v-chip>

              <div class="d-flex align-center ga-2 flex-wrap w-100 w-sm-auto">
                <v-text-field
                  v-model="searchInput"
                  :label="t('adminSubjects.search')"
                  prepend-inner-icon="mdi-magnify"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  style="min-width: 220px; max-width: 280px"
                />
                <v-select
                  v-model="sortBy"
                  :items="sortOptions"
                  item-title="title"
                  item-value="value"
                  :label="t('admin.subjects.sortLabel')"
                  variant="outlined"
                  density="compact"
                  hide-details
                  style="min-width: 170px; max-width: 200px"
                />
              </div>
            </div>

            <FilterChips v-model="bookFilter" :items="filterOptions" />
          </div>

          <v-divider />

          <div v-if="loading && !subjects.length" class="pa-4">
            <v-skeleton-loader v-for="n in 5" :key="n" type="list-item" />
          </div>

          <EmptyState
            v-else-if="!filteredSubjects.length"
            :title="
              isFiltering
                ? t('admin.subjects.emptyFiltered')
                : t('adminSubjects.empty')
            "
            icon="mdi-book-search-outline"
            :action-text="isFiltering ? t('admin.subjects.clearFilters') : ''"
            @action="clearFilters"
          />

          <template v-else>
            <!-- Desktop table -->
            <div class="d-none d-md-block table-scroll">
              <v-table fixed-header class="subjects-table">
                <thead>
                  <tr>
                    <th>{{ t("adminSubjects.name") }}</th>
                    <th style="width: 200px">{{ t("adminSubjects.bookCount") }}</th>
                    <th class="text-right" style="width: 140px">
                      {{ t("adminSubjects.actions") }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="subject in pagedSubjects"
                    :key="subject.id"
                    class="subject-row"
                  >
                    <td>
                      <div
                        v-if="inlineEditId === subject.id"
                        class="py-1"
                      >
                        <v-text-field
                          v-model="inlineName"
                          variant="outlined"
                          density="compact"
                          maxlength="80"
                          :error-messages="inlineError"
                          hide-details="auto"
                          autofocus
                          @keydown.enter.prevent="saveInlineEdit(subject)"
                          @keydown.esc.prevent="cancelInlineEdit"
                        />
                        <div class="d-flex ga-2 mt-1">
                          <v-btn
                            size="x-small"
                            color="primary"
                            variant="flat"
                            class="text-none font-weight-bold"
                            :loading="saving"
                            @click="saveInlineEdit(subject)"
                          >
                            {{ t("adminSubjects.save") }}
                          </v-btn>
                          <v-btn
                            size="x-small"
                            variant="text"
                            class="text-none"
                            :disabled="saving"
                            @click="cancelInlineEdit"
                          >
                            {{ t("adminSubjects.cancel") }}
                          </v-btn>
                        </div>
                      </div>
                      <div v-else class="d-flex align-center ga-3 py-1">
                        <v-avatar
                          size="32"
                          color="primary"
                          variant="tonal"
                          rounded="lg"
                        >
                          <v-icon icon="mdi-book-open-variant-outline" size="18" />
                        </v-avatar>
                        <span class="font-weight-bold text-body-2">
                          {{ subject.name }}
                        </span>
                      </div>
                    </td>

                    <td>
                      <v-chip
                        v-if="subject.bookCount > 0"
                        size="small"
                        color="primary"
                        variant="tonal"
                        class="font-weight-bold cursor-pointer"
                        @click="goToBooksBySubject(subject.name)"
                      >
                        {{ subject.bookCount }}
                      </v-chip>
                      <span v-else class="text-caption text-medium-emphasis">
                        0 · {{ t("admin.subjects.noBooks") }}
                      </span>
                    </td>

                    <td class="text-right">
                      <div class="d-inline-flex align-center ga-1">
                        <v-btn
                          icon="mdi-pencil-outline"
                          size="small"
                          variant="text"
                          class="action-btn"
                          :aria-label="
                            t('admin.subjects.editAria', { name: subject.name })
                          "
                          @click="startInlineEdit(subject)"
                        />
                        <v-tooltip
                          :text="
                            t('admin.subjects.cannotDeleteTooltip', {
                              count: subject.bookCount,
                            })
                          "
                          :disabled="subject.bookCount === 0"
                          open-on-hover
                          open-on-focus
                          open-on-click
                        >
                          <template #activator="{ props: tooltipProps }">
                            <v-btn
                              v-bind="tooltipProps"
                              icon="mdi-delete-outline"
                              size="small"
                              variant="text"
                              :color="subject.bookCount > 0 ? 'grey' : 'error'"
                              class="action-btn"
                              :aria-disabled="
                                subject.bookCount > 0 ? 'true' : undefined
                              "
                              :aria-describedby="
                                subject.bookCount > 0
                                  ? `del-tip-${subject.id}`
                                  : undefined
                              "
                              :aria-label="
                                t('admin.subjects.deleteAria', {
                                  name: subject.name,
                                })
                              "
                              @click="
                                subject.bookCount === 0 && confirmDelete(subject)
                              "
                            />
                          </template>
                        </v-tooltip>
                        <span
                          v-if="subject.bookCount > 0"
                          :id="`del-tip-${subject.id}`"
                          class="d-none"
                        >
                          {{
                            t("admin.subjects.cannotDeleteTooltip", {
                              count: subject.bookCount,
                            })
                          }}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </div>

            <!-- Mobile card list -->
            <div class="d-md-none pa-3 d-flex flex-column ga-2">
              <v-card
                v-for="subject in pagedSubjects"
                :key="subject.id"
                variant="outlined"
                class="rounded-xl pa-3"
              >
                <div v-if="inlineEditId === subject.id">
                  <v-text-field
                    v-model="inlineName"
                    variant="outlined"
                    density="compact"
                    maxlength="80"
                    :error-messages="inlineError"
                    hide-details="auto"
                    autofocus
                    @keydown.enter.prevent="saveInlineEdit(subject)"
                    @keydown.esc.prevent="cancelInlineEdit"
                  />
                  <div class="d-flex justify-end ga-2 mt-2">
                    <v-btn
                      size="small"
                      variant="text"
                      class="text-none"
                      :disabled="saving"
                      @click="cancelInlineEdit"
                    >
                      {{ t("adminSubjects.cancel") }}
                    </v-btn>
                    <v-btn
                      size="small"
                      color="primary"
                      variant="flat"
                      class="text-none font-weight-bold"
                      :loading="saving"
                      @click="saveInlineEdit(subject)"
                    >
                      {{ t("adminSubjects.save") }}
                    </v-btn>
                  </div>
                </div>
                <div v-else class="d-flex align-center justify-space-between ga-2">
                  <div>
                    <div class="font-weight-bold text-body-1 mb-1">
                      {{ subject.name }}
                    </div>
                    <v-chip
                      v-if="subject.bookCount > 0"
                      size="x-small"
                      color="primary"
                      variant="tonal"
                      class="font-weight-bold"
                      @click="goToBooksBySubject(subject.name)"
                    >
                      {{ subject.bookCount }}
                    </v-chip>
                    <span v-else class="text-caption text-medium-emphasis">
                      0 · {{ t("admin.subjects.noBooks") }}
                    </span>
                  </div>
                  <div class="d-flex ga-1">
                    <v-btn
                      icon="mdi-pencil-outline"
                      variant="text"
                      class="mobile-action-btn"
                      :aria-label="
                        t('admin.subjects.editAria', { name: subject.name })
                      "
                      @click="startInlineEdit(subject)"
                    />
                    <v-btn
                      icon="mdi-delete-outline"
                      variant="text"
                      :color="subject.bookCount > 0 ? 'grey' : 'error'"
                      class="mobile-action-btn"
                      :aria-disabled="subject.bookCount > 0 ? 'true' : undefined"
                      :aria-label="
                        t('admin.subjects.deleteAria', { name: subject.name })
                      "
                      @click="subject.bookCount === 0 && confirmDelete(subject)"
                    />
                  </div>
                </div>
              </v-card>
            </div>

            <v-divider v-if="filteredSubjects.length > PAGE_SIZE" />
            <div v-if="filteredSubjects.length > PAGE_SIZE" class="pa-3">
              <ListPagination
                v-model="page"
                :total="filteredSubjects.length"
                :page-size="PAGE_SIZE"
              />
            </div>
          </template>
        </v-card>
      </v-container>
    </v-main>

    <!-- Create dialog -->
    <v-dialog v-model="createDialog" max-width="460">
      <v-card rounded="xl" class="pa-5">
        <h3 class="text-h6 font-weight-bold text-primary mb-4">
          {{ t("adminSubjects.add") }}
        </h3>
        <v-text-field
          v-model="createName"
          :label="t('adminSubjects.name')"
          variant="outlined"
          maxlength="80"
          :error-messages="createError"
          autofocus
          @keydown.enter.prevent="saveCreate"
        />
        <div class="d-flex justify-end ga-2 mt-3">
          <v-btn
            variant="text"
            class="text-none"
            :disabled="saving"
            @click="createDialog = false"
          >
            {{ t("adminSubjects.cancel") }}
          </v-btn>
          <v-btn
            color="primary"
            variant="flat"
            rounded="pill"
            class="font-weight-bold text-none px-5"
            :loading="saving"
            @click="saveCreate"
          >
            {{ t("adminSubjects.save") }}
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-model="deleteDialog"
      :title="t('adminSubjects.deleteTitle')"
      :message="deleteConfirmMessage"
      @confirm="deleteSubject"
    />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3500">
      {{ snackbar.message }}
    </v-snackbar>
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import AppHeader from "../../components/shared/AppHeader.vue";
import TeacherSidebar from "../../components/shared/TeacherSidebar.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import FilterChips from "../../components/shared/FilterChips.vue";
import EmptyState from "../../components/shared/EmptyState.vue";
import ConfirmDialog from "../../components/shared/ConfirmDialog.vue";
import ListPagination from "../../components/shared/ListPagination.vue";
import { api } from "../../services/api";

const PAGE_SIZE = 10;

const router = useRouter();
const { t } = useI18n();

const subjects = ref([]);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const snackbar = ref({ show: false, message: "", color: "primary" });

const searchInput = ref("");
const debouncedSearch = ref("");
const bookFilter = ref("all");
const sortBy = ref("az");
const page = ref(1);

const createDialog = ref(false);
const createName = ref("");
const createError = ref("");

const inlineEditId = ref(null);
const inlineName = ref("");
const inlineError = ref("");

const deleteDialog = ref(false);
const selectedSubject = ref(null);

function normalizeVi(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();
}

let searchTimer = null;
watch(searchInput, (val) => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    debouncedSearch.value = (val || "").trim();
    page.value = 1;
  }, 250);
});

watch([bookFilter, sortBy], () => {
  page.value = 1;
});

const filterOptions = computed(() => [
  { label: t("admin.subjects.filterAll"), value: "all" },
  { label: t("admin.subjects.filterWithBooks"), value: "withBooks" },
  { label: t("admin.subjects.filterWithoutBooks"), value: "withoutBooks" },
]);

const sortOptions = computed(() => [
  { title: t("admin.subjects.sortAZ"), value: "az" },
  { title: t("admin.subjects.sortZA"), value: "za" },
  { title: t("admin.subjects.sortMostBooks"), value: "mostBooks" },
  { title: t("admin.subjects.sortLeastBooks"), value: "leastBooks" },
]);

const isFiltering = computed(
  () => Boolean(debouncedSearch.value) || bookFilter.value !== "all",
);

const filteredSubjects = computed(() => {
  const q = normalizeVi(debouncedSearch.value);
  let list = subjects.value.filter((s) => {
    if (bookFilter.value === "withBooks" && s.bookCount <= 0) return false;
    if (bookFilter.value === "withoutBooks" && s.bookCount > 0) return false;
    if (q && !normalizeVi(s.name).includes(q)) return false;
    return true;
  });

  list = list.slice();
  if (sortBy.value === "az") {
    list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  } else if (sortBy.value === "za") {
    list.sort((a, b) => b.name.localeCompare(a.name, "vi"));
  } else if (sortBy.value === "mostBooks") {
    list.sort((a, b) => b.bookCount - a.bookCount || a.name.localeCompare(b.name, "vi"));
  } else if (sortBy.value === "leastBooks") {
    list.sort((a, b) => a.bookCount - b.bookCount || a.name.localeCompare(b.name, "vi"));
  }
  return list;
});

const pagedSubjects = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE;
  return filteredSubjects.value.slice(start, start + PAGE_SIZE);
});

const deleteConfirmMessage = computed(() => {
  if (!selectedSubject.value) return "";
  if ((selectedSubject.value.deckCount ?? 0) > 0) {
    return t("admin.subjects.deleteConfirmWithDecks", {
      name: selectedSubject.value.name,
      decks: selectedSubject.value.deckCount,
    });
  }
  return t("adminSubjects.deleteMessage", { name: selectedSubject.value.name });
});

function showToast(message, color = "primary") {
  snackbar.value = { show: true, message, color };
}

function clearFilters() {
  searchInput.value = "";
  debouncedSearch.value = "";
  bookFilter.value = "all";
  page.value = 1;
}

function goToBooksBySubject(subjectName) {
  router.push(`/?subject=${encodeURIComponent(subjectName)}`);
}

function validateSubjectName(raw, excludeId = null) {
  const trimmed = (raw || "").trim();
  if (!trimmed) return t("admin.subjects.nameRequired");
  if (trimmed.length > 80) return t("admin.subjects.nameTooLong");
  const norm = normalizeVi(trimmed);
  const dup = subjects.value.some(
    (s) => s.id !== excludeId && normalizeVi(s.name) === norm,
  );
  if (dup) return t("admin.subjects.nameDuplicate");
  return "";
}

async function loadSubjects() {
  loading.value = true;
  error.value = "";
  try {
    subjects.value = await api("/books/subjects/manage");
  } catch (err) {
    error.value = err?.message || t("admin.subjects.loadError");
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  createName.value = "";
  createError.value = "";
  createDialog.value = true;
}

async function saveCreate() {
  if (saving.value) return;
  const errMsg = validateSubjectName(createName.value);
  if (errMsg) {
    createError.value = errMsg;
    return;
  }
  saving.value = true;
  createError.value = "";
  try {
    await api("/books/subjects/manage", {
      method: "POST",
      body: { name: createName.value.trim() },
    });
    createDialog.value = false;
    showToast(t("adminSubjects.created"));
    await loadSubjects();
  } catch (err) {
    createError.value = err?.message || t("admin.subjects.loadError");
  } finally {
    saving.value = false;
  }
}

function startInlineEdit(subject) {
  inlineEditId.value = subject.id;
  inlineName.value = subject.name;
  inlineError.value = "";
}

function cancelInlineEdit() {
  inlineEditId.value = null;
  inlineName.value = "";
  inlineError.value = "";
}

async function saveInlineEdit(subject) {
  if (saving.value) return;
  const errMsg = validateSubjectName(inlineName.value, subject.id);
  if (errMsg) {
    inlineError.value = errMsg;
    return;
  }
  saving.value = true;
  inlineError.value = "";
  try {
    const res = await api(`/books/subjects/manage/${subject.id}`, {
      method: "PATCH",
      body: { name: inlineName.value.trim() },
    });
    cancelInlineEdit();
    showToast(
      t("admin.subjects.updatedSync", {
        books: res?.updatedBooksCount ?? 0,
        decks: res?.updatedDecksCount ?? 0,
      }),
    );
    await loadSubjects();
  } catch (err) {
    inlineError.value = err?.message || t("admin.subjects.loadError");
  } finally {
    saving.value = false;
  }
}

function confirmDelete(subject) {
  selectedSubject.value = subject;
  deleteDialog.value = true;
}

async function deleteSubject() {
  if (!selectedSubject.value) return;
  try {
    await api(`/books/subjects/manage/${selectedSubject.value.id}`, {
      method: "DELETE",
    });
    deleteDialog.value = false;
    selectedSubject.value = null;
    showToast(t("adminSubjects.deleted"));
    await loadSubjects();
  } catch (err) {
    showToast(err?.message || t("admin.subjects.loadError"), "error");
  }
}

onMounted(loadSubjects);
</script>

<style scoped>
.subjects-container {
  max-width: 1280px;
}

.subjects-card {
  border: 1px solid #e4ecf7;
}

.table-scroll {
  max-height: 580px;
  overflow-y: auto;
}

.subject-row {
  transition: background-color 0.15s ease;
}

.subject-row:hover {
  background-color: #f8fbff;
}

.mobile-action-btn {
  min-width: 40px !important;
  min-height: 40px !important;
}
</style>
