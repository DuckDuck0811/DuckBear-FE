<template>
  <StudentDashboardLayout>
    <v-container class="py-6 px-4 px-md-8" style="max-width: 1120px">
      <div class="flashcard-review-page">
        <PageHeader
          :tag="deckSubject || t('flashcards.eyebrow')"
          :title="deckTitle || t('flashcards.reviewAllTitle')"
        >
          <template #actions>
            <v-btn
              variant="tonal"
              color="primary"
              rounded="pill"
              prepend-icon="mdi-arrow-left"
              class="font-weight-bold text-none"
              @click="goBack"
            >
              {{ t("flashcards.backToDecks") }}
            </v-btn>
          </template>
        </PageHeader>

        <div v-if="loading" class="py-12 text-center">
          <v-progress-circular indeterminate color="primary" size="40" />
        </div>

        <v-alert
          v-else-if="loadError"
          type="error"
          variant="tonal"
          class="mb-4"
        >
          {{ loadError }}
        </v-alert>

        <EmptyState
          v-else-if="noDueCards && !sessionFinished"
          :title="t('flashcards.noDueTitle')"
          :description="t('flashcards.noDueDescription')"
          icon="mdi-check-decagram-outline"
          :action-label="t('flashcards.backToDecks')"
          @action="goBack"
        />

        <v-card
          v-else-if="sessionFinished"
          class="summary-card rounded-xl pa-6 pa-md-8 mx-auto text-center bg-white"
          elevation="0"
          max-width="560"
        >
          <v-icon
            icon="mdi-party-popper"
            color="primary"
            size="56"
            class="mb-3"
          />
          <h2 class="text-h5 font-weight-black text-primary mb-5">
            {{ t("flashcards.summaryTitle") }}
          </h2>

          <v-row dense class="mb-6">
            <v-col cols="6" sm="3">
              <div class="stat-box pa-3 rounded-lg">
                <div class="text-h5 font-weight-black text-success">
                  {{ summary.remembered }}
                </div>
                <div class="text-caption text-secondary">
                  {{ t("flashcards.summaryRemembered") }}
                </div>
              </div>
            </v-col>
            <v-col cols="6" sm="3">
              <div class="stat-box pa-3 rounded-lg">
                <div class="text-h5 font-weight-black text-warning">
                  {{ summary.forgot }}
                </div>
                <div class="text-caption text-secondary">
                  {{ t("flashcards.summaryForgot") }}
                </div>
              </div>
            </v-col>
            <v-col cols="6" sm="3">
              <div class="stat-box pa-3 rounded-lg">
                <div class="text-h5 font-weight-black text-primary">
                  +{{ summary.xp }}
                </div>
                <div class="text-caption text-secondary">
                  {{ t("flashcards.summaryXp") }}
                </div>
              </div>
            </v-col>
            <v-col cols="6" sm="3">
              <div class="stat-box pa-3 rounded-lg">
                <div class="text-h5 font-weight-black text-info">
                  {{ summary.mastered }}
                </div>
                <div class="text-caption text-secondary">
                  {{ t("flashcards.summaryMastered") }}
                </div>
              </div>
            </v-col>
          </v-row>

          <div class="d-flex flex-wrap justify-center ga-3">
            <v-btn
              v-if="hasMoreDue"
              color="primary"
              variant="flat"
              rounded="pill"
              class="font-weight-bold text-none px-5"
              @click="restartSession"
            >
              {{ t("flashcards.reviewMoreBtn") }}
            </v-btn>
            <v-btn
              color="primary"
              variant="tonal"
              rounded="pill"
              class="font-weight-bold text-none px-5"
              @click="goBack"
            >
              {{ t("flashcards.backToDecks") }}
            </v-btn>
          </div>
        </v-card>

        <div v-else-if="currentCard" class="review-stage mx-auto">
          <div class="d-flex justify-space-between align-center mb-2">
            <span class="text-subtitle-2 font-weight-bold text-primary">
              {{
                t("flashcards.progressLabel", {
                  current: currentIndex + 1,
                  total: cards.length,
                })
              }}
            </span>
            <v-chip size="small" color="primary" variant="tonal">
              {{ t("flashcards.boxLabel", { box: currentCard.box }) }}
            </v-chip>
          </div>

          <v-progress-linear
            :model-value="((currentIndex + 1) / cards.length) * 100"
            color="primary"
            bg-color="grey-lighten-3"
            height="8"
            rounded
            class="mb-5"
          />

          <v-alert v-if="reviewError" type="error" variant="tonal" class="mb-4">
            <div
              class="d-flex align-center justify-space-between ga-2 flex-wrap"
            >
              <span>{{ reviewError }}</span>
              <v-btn
                size="small"
                color="error"
                variant="flat"
                class="text-none font-weight-bold"
                :loading="isSubmitting"
                @click="retryLastReview"
              >
                {{ t("flashcards.retry") }}
              </v-btn>
            </div>
          </v-alert>

          <div
            class="flip-scene mb-5"
            role="button"
            tabindex="0"
            :aria-label="t('flashcards.tapToFlip')"
            @click="toggleFlip"
            @keydown.enter.prevent="toggleFlip"
            @keydown.space.prevent="toggleFlip"
          >
            <div class="flip-card" :class="{ 'is-flipped': isFlipped }">
              <v-card
                class="flip-face flip-front rounded-xl pa-6 pa-md-8 d-flex flex-column justify-space-between bg-white"
                elevation="0"
              >
                <div class="d-flex justify-space-between align-center">
                  <span class="text-caption font-weight-bold text-secondary">
                    {{ t("flashcards.frontSide") }}
                  </span>
                  <v-btn
                    v-if="canSpeak"
                    icon="mdi-volume-high"
                    size="small"
                    variant="tonal"
                    color="primary"
                    :aria-label="t('flashcards.speak')"
                    @click.stop="speakText(currentCard.front)"
                  />
                </div>

                <div class="text-center my-auto py-6">
                  <div class="card-main-text font-weight-black text-primary">
                    {{ currentCard.front }}
                  </div>
                </div>

                <div class="text-center text-caption text-secondary">
                  {{ t("flashcards.tapToFlip") }}
                </div>
              </v-card>

              <v-card
                class="flip-face flip-back rounded-xl pa-6 pa-md-8 d-flex flex-column justify-space-between bg-white"
                elevation="0"
              >
                <div class="d-flex justify-space-between align-center">
                  <span class="text-caption font-weight-bold text-secondary">
                    {{ t("flashcards.backSide") }}
                  </span>
                  <v-chip
                    v-if="currentCard.deck?.title"
                    size="x-small"
                    variant="tonal"
                    color="info"
                  >
                    {{ currentCard.deck.title }}
                  </v-chip>
                </div>

                <div class="text-center my-auto py-6">
                  <div class="card-main-text font-weight-bold mb-3">
                    {{ currentCard.back }}
                  </div>
                  <div
                    v-if="currentCard.example"
                    class="text-body-1 text-secondary mt-2"
                  >
                    {{ t("flashcards.examplePrefix") }}
                    {{ currentCard.example }}
                  </div>
                </div>

                <div class="text-center text-caption text-secondary">
                  {{ t("flashcards.tapToFlip") }}
                </div>
              </v-card>
            </div>
          </div>

          <v-row dense class="mb-3">
            <v-col cols="6">
              <v-btn
                block
                size="x-large"
                color="warning"
                variant="tonal"
                rounded="xl"
                prepend-icon="mdi-close-circle-outline"
                class="font-weight-bold text-none review-action-btn"
                :loading="isSubmitting && lastAttemptRemembered === false"
                :disabled="isSubmitting"
                @click="submitReview(false)"
              >
                {{ t("flashcards.forgotBtn") }}
              </v-btn>
            </v-col>
            <v-col cols="6">
              <v-btn
                block
                size="x-large"
                color="success"
                variant="flat"
                rounded="xl"
                prepend-icon="mdi-check-circle-outline"
                class="font-weight-bold text-none review-action-btn"
                :loading="isSubmitting && lastAttemptRemembered === true"
                :disabled="isSubmitting"
                @click="submitReview(true)"
              >
                {{ t("flashcards.rememberedBtn") }}
              </v-btn>
            </v-col>
          </v-row>

          <div
            class="text-center text-caption text-secondary d-none d-sm-block"
          >
            {{ t("flashcards.shortcutsHint") }}
          </div>
        </div>
      </div>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import {
  getFlashcardSession,
  reviewFlashcard,
} from "../../services/flashcards";
import { useFlashcardStore } from "../../stores/flashcards";
import { useGamificationStore } from "../../stores/gamification";
import { findTtsVoice, getTtsLangForSubject } from "../../utils/lessonParsing";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";
import PageHeader from "../../components/shared/PageHeader.vue";
import EmptyState from "../../components/shared/EmptyState.vue";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const flashcardStore = useFlashcardStore();
const gamificationStore = useGamificationStore();

