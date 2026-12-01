import { api } from "./api";

export function getFlashcardStats() {
  return api("/flashcards/stats");
}

export function listFlashcardDecks(subject) {
  const query =
    typeof subject === "string" && subject.trim()
      ? `?subject=${encodeURIComponent(subject.trim())}`
      : "";
  return api(`/flashcards/decks${query}`);
}

export function getFlashcardDeck(deckId) {
  return api(`/flashcards/decks/${deckId}`);
}

export function createFlashcardDeck(payload) {
  return api("/flashcards/decks", {
    method: "POST",
    body: payload,
  });
}

export function updateFlashcardDeck(deckId, payload) {
  return api(`/flashcards/decks/${deckId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteFlashcardDeck(deckId) {
  return api(`/flashcards/decks/${deckId}`, {
    method: "DELETE",
  });
}

export function addFlashcards(deckId, cards) {
  return api(`/flashcards/decks/${deckId}/cards`, {
    method: "POST",
    body: { cards },
  });
}

export function updateFlashcard(cardId, payload) {
  return api(`/flashcards/cards/${cardId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteFlashcard(cardId) {
  return api(`/flashcards/cards/${cardId}`, {
    method: "DELETE",
  });
}

export function createDeckFromLesson(payload) {
  return api("/flashcards/decks/from-lesson", {
    method: "POST",
    body: payload,
  });
}

export function getFlashcardSession(deckId, limit = 30) {
  if (deckId === "all") {
    return api(`/flashcards/session?limit=${limit}`);
  }
  return api(`/flashcards/decks/${deckId}/session?limit=${limit}`);
}

export function reviewFlashcard(cardId, remembered) {
  return api(`/flashcards/cards/${cardId}/review`, {
    method: "POST",
    body: { remembered },
  });
}
