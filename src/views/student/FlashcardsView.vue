<template>
  <StudentDashboardLayout>
    <v-container class="py-6 px-4 px-md-8" style="max-width: 1120px">
      <div class="flashcards-page">
        <PageHeader
          :tag="t('flashcards.eyebrow')"
          :title="t('flashcards.title')"
          :subtitle="t('flashcards.subtitle')"
        >
          <template #actions>
            <div class="d-flex flex-wrap ga-2">
              <v-btn
                v-if="flashcardStore.stats.dueToday > 0"
                color="warning"
                variant="flat"
                rounded="pill"
                prepend-icon="mdi-play-circle-outline"
                class="font-weight-bold text-none"
                @click="router.push('/student/flashcards/decks/all/review')"
              >
                {{
                  t("flashcards.reviewAllDue", {
                    count: flashcardStore.stats.dueToday,
                  })
                }}
              </v-btn>
              <v-btn
                color="primary"
                variant="flat"
                rounded="pill"
                prepend-icon="mdi-plus"
                class="font-weight-bold text-none"
                @click="openCreateDialog"
              >
                {{ t("flashcards.createDeck") }}
              </v-btn>
            </div>
          </template>
        </PageHeader>

        <div class="d-flex flex-wrap ga-2 mb-5">
          <v-chip
            color="primary"
            variant="tonal"
            prepend-icon="mdi-cards-outline"
          >
            {{
              t("flashcards.statsDecks", {
                count: flashcardStore.stats.totalDecks,
              })
            }}
          </v-chip>
          <v-chip
            color="info"
            variant="tonal"
            prepend-icon="mdi-card-text-outline"
          >
            {{
              t("flashcards.statsCards", {
                count: flashcardStore.stats.totalCards,
              })
            }}
          </v-chip>
          <v-chip
            color="warning"
            variant="tonal"
            prepend-icon="mdi-clock-outline"
          >
            {{
              t("flashcards.statsDue", { count: flashcardStore.stats.dueToday })
            }}
          </v-chip>
          <v-chip
            color="success"
            variant="tonal"
            prepend-icon="mdi-check-decagram-outline"
          >
            {{
              t("flashcards.statsMastered", {
                count: flashcardStore.stats.mastered,
              })
            }}
          </v-chip>
        </div>

        <v-alert v-if="loadError" type="error" variant="tonal" class="mb-4">
          {{ loadError }}
        </v-alert>

        <FilterChips
          v-if="availableSubjectOptions.length"
          :model-value="selectedSubject"
          :items="subjectFilterOptions"
          :title="t('flashcards.subjectFilter')"
          class="mb-5"
          @change="handleSubjectChange"
        />

        <div v-if="flashcardStore.loadingDecks" class="py-10 text-center">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <EmptyState
          v-else-if="!flashcardStore.decks.length"
          :title="t('flashcards.emptyTitle')"
          :description="t('flashcards.emptyDescription')"
          icon="mdi-cards-outline"
          :action-label="t('flashcards.createDeck')"
          @action="openCreateDialog"
        />

        <template v-else>
          <v-row>
            <v-col
              v-for="deck in pagedDecks"
              :key="deck.id"
              cols="12"
              sm="6"
              lg="4"
            >
              <v-card
                class="deck-card rounded-xl pa-5 h-100 d-flex flex-column justify-space-between bg-white"
                elevation="0"
              >
                <div>
                  <div
                    class="d-flex align-start justify-space-between ga-2 mb-2"
                  >
                    <v-chip
                      v-if="deck.subject"
                      size="x-small"
                      color="primary"
                      variant="tonal"
                      class="font-weight-bold"
                    >
                      {{ getSubjectLabel(deck.subject, t) }}
                    </v-chip>
                    <span v-else />
                    <div class="d-flex align-center ga-1">
                      <v-btn
                        icon="mdi-pencil-outline"
                        size="x-small"
                        variant="text"
                        :aria-label="t('flashcards.editDeck')"
                        @click="openEditDialog(deck)"
                      />
                      <v-btn
                        icon="mdi-delete-outline"
                        size="x-small"
                        variant="text"
                        color="error"
                        :aria-label="t('flashcards.deleteDeck')"
                        @click="confirmDelete(deck)"
                      />
                    </div>
                  </div>

                  <h3 class="text-h6 font-weight-bold text-primary mb-2">
                    {{ deck.title }}
                  </h3>

                  <div class="d-flex flex-wrap ga-2 mb-3">
                    <v-chip size="small" variant="tonal" color="info">
                      {{
                        t("flashcards.cardsCount", {
                          count: deck.totalCards ?? 0,
                        })
                      }}
                    </v-chip>
                    <v-chip
                      v-if="(deck.dueCount ?? 0) > 0"
                      size="small"
                      variant="flat"
                      color="warning"
                      class="font-weight-bold"
                    >
                      {{ t("flashcards.dueCount", { count: deck.dueCount }) }}
                    </v-chip>
                  </div>

                  <div class="mb-4">
                    <div
                      class="d-flex justify-space-between text-caption text-secondary mb-1"
                    >
                      <span>{{
                        t("flashcards.masteredProgress", {
                          mastered: deck.masteredCount ?? 0,
                          total: deck.totalCards ?? 0,
                        })
                      }}</span>
                      <span>{{ masteryPercent(deck) }}%</span>
                    </div>
                    <v-progress-linear
                      :model-value="masteryPercent(deck)"
                      color="success"
                      bg-color="grey-lighten-3"
                      height="8"
                      rounded
                    />
                  </div>
                </div>

                <div class="d-flex ga-2 pt-2">
                  <v-btn
                    color="primary"
                    variant="flat"
                    rounded="pill"
                    class="flex-grow-1 font-weight-bold text-none"
                    :disabled="!deck.dueCount"
                    @click="
                      router.push(`/student/flashcards/decks/${deck.id}/review`)
                    "
                  >
                    {{ t("flashcards.reviewDeck") }}
                  </v-btn>
                  <v-btn
                    color="primary"
                    variant="tonal"
                    rounded="pill"
                    class="font-weight-bold text-none"
                    @click="router.push(`/student/flashcards/decks/${deck.id}`)"
                  >
                    {{ t("flashcards.openDeck") }}
                  </v-btn>
                </div>
              </v-card>
            </v-col>
          </v-row>

          <ListPagination
            v-model="page"
            :total="flashcardStore.decks.length"
            :page-size="PAGE_SIZE"
          />
        </template>

        <v-dialog v-model="deckDialogOpen" max-width="460">
          <v-card class="rounded-xl pa-5">
            <h3 class="text-h6 font-weight-bold text-primary mb-4">
              {{
                editingDeck
                  ? t("flashcards.editDeck")
                  : t("flashcards.createDeck")
              }}
            </h3>
            <v-text-field
              v-model="deckForm.title"
              :label="t('flashcards.deckTitleLabel')"
              variant="outlined"
              maxlength="120"
              counter="120"
              autofocus
              class="mb-2"
            />
            <v-select
              v-model="deckForm.subject"
              :items="subjectOptions"
              item-title="title"
              item-value="value"
              :label="t('flashcards.deckSubjectLabel')"
              variant="outlined"
              :placeholder="t('flashcards.subjectPlaceholder')"
            />
            <v-alert
              v-if="dialogError"
              type="error"
              variant="tonal"
              class="mt-2"
            >
              {{ dialogError }}
            </v-alert>
            <div class="d-flex justify-end ga-2 mt-4">
              <v-btn
                variant="text"
                class="text-none"
                @click="deckDialogOpen = false"
              >
                {{ t("flashcards.cancel") }}
              </v-btn>
              <v-btn
                color="primary"
                variant="flat"
                rounded="pill"
                class="font-weight-bold text-none px-5"
                :loading="savingDeck"
                :disabled="!deckForm.title.trim()"
                @click="saveDeck"
              >
                {{ t("flashcards.save") }}
              </v-btn>
            </div>
          </v-card>
        </v-dialog>

        <ConfirmDialog
          v-model="deleteDialogOpen"
          :title="t('flashcards.deleteDeck')"
          :message="
            t('flashcards.deleteDeckConfirm', {
              title: deletingDeck?.title || '',
            })
          "
          @confirm="handleDeleteDeck"
        />
      </div>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useFlashcardStore } from "../../stores/flashcards";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import EmptyState from "../../components/shared/EmptyState.vue";
