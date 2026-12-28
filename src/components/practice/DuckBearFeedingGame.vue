<template>
  <div ref="gameRoot" class="practice-shell">
    <section v-if="!finished && currentQuestion" class="practice-header">
      <div>
        <div class="practice-eyebrow">Luyện tập</div>
        <h1 class="practice-title">Bài tập</h1>
        <div class="practice-subtitle">Câu {{ currentIndex + 1 }} / {{ totalMeals }}</div>
      </div>
      <v-btn variant="outlined" color="primary" prepend-icon="mdi-arrow-left" @click="$emit('exit')">Thoát</v-btn>
    </section>

    <section v-if="!finished && currentQuestion" class="practice-progress-card">
      <div class="d-flex align-center justify-space-between mb-3">
        <span class="font-weight-bold">Câu hỏi</span>
        <span class="text-medium-emphasis">{{ currentIndex + 1 }}/{{ totalMeals }}</span>
      </div>
      <v-progress-linear :model-value="(completedCount / totalMeals) * 100" color="primary" height="7" rounded />
    </section>

    <section v-if="!finished && currentQuestion" class="practice-question-card">
      <div class="d-flex flex-wrap align-center ga-2 mb-3">
        <v-chip size="small" color="primary" variant="flat">Câu {{ currentIndex + 1 }}</v-chip>
        <v-chip size="small" color="info" variant="tonal">Trắc nghiệm một đáp án</v-chip>
      </div>

      <h2 v-if="activeGame.operands" class="practice-question-text">
        {{ activeGame.operands.a }} + {{ activeGame.operands.b }} = ?
      </h2>
      <h2 v-else class="practice-question-text">{{ currentQuestion.content }}</h2>

      <div class="practice-options">
        <button
          v-for="(opt, index) in currentQuestion.options"
          :key="opt.id"
          type="button"
          class="practice-option"
          :class="{
            'practice-option--selected': selectedId === opt.id,
            'practice-option--correct': mealSolved && selectedId === opt.id,
          }"
          :disabled="mealSolved"
          @click="selectOption(opt.id)"
        >
          <span class="practice-option__radio"><v-icon v-if="selectedId === opt.id" icon="mdi-check" size="16" /></span>
          <span class="practice-option__letter">{{ String.fromCharCode(65 + index) }}</span>
          <span>{{ opt.content }}</span>
        </button>
      </div>

      <div v-if="feedback" class="practice-feedback" :class="`practice-feedback--${feedback.type}`" role="status">
        <div>
          <div class="font-weight-bold">{{ feedback.title }}</div>
          <div v-if="feedback.detail" class="mt-1">{{ feedback.detail }}</div>
        </div>
        <v-btn v-if="mealSolved" color="primary" variant="flat" append-icon="mdi-arrow-right" @click="nextMeal">
          {{ currentIndex + 1 >= totalMeals ? 'Xem kết quả' : 'Câu tiếp' }}
        </v-btn>
        <v-btn v-else color="primary" variant="text" prepend-icon="mdi-refresh" @click="feedback = null">Thử lại</v-btn>
      </div>
    </section>

    <section v-else-if="finished" class="practice-question-card practice-summary">
      <v-icon icon="mdi-check-circle-outline" size="52" color="success" />
      <h2 class="practice-title mt-2">Hoàn thành bài tập!</h2>
      <p class="practice-subtitle">Đúng {{ firstTryCorrectCount }}/{{ totalMeals }} câu ngay lần đầu</p>
      <v-chip v-if="xpAwarded > 0" color="success" variant="tonal" class="my-2">+{{ xpAwarded }} XP</v-chip>
      <div class="d-flex flex-wrap justify-center ga-3 mt-4">
        <v-btn color="primary" variant="outlined" prepend-icon="mdi-arrow-left" @click="$emit('exit')">Quay lại lộ trình</v-btn>
        <v-btn color="primary" prepend-icon="mdi-refresh" @click="resetGame">Làm lại</v-btn>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import './feedingGameTokens.css';
import DuckBearMascot from '../shared/DuckBearMascot.vue';
import TenFrameFishingGame from './TenFrameFishingGame.vue';
import NumberLineIceGame from './NumberLineIceGame.vue';
import DigIceCountGame from './DigIceCountGame.vue';
import SledEquationGame from './SledEquationGame.vue';
import { GAME_TYPES, mapQuestionToGame } from '../../utils/questionToGameMapper';
import {
  computeFeedingStars,
  createFirstAttemptTracker,
} from '../../utils/feedingGameAnswer';
import {
  IGLOO_ITEMS,
  getUnlockedIglooIds,
  unlockNextIglooItem,
} from '../../config/iglooRewards';
import { useAuthStore } from '../../stores/auth';

