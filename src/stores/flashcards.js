import { defineStore } from "pinia";
import { ref } from "vue";
import {
  createDeckFromLesson as apiCreateFromLesson,
  createFlashcardDeck as apiCreateDeck,
  deleteFlashcardDeck as apiDeleteDeck,
  getFlashcardStats,
  listFlashcardDecks,
  updateFlashcardDeck as apiUpdateDeck,
} from "../services/flashcards";

export const useFlashcardStore = defineStore("flashcards", () => {
  const stats = ref({
    totalDecks: 0,
    totalCards: 0,
    dueToday: 0,
    mastered: 0,
  });
  const statsLoaded = ref(false);
  const decks = ref([]);
  const loadingDecks = ref(false);

  async function loadStats() {
    try {
      const data = await getFlashcardStats();
      stats.value = {
        totalDecks: Number(data?.totalDecks ?? 0),
        totalCards: Number(data?.totalCards ?? 0),
        dueToday: Number(data?.dueToday ?? 0),
        mastered: Number(data?.mastered ?? 0),
      };
      statsLoaded.value = true;
    } catch {
      // Hide badge silently on error; never block UI
    }
  }

  async function loadDecks(subject) {
    loadingDecks.value = true;
    try {
      const data = await listFlashcardDecks(subject);
      decks.value = Array.isArray(data) ? data : [];
    } finally {
      loadingDecks.value = false;
    }
  }

  async function createDeck(payload) {
    const deck = await apiCreateDeck(payload);
    decks.value = [deck, ...decks.value];
    await loadStats();
    return deck;
  }

  async function updateDeck(deckId, payload) {
    const updated = await apiUpdateDeck(deckId, payload);
    decks.value = decks.value.map((d) =>
      d.id === deckId ? { ...d, ...updated } : d,
    );
    return updated;
  }

  async function deleteDeck(deckId) {
    await apiDeleteDeck(deckId);
    decks.value = decks.value.filter((d) => d.id !== deckId);
    await loadStats();
  }

  async function createFromLesson(payload) {
    const created = await apiCreateFromLesson(payload);
    decks.value = [created, ...decks.value];
    await loadStats();
    return created;
  }

  return {
    stats,
    statsLoaded,
    decks,
    loadingDecks,
    loadStats,
    loadDecks,
    createDeck,
    updateDeck,
    deleteDeck,
    createFromLesson,
  };
});
