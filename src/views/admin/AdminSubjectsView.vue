<template>
  <v-layout class="min-vh-100" style="background-color: #f4f8ff">
    <AppHeader />
    <TeacherSidebar />
    <v-main>
      <v-container class="py-8" style="max-width: 1200px">
        <PageHeader
          tag="ADMIN"
          :title="t('adminSubjects.title')"
          :subtitle="t('adminSubjects.subtitle')"
          icon="mdi-book-education-outline"
        >
          <template #actions>
            <v-btn
              color="primary"
              rounded="pill"
              prepend-icon="mdi-plus"
              @click="openCreate"
            >
              {{ t("adminSubjects.add") }}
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
              {{ subjects.length }}
            </div>
            <v-text-field
              v-model="search"
              :label="t('adminSubjects.search')"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              style="max-width: 340px"
            />
          </div>
          <v-divider />
          <v-table>
            <thead>
              <tr>
                <th>{{ t("adminSubjects.name") }}</th>
                <th>{{ t("adminSubjects.bookCount") }}</th>
                <th class="text-right">{{ t("adminSubjects.actions") }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="subject in filteredSubjects" :key="subject.id">
                <td class="font-weight-medium">{{ subject.name }}</td>
                <td>{{ subject.bookCount }}</td>
                <td class="text-right">
                  <v-btn
                    icon="mdi-pencil-outline"
                    size="small"
                    variant="text"
                    :aria-label="`${t('adminSubjects.edit')} ${subject.name}`"
                    @click="openEdit(subject)"
                  />
                  <v-tooltip
                    :text="t('adminSubjects.inUse', { count: subject.bookCount })"
                    :disabled="subject.bookCount === 0"
                  >
                    <template #activator="{ props: tooltipProps }">
                      <span v-bind="tooltipProps">
                        <v-btn
                          icon="mdi-delete-outline"
                          size="small"
                          color="error"
                          variant="text"
                          :disabled="subject.bookCount > 0"
                          :aria-label="`${t('adminSubjects.delete')} ${subject.name}`"
                          @click="openDelete(subject)"
                        />
                      </span>
                    </template>
                  </v-tooltip>
                </td>
              </tr>
              <tr v-if="!loading && !filteredSubjects.length">
                <td colspan="3" class="text-center text-medium-emphasis py-8">
                  {{ t("adminSubjects.empty") }}
                </td>
              </tr>
              <tr v-if="loading && !subjects.length">
                <td colspan="3" class="text-center py-8">
                  <v-progress-circular indeterminate color="primary" />
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-container>
    </v-main>

    <v-dialog v-model="editDialog" max-width="480">
      <v-card rounded="xl">
        <v-card-title class="pa-5">
          {{ editing ? t("adminSubjects.editTitle") : t("adminSubjects.createTitle") }}
        </v-card-title>
        <v-card-text>
          <v-text-field
            v-model="form.name"
            :label="t('adminSubjects.name')"
            variant="outlined"
            maxlength="80"
            autofocus
            @keyup.enter="saveSubject"
          />
        </v-card-text>
        <v-card-actions class="px-5 pb-5">
          <v-spacer />
          <v-btn variant="text" :disabled="saving" @click="editDialog = false">
            {{ t("adminSubjects.cancel") }}
          </v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            :disabled="!form.name.trim()"
            @click="saveSubject"
          >
            {{ t("adminSubjects.save") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="440">
      <v-card rounded="xl">
        <v-card-title class="pa-5">{{ t("adminSubjects.deleteTitle") }}</v-card-title>
        <v-card-text>
          {{ t("adminSubjects.deleteMessage", { name: selectedSubject?.name || "" }) }}
        </v-card-text>
        <v-card-actions class="px-5 pb-5">
          <v-spacer />
          <v-btn variant="text" :disabled="deleting" @click="deleteDialog = false">
            {{ t("adminSubjects.cancel") }}
          </v-btn>
          <v-btn color="error" :loading="deleting" @click="deleteSubject">
            {{ t("adminSubjects.delete") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import AppHeader from "../../components/shared/AppHeader.vue";
import TeacherSidebar from "../../components/shared/TeacherSidebar.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import { api } from "../../services/api";

const { t } = useI18n();
const subjects = ref([]);
const search = ref("");
const loading = ref(false);
const saving = ref(false);
const deleting = ref(false);
const error = ref("");
const notice = ref("");
const editDialog = ref(false);
const deleteDialog = ref(false);
const editing = ref(null);
const selectedSubject = ref(null);
const form = ref({ name: "" });

const filteredSubjects = computed(() => {
  const query = search.value?.trim().toLocaleLowerCase();
  if (!query) return subjects.value;
  return subjects.value.filter((subject) =>
    subject.name.toLocaleLowerCase().includes(query),
  );
});

async function loadSubjects() {
  loading.value = true;
  error.value = "";
  try {
    subjects.value = await api("/books/subjects/manage");
  } catch (err) {
    error.value = err?.message || t("adminSubjects.loadError");
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editing.value = null;
  form.value = { name: "" };
  editDialog.value = true;
}

function openEdit(subject) {
  editing.value = subject;
  form.value = { name: subject.name };
  editDialog.value = true;
}

async function saveSubject() {
  const name = form.value.name.trim();
  if (!name || saving.value) return;
  saving.value = true;
  error.value = "";
  notice.value = "";
  try {
    if (editing.value) {
      await api(`/books/subjects/manage/${editing.value.id}`, {
        method: "PATCH",
        body: { name },
      });
      notice.value = t("adminSubjects.updated");
    } else {
      await api("/books/subjects/manage", { method: "POST", body: { name } });
      notice.value = t("adminSubjects.created");
    }
    editDialog.value = false;
    await loadSubjects();
  } catch (err) {
    error.value = err?.message || t("adminSubjects.loadError");
  } finally {
    saving.value = false;
  }
}

function openDelete(subject) {
  selectedSubject.value = subject;
  deleteDialog.value = true;
}

async function deleteSubject() {
  if (!selectedSubject.value || deleting.value) return;
  deleting.value = true;
  error.value = "";
  notice.value = "";
  try {
    await api(`/books/subjects/manage/${selectedSubject.value.id}`, {
      method: "DELETE",
    });
    deleteDialog.value = false;
    notice.value = t("adminSubjects.deleted");
    await loadSubjects();
  } catch (err) {
    error.value = err?.message || t("adminSubjects.loadError");
  } finally {
    deleting.value = false;
  }
}

onMounted(loadSubjects);
</script>