const props = defineProps({
  questions: { type: Array, required: true },
  onAnswer: { type: Function, required: true },
  xpAwarded: { type: Number, default: 0 },
});

const emit = defineEmits(['exit', 'finish']);
const authStore = useAuthStore();

const route = useRoute();
const submitFirstAttempt = createFirstAttemptTracker((qId, optId) =>
  props.onAnswer(qId, optId),
);

const gameRoot = ref(null);
const isFullscreen = ref(false);
const muted = ref(localStorage.getItem('duckbear_game_muted') === 'true');
const hasViVoice = ref(false);

const currentIndex = ref(0);
const wrongAttemptsThisMeal = ref(0);
const mealSolved = ref(false);
const selectedId = ref(null);
const feedback = ref(null);
const finished = ref(false);
const firstTryCorrectCount = ref(0);
const firstTryWrongItems = ref([]);
const newlyUnlockedItem = ref(null);
const unlockedIglooIds = ref([]);

let audioCtx = null;

const totalMeals = computed(() => props.questions.length || 1);
const currentQuestion = computed(() => props.questions[currentIndex.value] || null);
const prevGameType = ref(null);
const activeGame = computed(() => {
  if (!currentQuestion.value) {
    return { interactionType: GAME_TYPES.ICE_CARDS_2X2, operands: null };
  }
  const forcedType = import.meta.env.DEV ? route.query.game : null;
  return mapQuestionToGame(currentQuestion.value, prevGameType.value, forcedType);
});
const isTrueFalseQuestion = computed(
  () => currentQuestion.value?.type === 'TRUE_FALSE',
);
const isLongTextQuestion = computed(
  () =>
    !activeGame.value.operands &&
    (currentQuestion.value?.content?.length || 0) > 60,
);
const completedCount = computed(() =>
  mealSolved.value ? currentIndex.value + 1 : currentIndex.value,
);
const fullnessPercent = computed(() =>
  Math.round((completedCount.value / totalMeals.value) * 100),
);
const stars = computed(() =>
  computeFeedingStars(firstTryCorrectCount.value, totalMeals.value),
);

const mascotSpeech = computed(() => {
  if (mealSolved.value) return 'Hoan hô! Bé giỏi quá!';
  if (wrongAttemptsThisMeal.value >= 1) return 'Mình đếm chậm lại nhé!';
  switch (activeGame.value.interactionType) {
    case GAME_TYPES.TEN_FRAME_FISHING:
      return 'Chạm con cá để bỏ vào xô nhé!';
    case GAME_TYPES.NUMBER_LINE_ICE:
      return 'Nhảy qua tảng băng để tìm số nhé!';
    case GAME_TYPES.DIG_ICE_COUNT:
      return 'Chạm khối băng để đếm cùng gấu!';
    case GAME_TYPES.SLED_EQUATION:
      return 'Chọn đáp án đúng cho xe trượt!';
    default:
      return 'Chọn đáp án đúng giúp gấu nhé!';
  }
});

const mascotStateClass = computed(() => {
  if (mealSolved.value) return 'mascot-figure--happy';
  if (wrongAttemptsThisMeal.value >= 1) return 'mascot-figure--try';
  return 'mascot-figure--idle';
});

onMounted(() => {
  if (isLongTextQuestion.value && gameRoot.value) {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    window.requestAnimationFrame(() => {
      gameRoot.value?.scrollIntoView({ block: 'start', behavior });
    });
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const checkVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      hasViVoice.value = voices.some((v) => v.lang.toLowerCase().startsWith('vi'));
    };
    checkVoices();
    window.speechSynthesis.onvoiceschanged = checkVoices;
  }
});

function playTone(freq, duration = 0.15) {
  if (muted.value || typeof window === 'undefined') return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // ignore audio errors
  }
}

function toggleMute() {
  muted.value = !muted.value;
  localStorage.setItem('duckbear_game_muted', String(muted.value));
}

async function toggleFullscreen() {
  if (!gameRoot.value) return;
  if (!document.fullscreenElement) {
    await gameRoot.value.requestFullscreen?.();
    isFullscreen.value = true;
  } else {
    await document.exitFullscreen?.();
    isFullscreen.value = false;
  }
}

function speakQuestion() {
  if (!currentQuestion.value || !hasViVoice.value) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(currentQuestion.value.content);
  utter.lang = 'vi-VN';
  window.speechSynthesis.speak(utter);
}

