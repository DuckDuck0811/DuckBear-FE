<template>
  <StudentDashboardLayout>
    <v-container class="py-6 px-4 px-md-8" style="max-width: 1120px">
      <div class="student-notes-page">
        <PageHeader
          :tag="t('library.reading.annotations.eyebrow')"
          :title="t('library.reading.annotations.allNotesTitle')"
          :subtitle="t('library.reading.annotations.allNotesSubtitle')"
        />

        <v-card class="rounded-xl pa-4 mb-5 bg-white panel-card" elevation="0">
          <v-row dense align="center">
            <v-col cols="12" md="6">
              <v-text-field
                v-model="searchInput"
                :placeholder="
                  t('library.reading.annotations.searchPlaceholder')
                "
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="compact"
                clearable
                hide-details
              />
            </v-col>
            <v-col cols="12" md="6" class="d-flex align-center justify-md-end">
              <v-switch
                v-model="onlyWithNote"
                :label="t('library.reading.annotations.onlyWithNote')"
                color="primary"
                density="compact"
                hide-details
              />
            </v-col>
          </v-row>

          <div v-if="subjectOptions.length" class="mt-3">
            <FilterChips v-model="selectedSubject" :items="subjectOptions" />
          </div>
        </v-card>

        <v-alert v-if="loadError" type="error" variant="tonal" class="mb-4">
          <div class="d-flex align-center justify-space-between ga-2 flex-wrap">
            <span>{{ loadError }}</span>
            <v-btn
              size="small"
              color="error"
              variant="flat"
              class="text-none font-weight-bold"
              @click="loadNotes"
            >
              {{ t("library.reading.annotations.retry") }}
            </v-btn>
          </div>
        </v-alert>

        <div v-if="loading">
          <v-skeleton-loader
            v-for="n in 3"
            :key="n"
            type="article"
            class="mb-3 rounded-xl"
          />
        </div>

        <EmptyState
          v-else-if="!items.length"
          :title="t('library.reading.annotations.emptyAllTitle')"
          :description="t('library.reading.annotations.emptyAllDescription')"
          icon="mdi-marker"
        />

        <template v-else>
          <div class="d-flex flex-column ga-3">
            <v-card
              v-for="item in items"
              :key="item.id"
              class="rounded-xl pa-4 bg-white note-card"
              elevation="0"
            >
              <div
                class="d-flex align-start justify-space-between ga-2 mb-2 flex-wrap"
              >
                <div class="d-flex align-center ga-2 flex-wrap">
                  <v-chip
                    v-if="item.subject"
                    size="x-small"
                    color="primary"
                    variant="tonal"
                    class="font-weight-bold"
                  >
                    {{ item.subject }}
                  </v-chip>
                  <span class="text-caption text-secondary">
                    {{ item.bookTitle }} · {{ item.lessonTitle }}
                  </span>
                </div>
                <div class="d-flex align-center ga-1">
                  <v-btn
                    size="small"
                    variant="tonal"
                    color="primary"
                    rounded="pill"
                    class="text-none font-weight-bold"
                    @click="goToAnnotation(item)"
                  >
                    {{ t("library.reading.annotations.jumpToLesson") }}
                  </v-btn>
                  <v-btn
                    icon="mdi-delete-outline"
                    size="small"
                    variant="text"
                    color="error"
                    :aria-label="t('library.reading.annotations.deleteBtn')"
                    @click="confirmDelete(item)"
                  />
                </div>
              </div>

              <div
                class="quote-box pa-3 rounded-lg mb-2"
                :class="`quote-color-${item.color.toLowerCase()}`"
              >
                {{ item.quote }}
              </div>

              <div v-if="item.note" class="text-body-2">
                {{ item.note }}
              </div>
            </v-card>
          </div>

          <ListPagination
            v-model="page"
            :total="total"
            :page-size="PAGE_SIZE"
          />
        </template>

        <ConfirmDialog
          v-model="deleteDialogOpen"
          :title="t('library.reading.annotations.deleteBtn')"
          :message="t('library.reading.annotations.deleteConfirm')"
          @confirm="handleDelete"
        />
      </div>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import {
  deleteAnnotation,
  listAllAnnotations,
} from "../../services/annotations";
import {
  buildBookSubjectOptions,
  fetchBaseSubjects,
} from "../../config/subjects.config";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import EmptyState from "../../components/shared/EmptyState.vue";
import ConfirmDialog from "../../components/shared/ConfirmDialog.vue";
import FilterChips from "../../components/shared/FilterChips.vue";
import ListPagination from "../../components/shared/ListPagination.vue";

const PAGE_SIZE = 20;

const router = useRouter();
const { t } = useI18n();

const loading = ref(false);
const loadError = ref("");
const items = ref([]);
const total = ref(0);
const page = ref(1);

const searchInput = ref("");
const debouncedQ = ref("");
const selectedSubject = ref("");
const onlyWithNote = ref(false);
const baseSubjects = ref([]);

const deleteDialogOpen = ref(false);
const deletingItem = ref(null);

let debounceTimer = null;
watch(searchInput, (val) => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debouncedQ.value = (val || "").trim();
    page.value = 1;
  }, 300);
});

watch([selectedSubject, onlyWithNote], () => {
  page.value = 1;
});

watch([page, debouncedQ, selectedSubject, onlyWithNote], () => {
  loadNotes();
});

const subjectOptions = computed(() => {
  const opts = buildBookSubjectOptions(baseSubjects.value, [], t);
  return [
    { label: t("library.reading.annotations.allSubjects"), value: "" },
  ].concat(opts.map((o) => ({ label: o.title, value: o.value })));
});

async function loadNotes() {
  loading.value = true;
  loadError.value = "";
  try {
    const res = await listAllAnnotations({
      subject: selectedSubject.value || undefined,
      q: debouncedQ.value || undefined,
      hasNote: onlyWithNote.value ? true : undefined,
      page: page.value,
      limit: PAGE_SIZE,
    });
    items.value = Array.isArray(res?.items) ? res.items : [];
    total.value = Number(res?.total ?? 0);
  } catch (err) {
    loadError.value =
      err?.message || t("library.reading.annotations.loadError");
  } finally {
    loading.value = false;
  }
}

function goToAnnotation(item) {
  router.push({
    path: `/lessons/${item.lessonId}`,
    query: { annotationId: String(item.id) },
  });
}

function confirmDelete(item) {
  deletingItem.value = item;
  deleteDialogOpen.value = true;
}

async function handleDelete() {
  if (!deletingItem.value) return;
  try {
    await deleteAnnotation(deletingItem.value.id);
    deleteDialogOpen.value = false;
    deletingItem.value = null;
    await loadNotes();
  } catch (err) {
    loadError.value =
      err?.message || t("library.reading.annotations.loadError");
  }
}

onMounted(async () => {
  fetchBaseSubjects()
    .then((res) => {
      if (Array.isArray(res)) baseSubjects.value = res;
    })
    .catch(() => {});
  await loadNotes();
});
</script>

<style scoped>
.panel-card,
.note-card {
  border: 1px solid #e4ecf7;
}

.quote-box {
  font-weight: 600;
  border-left: 4px solid #ca8a04;
  background-color: rgba(250, 204, 21, 0.14);
}

.quote-color-green {
  border-left-color: #16a34a;
  background-color: rgba(74, 222, 128, 0.14);
}

.quote-color-blue {
  border-left-color: #2563eb;
  background-color: rgba(96, 165, 250, 0.14);
}

.quote-color-pink {
  border-left-color: #db2777;
  background-color: rgba(244, 114, 182, 0.14);
}
</style>