const deckIdParam = computed(() => String(route.params.id || "all"));
const storageKey = computed(
  () => `flashcard_review_summary:${deckIdParam.value}`,
);

const loading = ref(false);
const loadError = ref("");
const deckTitle = ref("");
const deckSubject = ref("");
const cards = ref([]);
const currentIndex = ref(0);
const isFlipped = ref(false);
const noDueCards = ref(false);
const sessionFinished = ref(false);
const hasMoreDue = ref(false);

const isSubmitting = ref(false);
const reviewError = ref("");
const lastAttemptRemembered = ref(null);

const summary = ref({
  remembered: 0,
  forgot: 0,
  xp: 0,
  mastered: 0,
});

const availableVoices = ref([]);

const currentCard = computed(() => cards.value[currentIndex.value] || null);

const activeSubject = computed(
  () => currentCard.value?.deck?.subject || deckSubject.value || "",
);

const canSpeak = computed(() => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  const lang = getTtsLangForSubject(activeSubject.value);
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
  const lang = getTtsLangForSubject(activeSubject.value);
  const voice = findTtsVoice(window.speechSynthesis.getVoices(), lang);
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

function saveSummaryToStorage() {
  try {
    sessionStorage.setItem(storageKey.value, JSON.stringify(summary.value));
  } catch {
    // ignore storage failures
  }
}

function loadSummaryFromStorage() {
  try {
    const raw = sessionStorage.getItem(storageKey.value);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    summary.value = {
      remembered: Number(parsed?.remembered ?? 0),
      forgot: Number(parsed?.forgot ?? 0),
      xp: Number(parsed?.xp ?? 0),
      mastered: Number(parsed?.mastered ?? 0),
    };
  } catch {
    // ignore
  }
}

function clearSummaryStorage() {
  try {
    sessionStorage.removeItem(storageKey.value);
  } catch {
    // ignore
  }
}

async function loadSession() {
  loading.value = true;
  loadError.value = "";
  noDueCards.value = false;
  sessionFinished.value = false;
  isFlipped.value = false;
  currentIndex.value = 0;
  try {
    const data = await getFlashcardSession(deckIdParam.value, 30);
    deckTitle.value = data?.deckTitle || "";
    deckSubject.value = data?.deckSubject || "";
    cards.value = Array.isArray(data?.cards) ? data.cards : [];
    noDueCards.value = cards.value.length === 0;
    hasMoreDue.value = (data?.totalDue ?? 0) > cards.value.length;
    if (noDueCards.value) {
      clearSummaryStorage();
    } else {
      loadSummaryFromStorage();
    }
  } catch (err) {
    loadError.value = err?.message || t("flashcards.loadError");
  } finally {
    loading.value = false;
  }
}

function toggleFlip() {
  isFlipped.value = !isFlipped.value;
}

async function submitReview(remembered) {
  if (!currentCard.value || isSubmitting.value) return;
  isSubmitting.value = true;
  lastAttemptRemembered.value = remembered;
  reviewError.value = "";

  try {
    const res = await reviewFlashcard(currentCard.value.id, remembered);
    if (remembered) {
      summary.value.remembered += 1;
    } else {
      summary.value.forgot += 1;
    }
    summary.value.xp += Number(res?.xpAwarded ?? 0);
    if (res?.status === "MASTERED") {
      summary.value.mastered += 1;
    }
    saveSummaryToStorage();

    gamificationStore.notifyXp(res?.xpAwarded ?? 0, res?.newBadges ?? []);
    flashcardStore.loadStats();
    gamificationStore.loadMe();

    if (currentIndex.value + 1 >= cards.value.length) {
      sessionFinished.value = true;
      clearSummaryStorage();
      await flashcardStore.loadStats();
      hasMoreDue.value =
        deckIdParam.value === "all"
          ? flashcardStore.stats.dueToday > 0
          : hasMoreDue.value;
    } else {
      currentIndex.value += 1;
      isFlipped.value = false;
    }
  } catch (err) {
    reviewError.value = err?.message || t("flashcards.networkError");
  } finally {
    isSubmitting.value = false;
  }
}

function retryLastReview() {
  if (lastAttemptRemembered.value === null) return;
  submitReview(lastAttemptRemembered.value);
}

function restartSession() {
  summary.value = { remembered: 0, forgot: 0, xp: 0, mastered: 0 };
  clearSummaryStorage();
  loadSession();
}

function goBack() {
  if (deckIdParam.value !== "all") {
    router.push(`/student/flashcards/decks/${deckIdParam.value}`);
  } else {
    router.push("/student/flashcards");
  }
}

function handleKeydown(e) {
  if (
    loading.value ||
    sessionFinished.value ||
    noDueCards.value ||
    !currentCard.value
  ) {
    return;
  }
  const tag = e.target?.tagName?.toLowerCase();
  if (tag === "input" || tag === "textarea") return;

  if (e.code === "Space" || e.key === "Enter") {
    if (tag === "button" && e.key === "Enter") return;
    e.preventDefault();
    toggleFlip();
  } else if (e.key === "1") {
    e.preventDefault();
    submitReview(false);
  } else if (e.key === "2") {
    e.preventDefault();
    submitReview(true);
  }
}

onMounted(() => {
  loadSession();
  refreshVoices();
  if (typeof window !== "undefined") {
    window.addEventListener("keydown", handleKeydown);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    }
  }
});

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.removeEventListener("keydown", handleKeydown);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        refreshVoices,
      );
      window.speechSynthesis.cancel();
    }
  }
});
</script>

<style scoped>
.review-stage {
  max-width: 640px;
}

.summary-card {
  border: 1px solid #e4ecf7;
}

.stat-box {
  background: #f5f8fd;
  border: 1px solid #e4ecf7;
}

.flip-scene {
  perspective: 1200px;
  cursor: pointer;
  outline: none;
}

.flip-card {
  position: relative;
  min-height: 290px;
  transform-style: preserve-3d;
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.flip-card.is-flipped {
  transform: rotateY(180deg);
}

.flip-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border: 1px solid #dce6f5;
  box-shadow: 0 10px 28px rgba(15, 36, 71, 0.06) !important;
}

.flip-back {
  transform: rotateY(180deg);
}

.card-main-text {
  font-size: clamp(1.35rem, 3vw, 2rem);
  line-height: 1.35;
  word-break: break-word;
}

.review-action-btn {
  min-height: 54px;
}

@media (prefers-reduced-motion: reduce) {
  .flip-card {
    transition: none;
  }
}
</style>