import ConfirmDialog from "../../components/shared/ConfirmDialog.vue";
import ListPagination from "../../components/shared/ListPagination.vue";
import FilterChips from "../../components/shared/FilterChips.vue";
import { api } from "../../services/api";
import {
  buildDeckSubjectFilterOptions,
  buildFlashcardSubjectOptions,
  fetchBaseSubjects,
  getSubjectLabel,
  getSubjectOptionValue,
  normalizeSubject,
} from "../../config/subjects.config.js";

const PAGE_SIZE = 12;

const router = useRouter();
const { t } = useI18n();
const flashcardStore = useFlashcardStore();

const page = ref(1);
const loadError = ref("");
const baseSubjects = ref([]);
const bookSubjects = ref([]);
const selectedSubject = ref(null);
const availableDeckSubjects = ref([]);
const deckDialogOpen = ref(false);
const editingDeck = ref(null);
const deckForm = ref({ title: "", subject: "" });
const savingDeck = ref(false);
const dialogError = ref("");

const deleteDialogOpen = ref(false);
const deletingDeck = ref(null);

const subjectOptions = computed(() =>
  buildFlashcardSubjectOptions(
    baseSubjects.value,
    bookSubjects.value,
    t,
    t("flashcards.noSubject"),
    editingDeck.value?.subject || "",
  ),
);
const subjectFilterOptions = computed(() => [
  { label: t("flashcards.allSubjects"), value: null },
  ...buildDeckSubjectFilterOptions(
    availableDeckSubjects.value.map((subject) => ({ subject })),
    t,
  ),
]);
const availableSubjectOptions = computed(() =>
  buildDeckSubjectFilterOptions(
    availableDeckSubjects.value.map((subject) => ({ subject })),
    t,
  ),
);