function cardColor(optId) {
  if (selectedId.value !== optId) return 'primary';
  if (mealSolved.value) return 'success';
  return 'warning';
}

async function selectOption(optId) {
  if (!currentQuestion.value || mealSolved.value) return;
  selectedId.value = optId;

  const result = await submitFirstAttempt(currentQuestion.value.id, optId);
  if (result?.isFirstAttempt) {
    if (result.isCorrect) {
      firstTryCorrectCount.value += 1;
    } else {
      const correctOpt = currentQuestion.value.options?.find(
        (o) => o.id === result.correctOptionId,
      );
      firstTryWrongItems.value.push({
        questionId: currentQuestion.value.id,
        content: currentQuestion.value.content,
        correctText: correctOpt?.content ?? result.correctOptionId ?? '',
      });
    }
  }

  if (result?.isCorrect) {
    playTone(523.25, 0.2);
    mealSolved.value = true;
    feedback.value = {
      type: 'success',
      title: 'Tuyệt vời! Gấu con có thêm một bữa ăn ngon!',
      detail: result.explanation || '',
    };
  } else {
    playTone(260, 0.15);
    wrongAttemptsThisMeal.value += 1;
    feedback.value = {
      type: 'warning',
      title: 'Mình thử lại nhé!',
      detail:
        wrongAttemptsThisMeal.value >= 2
          ? result?.explanation || 'Hãy đếm kỹ lại một lần nữa nhé.'
          : 'Gợi ý: Bé hãy đếm thật chậm từng số một nhé.',
    };
  }
}

function nextMeal() {
  prevGameType.value = activeGame.value.interactionType;
  if (currentIndex.value + 1 >= totalMeals.value) {
    const uid = authStore.user?.id;
    newlyUnlockedItem.value = unlockNextIglooItem(uid);
    unlockedIglooIds.value = getUnlockedIglooIds(uid);
    finished.value = true;
    emit('finish');
    return;
  }
  currentIndex.value += 1;
  wrongAttemptsThisMeal.value = 0;
  mealSolved.value = false;
  selectedId.value = null;
  feedback.value = null;
}

function resetGame() {
  currentIndex.value = 0;
  wrongAttemptsThisMeal.value = 0;
  mealSolved.value = false;
  selectedId.value = null;
  feedback.value = null;
  finished.value = false;
}
</script>

<style scoped>
.practice-shell {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #202124;
}

.practice-header,
.practice-progress-card,
.practice-question-card {
  border: 1px solid #dce3ec;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 2px 5px rgba(25, 40, 60, 0.12);
}

.practice-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px;
}

.practice-eyebrow,
.practice-subtitle {
  color: #526171;
  font-size: 0.9rem;
}

.practice-title {
  margin: 4px 0;
  color: #202124;
  font-size: 1.5rem;
  font-weight: 700;
}

.practice-progress-card {
  padding: 18px;
}

.practice-question-card {
  padding: 20px;
}

.practice-question-text {
  margin: 0 0 18px;
  color: #202124;
  font-size: 1.15rem;
  font-weight: 600;
  line-height: 1.55;
}

.practice-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.practice-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 10px 14px;
  border: 1px solid #dce3ec;
  border-radius: 24px;
  background: #fff;
  color: #334155;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease, background-color 120ms ease;
}

.practice-option:hover:not(:disabled) {
  border-color: #2c7893;
  background: #f8fbfc;
}

.practice-option--selected {
  border: 2px solid #287894;
  padding: 9px 13px;
}

.practice-option--correct {
  border-color: #15803d;
  background: #f0fdf4;
}

.practice-option:disabled {
  cursor: default;
}

.practice-option__radio {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  border: 1px solid #94a3b8;
  border-radius: 50%;
  color: #fff;
}

.practice-option--selected .practice-option__radio {
  border-color: #287894;
  background: #287894;
}

.practice-option__letter {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  flex: 0 0 22px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #526171;
  font-size: 0.8rem;
}

.practice-feedback {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: 12px;
}

.practice-feedback--success {
  border: 1px solid #bbdfc5;
  background: #f0fdf4;
  color: #166534;
}

.practice-feedback--warning {
  border: 1px solid #f0d6a5;
  background: #fffbeb;
  color: #92400e;
}

.practice-summary {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 20px;
  text-align: center;
}

@media (max-width: 600px) {
  .practice-header {
    padding: 16px;
  }

  .practice-question-card,
  .practice-progress-card {
    padding: 16px;
  }

  .practice-feedback {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
