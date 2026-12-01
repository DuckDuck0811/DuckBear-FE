<template>
  <StudentDashboardLayout>
    <v-container class="py-6 px-4 px-md-8" style="max-width: 1120px">
      <div class="flashcard-deck-page">
        <PageHeader
          :tag="deck?.subject || t('flashcards.eyebrow')"
          :title="deck?.title || t('flashcards.title')"
          :subtitle="
            deck
              ? t('flashcards.masteredProgress', {
                  mastered: deck.masteredCount ?? 0,
                  total: deck.totalCards ?? 0,
                })
              : ''
          "
        >
          <template #actions>
            <div class="d-flex flex-wrap ga-2">
              <v-btn
                variant="tonal"
                color="primary"
                rounded="pill"
                prepend-icon="mdi-arrow-left"
                class="font-weight-bold text-none"
                @click="router.push('/student/flashcards')"
              >
                {{ t("flashcards.backToDecks") }}
              </v-btn>
              <v-btn
                v-if="deck"
                color="primary"
                variant="flat"
                rounded="pill"
                prepend-icon="mdi-play-circle-outline"
                class="font-weight-bold text-none"
                :disabled="!deck.dueCount"
                @click="
                  router.push(`/student/flashcards/decks/${deck.id}/review`)
                "
              >
                {{ t("flashcards.reviewDeck") }} ({{ deck.dueCount ?? 0 }})
              </v-btn>
            </div>
          </template>
        </PageHeader>

        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
          {{ errorMessage }}
        </v-alert>

        <v-alert
          v-if="statusNotice"
          type="info"
          variant="tonal"
          closable
          class="mb-4"
          @click:close="statusNotice = ''"
        >
          {{ statusNotice }}
        </v-alert>

        <v-card class="rounded-xl pa-5 mb-6 bg-white deck-panel" elevation="0">
          <v-tabs v-model="addTab" color="primary" class="mb-4">
            <v-tab value="quick">{{ t("flashcards.quickAddTab") }}</v-tab>
            <v-tab value="bulk">{{ t("flashcards.bulkPasteTab") }}</v-tab>
          </v-tabs>

          <v-window v-model="addTab">
            <v-window-item value="quick" class="pt-2">
              <v-row dense>
                <v-col cols="12" md="4">
                  <v-text-field
                    v-model="quickForm.front"
                    :label="t('flashcards.frontLabel')"
                    variant="outlined"
                    autocomplete="off"
                    maxlength="500"
                    counter="500"
                    density="comfortable"
                    @focus="setQuickFocus('front', $event)"
                  />
                </v-col>
                <v-col cols="12" md="4">
                  <v-text-field
                    v-model="quickForm.back"
                    :label="t('flashcards.backLabel')"
                    variant="outlined"
                    autocomplete="off"
                    maxlength="500"
                    counter="500"
                    density="comfortable"
                    @focus="setQuickFocus('back', $event)"
                  />
                </v-col>
                <v-col cols="12" md="4">
                  <v-text-field
                    v-model="quickForm.example"
                    :label="t('flashcards.exampleLabel')"
                    variant="outlined"
                    autocomplete="off"
                    maxlength="300"
                    counter="300"
                    density="comfortable"
                    @focus="setQuickFocus('example', $event)"
                  />
                </v-col>
              </v-row>
              <SymbolPalette
                :subject="deck?.subject"
                @insert="insertIntoQuickForm"
              />
              <div class="d-flex justify-end mt-2">
                <v-btn
                  color="primary"
                  variant="flat"
                  rounded="pill"
                  prepend-icon="mdi-plus"
                  class="font-weight-bold text-none px-5"
                  :loading="addingCards"
                  :disabled="!quickForm.front.trim() || !quickForm.back.trim()"
                  @click="submitQuickCard"
                >
                  {{ t("flashcards.addCardBtn") }}
                </v-btn>
              </div>
            </v-window-item>

            <v-window-item value="bulk">
              <v-textarea
                v-model="bulkText"
                :placeholder="t('flashcards.bulkPlaceholder')"
                :hint="t('flashcards.bulkHint')"
                persistent-hint
                variant="outlined"
                rows="5"
                auto-grow
                class="mb-3"
                @focus="bulkActiveEl = $event.target"
              />
              <SymbolPalette
                :subject="deck?.subject"
                @insert="insertIntoBulkText"
              />

              <v-alert
                v-if="bulkParsed.invalidLines.length"
                type="warning"
                variant="tonal"
                density="compact"
                class="mb-3"
              >
                {{
                  t("flashcards.bulkInvalidWarning", {
                    count: bulkParsed.invalidLines.length,
                  })
                }}
              </v-alert>

              <div v-if="bulkParsed.cards.length" class="mb-3">
                <div class="text-subtitle-2 font-weight-bold text-primary mb-2">
                  {{
                    t("flashcards.bulkPreviewTitle", {
                      count: bulkParsed.cards.length,
                    })
                  }}
                </div>
                <v-table
                  density="compact"
                  class="bulk-preview-table rounded-lg"
                >
                  <thead>
                    <tr>
                      <th>{{ t("flashcards.frontLabel") }}</th>
                      <th>{{ t("flashcards.backLabel") }}</th>
                      <th>{{ t("flashcards.exampleLabel") }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(item, idx) in bulkParsed.cards.slice(0, 20)"
                      :key="idx"
                    >
                      <td>{{ item.front }}</td>
                      <td>{{ item.back }}</td>
                      <td class="text-secondary">{{ item.example || "—" }}</td>
                    </tr>
                  </tbody>
                </v-table>
              </div>

              <div class="d-flex justify-end">
                <v-btn
                  color="primary"
                  variant="flat"
                  rounded="pill"
                  class="font-weight-bold text-none px-5"
                  :loading="addingCards"
                  :disabled="!bulkParsed.cards.length"
                  @click="submitBulkCards"
                >
                  {{
                    t("flashcards.saveBulkBtn", {
                      count: Math.min(bulkParsed.cards.length, 100),
                    })
                  }}
                </v-btn>
              </div>
            </v-window-item>
          </v-window>
        </v-card>

        <div class="mb-4">
          <v-text-field
            v-model="searchQuery"
            :placeholder="t('flashcards.searchPlaceholder')"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
            bg-color="white"
          />
        </div>

        <div v-if="loading" class="py-10 text-center">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <EmptyState
          v-else-if="!cards.length"
          :title="t('flashcards.emptyCardsTitle')"
          :description="t('flashcards.emptyCardsDescription')"
          icon="mdi-card-plus-outline"
        />

        <EmptyState
          v-else-if="!filteredCards.length"
          :title="t('flashcards.noSearchResults')"
          icon="mdi-magnify"
        />

        <template v-else>
          <v-row>
            <v-col v-for="card in pagedCards" :key="card.id" cols="12" md="6">
              <v-card
                class="card-row rounded-xl pa-4 bg-white h-100"
                elevation="0"
              >
                <div class="d-flex align-start justify-space-between ga-2 mb-2">
                  <div class="d-flex flex-wrap align-center ga-2">
                    <v-chip
                      size="x-small"
                      :color="
                        card.status === 'MASTERED' ? 'success' : 'primary'
                      "
                      variant="tonal"
                      class="font-weight-bold"
                    >
                      {{
                        card.status === "MASTERED"
                          ? t("flashcards.masteredBadge")
                          : t("flashcards.boxLabel", { box: card.box })
                      }}
                    </v-chip>
                    <span
                      v-if="card.correctStreak > 0"
                      class="text-caption text-secondary"
                    >
                      {{
                        t("flashcards.streakLabel", {
                          count: card.correctStreak,
                        })
                      }}
                    </span>
                  </div>

                  <div class="d-flex align-center ga-1">
                    <v-btn
                      v-if="canSpeak"
                      icon="mdi-volume-high"
                      size="x-small"
                      variant="text"
                      color="primary"
                      :aria-label="t('flashcards.speak')"
                      @click="speakText(card.front)"
                    />
                    <v-btn
                      icon="mdi-pencil-outline"
                      size="x-small"
                      variant="text"
                      :aria-label="t('flashcards.editCardTitle')"
                      @click="openEditCard(card)"
                    />
                    <v-btn
                      icon="mdi-delete-outline"
                      size="x-small"
                      variant="text"
                      color="error"
                      :aria-label="t('flashcards.deleteCardConfirm')"
                      @click="confirmDeleteCard(card)"
                    />
                  </div>
                </div>

                <div
                  class="flashcard-copy text-subtitle-1 font-weight-bold text-primary mb-1"
                >
                  {{ card.front }}
                </div>
                <div class="flashcard-copy text-body-2 mb-1">
                  {{ card.back }}
                </div>
                <div
                  v-if="card.example"
                  class="flashcard-copy text-caption text-secondary"
                >
                  {{ t("flashcards.examplePrefix") }} {{ card.example }}
                </div>
              </v-card>
            </v-col>
          </v-row>

          <ListPagination
            v-model="page"
            :total="filteredCards.length"
            :page-size="PAGE_SIZE"
          />
        </template>

        <v-dialog v-model="editDialogOpen" max-width="480">
          <v-card class="rounded-xl pa-5">
            <h3 class="text-h6 font-weight-bold text-primary mb-4">
              {{ t("flashcards.editCardTitle") }}
            </h3>
            <v-text-field
              v-model="editForm.front"
              :label="t('flashcards.frontLabel')"
              variant="outlined"
              maxlength="500"
              counter="500"
              class="mb-2"
              @focus="setEditFocus('front', $event)"
            />
            <v-text-field
              v-model="editForm.back"
              :label="t('flashcards.backLabel')"
              variant="outlined"
              maxlength="500"
              counter="500"
              class="mb-2"
              @focus="setEditFocus('back', $event)"
            />
            <v-text-field
              v-model="editForm.example"
              :label="t('flashcards.exampleLabel')"
              variant="outlined"
              maxlength="300"
              counter="300"
              @focus="setEditFocus('example', $event)"
            />
            <SymbolPalette
              :subject="deck?.subject"
              @insert="insertIntoEditForm"
            />
            <div class="d-flex justify-end ga-2 mt-4">
              <v-btn
                variant="text"
                class="text-none"
                @click="editDialogOpen = false"
              >
                {{ t("flashcards.cancel") }}
              </v-btn>
              <v-btn
                color="primary"
                variant="flat"
                rounded="pill"
                class="font-weight-bold text-none px-5"
                :loading="savingCard"
                :disabled="!editForm.front.trim() || !editForm.back.trim()"
                @click="saveEditCard"
              >
                {{ t("flashcards.save") }}
              </v-btn>
            </div>
          </v-card>
        </v-dialog>

        <ConfirmDialog
          v-model="deleteDialogOpen"
          :title="t('flashcards.editCardTitle')"
          :message="t('flashcards.deleteCardConfirm')"
          @confirm="handleDeleteCard"
        />
      </div>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import {
  addFlashcards,
  deleteFlashcard,
  getFlashcardDeck,
  updateFlashcard,
} from "../../services/flashcards";
import { useFlashcardStore } from "../../stores/flashcards";
import { parseBulkFlashcardLines } from "../../utils/flashcardParsing";
import { findTtsVoice, getTtsLangForSubject } from "../../utils/lessonParsing";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import EmptyState from "../../components/shared/EmptyState.vue";
import ConfirmDialog from "../../components/shared/ConfirmDialog.vue";
import ListPagination from "../../components/shared/ListPagination.vue";
import SymbolPalette from "../../components/flashcards/SymbolPalette.vue";
import { computeCursorInsertion } from "../../utils/cursorInsert.js";

const PAGE_SIZE = 20;

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const flashcardStore = useFlashcardStore();

const deckId = computed(() => Number(route.params.id));
const deck = ref(null);
const cards = ref([]);
const loading = ref(false);
const errorMessage = ref("");
const statusNotice = ref("");

const addTab = ref("quick");
const quickForm = ref({ front: "", back: "", example: "" });
const bulkText = ref("");
const addingCards = ref(false);

const searchQuery = ref("");
const page = ref(1);

const editDialogOpen = ref(false);
const editingCard = ref(null);
const editForm = ref({ front: "", back: "", example: "" });
const savingCard = ref(false);

const deleteDialogOpen = ref(false);
const deletingCard = ref(null);

const availableVoices = ref([]);
const quickActiveField = ref("front");
const quickActiveEl = ref(null);
const bulkActiveEl = ref(null);
const editActiveField = ref("front");
const editActiveEl = ref(null);

function setQuickFocus(field, event) {
  quickActiveField.value = field;
  quickActiveEl.value = event?.target || null;
}

function setEditFocus(field, event) {
  editActiveField.value = field;
  editActiveEl.value = event?.target || null;
}

async function applyInsertion(el, currentVal, setter, { text, cursorOffset }) {
  const { nextValue, nextCursor } = computeCursorInsertion(
    el,
    currentVal,
    text,
    cursorOffset,
  );
  setter(nextValue);
  await nextTick();
  if (el && typeof el.focus === "function") {
    el.focus();
    if (typeof el.setSelectionRange === "function") {
      el.setSelectionRange(nextCursor, nextCursor);
    }
  }
}

function insertIntoQuickForm(payload) {
  const field = quickActiveField.value || "front";
  applyInsertion(
    quickActiveEl.value,
    quickForm.value[field],
    (val) => {
      quickForm.value[field] = val;
    },
    payload,
  );
}

function insertIntoBulkText(payload) {
  applyInsertion(
    bulkActiveEl.value,
    bulkText.value,
    (val) => {
      bulkText.value = val;
    },
    payload,
  );
}

function insertIntoEditForm(payload) {
  const field = editActiveField.value || "front";
  applyInsertion(
    editActiveEl.value,
    editForm.value[field],
    (val) => {
      editForm.value[field] = val;
    },
    payload,
  );
}

const bulkParsed = computed(() => parseBulkFlashcardLines(bulkText.value));

const filteredCards = computed(() => {
  const q = (searchQuery.value || "").trim().toLowerCase();
  if (!q) return cards.value;
  return cards.value.filter(
    (c) =>
      c.front.toLowerCase().includes(q) ||
      c.back.toLowerCase().includes(q) ||
      (c.example && c.example.toLowerCase().includes(q)),
  );
});

const pagedCards = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE;
  return filteredCards.value.slice(start, start + PAGE_SIZE);
});