const pagedDecks = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE;
  return flashcardStore.decks.slice(start, start + PAGE_SIZE);
});

function masteryPercent(deck) {
  const total = Number(deck.totalCards ?? 0);
  if (!total) return 0;
  return Math.round(((deck.masteredCount ?? 0) / total) * 100);
}

function openCreateDialog() {
  editingDeck.value = null;
  deckForm.value = { title: "", subject: "" };
  dialogError.value = "";
  deckDialogOpen.value = true;
}

function openEditDialog(deck) {
  editingDeck.value = deck;
  const options = buildFlashcardSubjectOptions(
    baseSubjects.value,
    bookSubjects.value,
    t,
    t("flashcards.noSubject"),
    deck.subject || "",
  );
  deckForm.value = {
    title: deck.title || "",
    subject: getSubjectOptionValue(deck.subject, options),
  };
  dialogError.value = "";
  deckDialogOpen.value = true;
}

async function reloadDecks() {
  await flashcardStore.loadDecks();
  availableDeckSubjects.value = buildDeckSubjectFilterOptions(
    flashcardStore.decks,
    t,
  ).map((option) => option.value);
  if (
    selectedSubject.value &&
    !availableSubjectOptions.value.some(
      (option) =>
        normalizeSubject(option.value) === normalizeSubject(selectedSubject.value),
    )
  ) {
    selectedSubject.value = null;
  }
  if (selectedSubject.value) {
    await flashcardStore.loadDecks(selectedSubject.value);
  }
}

async function handleSubjectChange(subject) {
  selectedSubject.value = subject;
  page.value = 1;
  try {
    await flashcardStore.loadDecks(subject || undefined);
  } catch (err) {
    loadError.value = err?.message || t("flashcards.loadError");
  }
}

async function saveDeck() {
  const title = deckForm.value.title.trim();
  if (!title) return;
  savingDeck.value = true;
  dialogError.value = "";
  try {
    const payload = {
      title,
      subject: deckForm.value.subject || null,
    };
    if (editingDeck.value) {
      await flashcardStore.updateDeck(editingDeck.value.id, payload);
    } else {
      await flashcardStore.createDeck(payload);
    }
    await reloadDecks();
    deckDialogOpen.value = false;
  } catch (err) {
    dialogError.value = err?.message || t("flashcards.saveError");
  } finally {
    savingDeck.value = false;
  }
}

function confirmDelete(deck) {
  deletingDeck.value = deck;
  deleteDialogOpen.value = true;
}

async function handleDeleteDeck() {
  if (!deletingDeck.value) return;
  try {
    await flashcardStore.deleteDeck(deletingDeck.value.id);
    await reloadDecks();
    deleteDialogOpen.value = false;
    deletingDeck.value = null;
  } catch (err) {
    loadError.value = err?.message || t("flashcards.loadError");
  }
}

onMounted(async () => {
  try {
    const [, , subjects, configuredSubjects] = await Promise.all([
      flashcardStore.loadDecks(),
      flashcardStore.loadStats(),
      api("/books/subjects"),
      fetchBaseSubjects(),
    ]);
    bookSubjects.value = Array.isArray(subjects) ? subjects : [];
    baseSubjects.value = Array.isArray(configuredSubjects)
      ? configuredSubjects
      : [];
    availableDeckSubjects.value = buildDeckSubjectFilterOptions(
      flashcardStore.decks,
      t,
    ).map((option) => option.value);
  } catch (err) {
    loadError.value = err?.message || t("flashcards.loadError");
  }
});
</script>

<style scoped>
.deck-card {
  border: 1px solid #e4ecf7;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
}

.deck-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(15, 36, 71, 0.06) !important;
}
</style>