watch(searchQuery, () => {
  page.value = 1;
});

const canSpeak = computed(() => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  const lang = getTtsLangForSubject(deck.value?.subject);
  return Boolean(findTtsVoice(availableVoices.value, lang));
});

function refreshVoices() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    availableVoices.value = window.speechSynthesis.getVoices();
  }
}

function speakText(text) {
  if (
    !text ||
    typeof window === "undefined" ||
    !("speechSynthesis" in window)
  ) {
    return;
  }
  window.speechSynthesis.cancel();
  const lang = getTtsLangForSubject(deck.value?.subject);
  const voice = findTtsVoice(window.speechSynthesis.getVoices(), lang);
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

async function loadDeck() {
  loading.value = true;
  errorMessage.value = "";
  try {
    const data = await getFlashcardDeck(deckId.value);
    deck.value = data;
    cards.value = Array.isArray(data?.cards) ? data.cards : [];
  } catch (err) {
    errorMessage.value = err?.message || t("flashcards.loadError");
  } finally {
    loading.value = false;
  }
}

async function submitQuickCard() {
  const front = quickForm.value.front.trim();
  const back = quickForm.value.back.trim();
  const example = quickForm.value.example.trim();
  if (!front || !back) return;
  addingCards.value = true;
  errorMessage.value = "";
  try {
    const res = await addFlashcards(deckId.value, [{ front, back, example }]);
    quickForm.value = { front: "", back: "", example: "" };
    showAddNotice(res);
    await Promise.all([loadDeck(), flashcardStore.loadStats()]);
  } catch (err) {
    errorMessage.value = err?.message || t("flashcards.saveError");
  } finally {
    addingCards.value = false;
  }
}

async function submitBulkCards() {
  const batch = bulkParsed.value.cards.slice(0, 100);
  if (!batch.length) return;
  addingCards.value = true;
  errorMessage.value = "";
  try {
    const res = await addFlashcards(deckId.value, batch);
    bulkText.value = "";
    showAddNotice(res);
    await Promise.all([loadDeck(), flashcardStore.loadStats()]);
  } catch (err) {
    errorMessage.value = err?.message || t("flashcards.saveError");
  } finally {
    addingCards.value = false;
  }
}

function showAddNotice(res) {
  const created = res?.createdCount ?? 0;
  const skipped = res?.skippedCount ?? 0;
  statusNotice.value =
    skipped > 0
      ? t("flashcards.cardsAddedWithSkipped", { created, skipped })
      : t("flashcards.cardsAdded", { created });
}

function openEditCard(card) {
  editingCard.value = card;
  editForm.value = {
    front: card.front,
    back: card.back,
    example: card.example || "",
  };
  editDialogOpen.value = true;
}

async function saveEditCard() {
  if (!editingCard.value) return;
  savingCard.value = true;
  errorMessage.value = "";
  try {
    await updateFlashcard(editingCard.value.id, {
      front: editForm.value.front.trim(),
      back: editForm.value.back.trim(),
      example: editForm.value.example.trim(),
    });
    editDialogOpen.value = false;
    await loadDeck();
  } catch (err) {
    errorMessage.value = err?.message || t("flashcards.saveError");
  } finally {
    savingCard.value = false;
  }
}

function confirmDeleteCard(card) {
  deletingCard.value = card;
  deleteDialogOpen.value = true;
}

async function handleDeleteCard() {
  if (!deletingCard.value) return;
  try {
    await deleteFlashcard(deletingCard.value.id);
    deleteDialogOpen.value = false;
    deletingCard.value = null;
    await Promise.all([loadDeck(), flashcardStore.loadStats()]);
  } catch (err) {
    errorMessage.value = err?.message || t("flashcards.saveError");
  }
}

onMounted(() => {
  loadDeck();
  refreshVoices();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
  }
});

onBeforeUnmount(() => {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.removeEventListener("voiceschanged", refreshVoices);
    window.speechSynthesis.cancel();
  }
});
</script>

<style scoped>
.deck-panel,
.card-row {
  border: 1px solid #e4ecf7;
}

.flashcard-copy {
  letter-spacing: normal;
}

.bulk-preview-table {
  border: 1px solid #e4ecf7;
  max-height: 240px;
  overflow-y: auto;
}
</style>
