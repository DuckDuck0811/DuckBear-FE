<template>
  <div
    ref="gameRoot"
    class="feeding-game-shell rounded-xl pa-3 pa-md-4 position-relative overflow-hidden"
    :class="{ 'feeding-game-shell--compact': isLongTextQuestion }"
  >
    <!-- Arctic Ice & Aurora Decorations (No night purple / no moon) -->
    <div
      class="aurora-ribbon"
      aria-hidden="true"
      :style="{ opacity: Math.min(1, 0.35 + (completedCount / totalMeals) * 0.65) }"
    />
    <svg class="arctic-snow-hills" viewBox="0 0 1200 180" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,180 L0,115 Q220,55 460,110 T920,95 Q1070,70 1200,105 L1200,180 Z" fill="rgba(224, 242, 254, 0.65)" />
      <path d="M0,180 L0,135 Q280,95 560,135 T1040,120 Q1130,105 1200,125 L1200,180 Z" fill="rgba(255, 255, 255, 0.88)" />
    </svg>

    <!-- Top HUD (Compact 1-row, no overlap) -->
    <div class="arctic-hud d-flex flex-wrap flex-lg-nowrap align-center justify-space-between ga-2 mb-3 position-relative" style="z-index: 3">
      <div class="d-flex align-center ga-2 flex-shrink-0">
        <div class="hud-brand d-flex align-center ga-2 pr-2">
          <DuckBearMascot :size="32" />
          <div class="d-flex flex-column">
            <span class="text-body-2 font-weight-bold text-white lh-tight">DuckBear đi kiếm ăn</span>
            <span class="hud-subtext">Bữa {{ currentIndex + 1 }}/{{ totalMeals }} · Chặng Bắc Cực</span>
          </div>
        </div>
      </div>

      <!-- 5-Point Progress Map -->
      <div class="hud-progress-map d-flex align-center ga-1 ga-sm-2" role="img" :aria-label="`Tiến độ: bữa ${currentIndex + 1} trên ${totalMeals}`">
        <template v-for="idx in totalMeals" :key="idx">
          <span v-if="idx > 1" class="progress-connector" aria-hidden="true" />
          <span
            :class="[
              'progress-node',
              idx - 1 < completedCount ? 'progress-node--done' : '',
              idx - 1 === currentIndex ? 'progress-node--active' : '',
            ]"
          >
            <v-icon v-if="idx - 1 < completedCount" icon="mdi-check" size="14" />
            <span v-else>{{ idx }}</span>
          </span>
        </template>
      </div>

      <div class="d-flex align-center ga-2 flex-shrink-0">
        <div class="hud-fullness d-none d-sm-flex flex-column justify-center px-2" :aria-label="`No bụng ${fullnessPercent}%`">
          <div class="d-flex align-center justify-space-between ga-3 mb-1">
            <span class="text-caption font-weight-bold text-white">No bụng</span>
            <span class="text-caption font-weight-bold text-white">{{ fullnessPercent }}%</span>
          </div>
          <div class="hud-fullness-track" aria-hidden="true">
            <div class="hud-fullness-fill" :style="{ width: `${fullnessPercent}%` }" />
          </div>
        </div>
        <v-btn
          :icon="muted ? 'mdi-volume-off' : 'mdi-volume-high'"
          variant="tonal"
          color="white"
          size="small"
          class="hud-icon-btn"
          :aria-label="muted ? 'Bật âm thanh' : 'Tắt âm thanh'"
          @click="toggleMute"
        />
        <v-btn
          :icon="isFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'"
          variant="tonal"
          color="white"
          size="small"
          class="hud-icon-btn"
          :aria-label="isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'"
          @click="toggleFullscreen"
        />
        <v-btn
          variant="tonal"
          color="white"
          size="small"
          rounded="pill"
          class="hud-icon-btn hud-exit-btn"
          aria-label="Thoát trò chơi"
          @click="$emit('exit')"
        >
          Thoát
        </v-btn>
      </div>
    </div>

    <!-- Active Meal Question -->
    <div v-if="!finished && currentQuestion" class="position-relative" style="z-index: 3">
      <!-- Large White Question Card (>= 56px equation) -->
      <div
        class="question-card d-flex flex-column flex-md-row align-center justify-space-between ga-3 px-4 px-md-6 py-3 mb-3"
        :class="{
          'question-card--text': !activeGame.operands,
          'question-card--long': isLongTextQuestion,
        }"
      >
        <div class="question-card-meta text-center text-md-left">
          <div class="question-kicker">BỮA ĂN CỦA GẤU CON</div>
          <div class="question-subtitle">Gấu con đói rồi, mình giúp gấu đếm nhé!</div>
        </div>

        <template v-if="activeGame.operands">
          <h2 class="question-equation d-inline-flex align-center ga-2 ga-sm-3 mb-0" aria-label="Câu hỏi phép cộng">
            <span class="operand-badge operand-badge--a">{{ activeGame.operands.a }}</span>
            <span class="equation-op">+</span>
            <span class="operand-badge operand-badge--b">{{ activeGame.operands.b }}</span>
            <span class="equation-op">=</span>
            <span class="equation-unknown">?</span>
          </h2>
        </template>
        <h2 v-else class="question-equation mb-0">
          {{ currentQuestion.content }}
        </h2>

        <v-btn
          v-if="hasViVoice"
          variant="outlined"
          color="#14566f"
          rounded="pill"
          class="question-speak-btn"
          prepend-icon="mdi-volume-high"
          aria-label="Nghe câu hỏi"
          @click="speakQuestion"
        >
          Nghe câu hỏi
        </v-btn>
      </div>

      <!-- Stage Content with DuckBear Mascot & Speech Bubble -->
      <div class="arctic-stage-layout">
        <aside class="mascot-companion" aria-live="polite">
          <div class="mascot-speech-bubble">
            {{ mascotSpeech }}
          </div>
          <div :class="['mascot-figure', mascotStateClass]">
            <DuckBearMascot :size="108" />
          </div>
        </aside>

        <div class="arctic-stage-area">

      <!-- Mini-game by interactionType -->
      <TenFrameFishingGame
        v-if="activeGame.interactionType === GAME_TYPES.TEN_FRAME_FISHING && activeGame.operands"
        :a="activeGame.operands.a"
        :b="activeGame.operands.b"
        :options="currentQuestion.options"
        :solved="mealSolved"
        :muted="muted"
        :on-place-sound="() => playTone(440, 0.08)"
        @submit="selectOption"
      />

      <NumberLineIceGame
        v-else-if="activeGame.interactionType === GAME_TYPES.NUMBER_LINE_ICE && activeGame.operands"
        :a="activeGame.operands.a"
        :b="activeGame.operands.b"
        :options="currentQuestion.options"
        :solved="mealSolved"
        :show-arc-hint="wrongAttemptsThisMeal >= 1"
        @submit="selectOption"
      />

      <DigIceCountGame
        v-else-if="activeGame.interactionType === GAME_TYPES.DIG_ICE_COUNT && activeGame.operands"
        :a="activeGame.operands.a"
        :b="activeGame.operands.b"
        :options="currentQuestion.options"
        :solved="mealSolved"
        :muted="muted"
        :on-crack-sound="() => playTone(380, 0.08)"
        @submit="selectOption"
      />

      <SledEquationGame
        v-else-if="activeGame.interactionType === GAME_TYPES.SLED_EQUATION && activeGame.operands"
        :a="activeGame.operands.a"
        :b="activeGame.operands.b"
        :options="currentQuestion.options"
        :solved="mealSolved"
        @submit="selectOption"
      />

      <!-- 2x2 Ice Cards (Fallback) -->
      <v-row v-else dense>
        <v-col v-for="opt in currentQuestion.options" :key="opt.id" cols="12" sm="6">
          <v-btn
            block
            variant="outlined"
            rounded="xl"
            :color="cardColor(opt.id)"
            :disabled="mealSolved"
            class="ice-card-btn text-h5 font-weight-bold py-6"
            :aria-label="`Chọn đáp án ${opt.content}`"
            @click="selectOption(opt.id)"
          >
            {{ opt.content }}
          </v-btn>
        </v-col>
      </v-row>

      <!-- Gentle Feedback -->
      <div
        v-if="feedback"
        :class="['feedback-banner mt-3', feedback.type === 'success' ? 'feedback-banner--success' : 'feedback-banner--warning']"
        role="status"
        aria-live="polite"
      >
        <v-icon
          :icon="feedback.type === 'success' ? 'mdi-check-circle' : 'mdi-lightbulb-on'"
          size="26"
          class="flex-shrink-0"
        />
        <div>
          <div class="font-weight-bold text-body-1">{{ feedback.title }}</div>
          <div v-if="feedback.detail" class="text-body-2 mt-1">{{ feedback.detail }}</div>
        </div>
      </div>

      <div v-if="mealSolved" class="d-flex justify-center justify-md-end mt-3">
        <v-btn
          color="primary"
          variant="flat"
          size="large"
          rounded="pill"
          class="next-meal-btn"
          prepend-icon="mdi-arrow-right"
          @click="nextMeal"
        >
          {{ currentIndex + 1 >= totalMeals ? 'Xem kết quả chặng' : 'Bữa tiếp theo' }}
        </v-btn>
      </div>
        </div>
      </div>
    </div>

    <!-- Stage Summary -->
    <v-card v-else-if="finished" variant="flat" rounded="xl" class="bg-white pa-6 text-center">
      <div class="d-flex justify-center align-end ga-2 mb-2">
        <DuckBearMascot :size="76" />
        <DuckBearMascot :size="48" />
      </div>
      <h2 class="text-h5 font-weight-bold mb-1" style="color: #17303D">
        Gấu con đã no bụng rồi!
      </h2>
      <div class="text-body-1 text-medium-emphasis mb-3">
        Đúng lần đầu {{ firstTryCorrectCount }} / {{ totalMeals }} bữa · {{ firstTryCorrectCount }} dải cực quang sáng
        <span v-if="xpAwarded > 0"> · +{{ xpAwarded }} XP</span>
      </div>

      <v-progress-linear
        :model-value="Math.round((firstTryCorrectCount / totalMeals) * 100)"
        color="#FFD23F"
        height="10"
        rounded
        class="mb-4 mx-auto"
        style="max-width: 360px"
      />

      <div class="d-flex justify-center ga-1 mb-4">
        <v-icon
          v-for="s in 3"
          :key="s"
          icon="mdi-star"
          size="36"
          :color="s <= stars ? '#FFD23F' : 'grey-lighten-2'"
        />
      </div>

      <!-- Newly Unlocked Igloo Item -->
      <v-alert v-if="newlyUnlockedItem" type="success" variant="tonal" rounded="xl" class="mb-4 text-left">
        <div class="font-weight-bold">
          Mở khóa đồ trang trí mới: {{ newlyUnlockedItem.name }}!
        </div>
      </v-alert>

      <!-- Wrong Answers Review -->
      <v-card v-if="firstTryWrongItems.length > 0" variant="outlined" rounded="xl" class="pa-4 mb-4 text-left">
        <div class="text-subtitle-2 font-weight-bold mb-2">
          Các câu làm sai lần đầu (đã thêm vào Sổ câu sai):
        </div>
        <v-list density="compact" class="pa-0">
          <v-list-item v-for="w in firstTryWrongItems" :key="w.questionId" class="px-0">
            <template #title>
              <span class="text-body-2 font-weight-medium">{{ w.content }}</span>
            </template>
            <template #subtitle>
              Đáp án đúng: <strong>{{ w.correctText }}</strong>
            </template>
          </v-list-item>
        </v-list>
      </v-card>

      <!-- Igloo Collection -->
      <v-card variant="outlined" rounded="xl" class="pa-4 mb-5 text-left">
        <div class="text-subtitle-2 font-weight-bold mb-2">Tổ ấm của DuckBear</div>
        <div class="d-flex flex-wrap ga-2">
          <v-chip
            v-for="item in IGLOO_ITEMS"
            :key="item.id"
            size="small"
            :variant="unlockedIglooIds.includes(item.id) ? 'tonal' : 'outlined'"
            :color="unlockedIglooIds.includes(item.id) ? 'primary' : 'grey'"
            :prepend-icon="item.icon"
            :style="{ opacity: unlockedIglooIds.includes(item.id) ? 1 : 0.45 }"
          >
            {{ item.name }}
          </v-chip>
        </div>
      </v-card>

      <div class="d-flex flex-wrap justify-center ga-3">
        <v-btn color="primary" variant="flat" rounded="pill" @click="$emit('finish')">
          Hoàn thành chặng
        </v-btn>
        <v-btn variant="tonal" rounded="pill" @click="resetGame">
          Chơi lại
        </v-btn>
        <v-btn variant="outlined" rounded="pill" to="/student/path">
          Quay lại lộ trình
        </v-btn>
      </div>
    </v-card>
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
const isLongTextQuestion = computed(() =>
  !activeGame.value.operands &&
  (currentQuestion.value?.content?.length || 0) > 60 &&
  (currentQuestion.value?.options?.length || 0) <= 2,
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
.feeding-game-shell {
  background: linear-gradient(180deg, #0d3b4d 0%, #14566f 30%, #2b7b9a 62%, #9bd5ea 88%, #e0f2fe 100%);
  border-radius: 24px !important;
  box-shadow: 0 18px 40px rgba(13, 59, 77, 0.2);
}

.feeding-game-shell--compact {
  height: min(690px, calc(100vh - 112px));
  min-height: 0;
  display: flex;
  flex-direction: column;
  scroll-margin-top: 96px;
}

.feeding-game-shell--compact > .position-relative {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.aurora-ribbon {
  position: absolute;
  top: -16px;
  left: -8%;
  right: -8%;
  height: 150px;
  background: linear-gradient(105deg, rgba(45, 212, 191, 0.36) 0%, rgba(56, 189, 248, 0.28) 50%, rgba(167, 243, 208, 0.25) 100%);
  filter: blur(26px);
  transform: rotate(-3deg);
  transition: opacity 0.4s ease;
  pointer-events: none;
  z-index: 1;
}

.arctic-snow-hills {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 130px;
  pointer-events: none;
  z-index: 1;
}

.arctic-hud {
  background: rgba(10, 38, 54, 0.78);
  border: 1.5px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  padding: 6px 12px;
  backdrop-filter: blur(8px);
}

.lh-tight {
  line-height: 1.15;
}

.hud-subtext {
  font-size: 0.75rem;
  color: rgba(224, 242, 254, 0.88);
  font-weight: 600;
}

.progress-connector {
  width: 16px;
  height: 2px;
  background: rgba(255, 255, 255, 0.28);
  border-radius: 2px;
}

.progress-node {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 800;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.16);
  border: 1.5px solid rgba(255, 255, 255, 0.38);
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.progress-node--done {
  background: #22c55e;
  border-color: #bbf7d0;
  color: #052e16;
}

.progress-node--active {
  background: #ffb547;
  border-color: #fffbeb;
  color: #451a03;
  box-shadow: 0 0 12px rgba(255, 181, 71, 0.75);
  transform: scale(1.1);
}

.hud-fullness {
  min-width: 112px;
}

.hud-fullness-track {
  width: 100%;
  height: 8px;
  border-radius: var(--db-radius-pill);
  background: rgba(255, 255, 255, 0.22);
  overflow: hidden;
}

.hud-fullness-fill {
  height: 100%;
  background: linear-gradient(90deg, #ffb547 0%, #ffd23f 100%);
  border-radius: var(--db-radius-pill);
  transition: width var(--db-anim-normal) ease;
}

.hud-icon-btn {
  min-width: 40px;
  min-height: 40px;
  background: rgba(255, 255, 255, 0.14) !important;
  border: 1.5px solid rgba(255, 255, 255, 0.24);
}

.hud-exit-btn {
  padding: 0 14px !important;
  font-weight: 700;
}

.hud-icon-btn:focus-visible {
  outline: none;
  box-shadow: var(--db-focus-ring);
}

.question-card {
  background: #ffffff;
  border-radius: 22px;
  border: 2px solid rgba(255, 255, 255, 0.96);
  box-shadow: var(--db-shadow-card);
  min-width: 0;
}

.question-kicker {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #0d3b4d;
  text-transform: uppercase;
}

.question-subtitle {
  font-size: 0.95rem;
  font-weight: 600;
  color: #334e68;
  max-width: 240px;
}

.question-equation {
  font-size: clamp(2rem, 3vw, 2.75rem);
  line-height: 1.05;
  font-weight: 900;
  color: var(--db-ink);
  letter-spacing: 0.5px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.question-card--text .question-equation {
  font-size: clamp(1.5rem, 2.2vw + 0.5rem, 2.5rem);
  line-height: 1.3;
  text-wrap: balance;
}

.question-card--long .question-equation {
  font-size: clamp(1.25rem, 1.7vw, 2rem);
  line-height: 1.2;
  max-height: min(35vh, 240px);
  overflow-wrap: anywhere;
}

@media (min-width: 960px) {
  .question-card--long {
    display: grid !important;
    grid-template-columns: minmax(140px, 200px) minmax(0, 1fr) auto;
    gap: clamp(10px, 1.2vw, 20px) !important;
  }

  .question-card--long .question-card-meta {
    min-width: 0;
  }

  .question-card--long .question-speak-btn {
    padding-inline: 14px !important;
  }
}

.operand-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 68px;
  min-height: 68px;
  padding: 0 14px;
  border-radius: 50%;
  font-weight: 900;
  line-height: 1;
}

.operand-badge--a {
  background: #ff9f1c;
  color: #451a03;
  border: 3px solid #c2410c;
}

.operand-badge--b {
  background: #bae6fd;
  color: #0c4a6e;
  border: 3px dashed #0284c7;
}

.equation-op {
  color: var(--db-teal-dark);
  font-weight: 900;
}

.equation-unknown {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 68px;
  min-height: 68px;
  border-radius: 18px;
  background: #f0f9ff;
  border: 3px dashed #14566f;
  color: #14566f;
}

.question-speak-btn {
  min-width: var(--db-touch-min);
  min-height: var(--db-touch-min);
  font-weight: 800;
  border-width: 2px;
  padding: 0 20px !important;
}

.arctic-stage-layout {
  display: flex;
  flex-direction: column-reverse;
  gap: 12px;
}

.feeding-game-shell--compact .arctic-stage-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 190px;
  align-items: stretch;
  gap: 10px;
  flex: 1;
  min-height: 0;
}

.mascot-companion {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 14px;
}

.mascot-speech-bubble {
  position: relative;
  background: var(--db-ice-surface);
  color: var(--db-ink);
  font-size: 0.98rem;
  font-weight: 800;
  line-height: 1.35;
  text-align: left;
  padding: 12px 18px;
  border-radius: var(--db-radius-md);
  border: 2px solid var(--db-ice-border);
  box-shadow: var(--db-shadow-card);
  max-width: 420px;
}

.feeding-game-shell--compact .mascot-companion {
  flex-direction: column-reverse;
  justify-content: center;
  gap: 8px;
  min-width: 0;
}

.feeding-game-shell--compact .mascot-figure :deep(svg) {
  width: 80px !important;
  height: 80px !important;
}

.feeding-game-shell--compact .mascot-speech-bubble {
  max-width: 190px;
  padding: 8px 12px;
  font-size: 0.85rem;
  text-align: center;
}

.mascot-speech-bubble::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 14px;
  height: 14px;
  background: var(--db-ice-surface);
  border-right: 2px solid var(--db-ice-border);
  border-bottom: 2px solid var(--db-ice-border);
}

.mascot-figure {
  transition: transform var(--db-anim-normal) ease;
}

.mascot-figure--happy {
  animation: mascot-bounce 0.6s ease 2;
}

.mascot-figure--try {
  transform: rotate(-4deg);
}

@keyframes mascot-bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.arctic-stage-area {
  background: rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(6px);
  border-radius: var(--db-radius-lg);
  border: 1.5px solid rgba(255, 255, 255, 0.34);
  padding: 14px 18px;
}

.feeding-game-shell--compact .arctic-stage-area {
  min-width: 0;
  padding: clamp(8px, 1vh, 14px) clamp(10px, 1vw, 18px);
}

.feeding-game-shell--compact .ice-card-btn {
  min-height: 56px;
  padding-block: 12px !important;
}

.feedback-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: var(--db-radius-md);
  border: 2px solid transparent;
}

.feedback-banner--success {
  background: var(--db-success-bg);
  color: var(--db-ink);
  border-color: var(--db-success-border);
}

.feedback-banner--warning {
  background: var(--db-warning-bg);
  color: var(--db-ink);
  border-color: var(--db-warning-border);
}

.next-meal-btn {
  min-height: var(--db-touch-min);
  font-weight: 800;
}

.ice-card-btn {
  min-height: 64px;
}

@media (max-width: 959px) {
  .arctic-stage-layout {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .mascot-companion {
    flex-direction: row;
    justify-content: center;
  }

  .feeding-game-shell--compact {
    height: auto;
    max-height: none;
  }

  .feeding-game-shell--compact .arctic-stage-layout {
    display: flex;
    flex-direction: column-reverse;
  }

  .feeding-game-shell--compact .mascot-companion {
    flex-direction: row;
    justify-content: center;
  }

  .feeding-game-shell--compact .mascot-figure :deep(svg) {
    width: 80px !important;
    height: 80px !important;
  }

  .question-card--long .question-equation {
    max-height: none;
  }

  .mascot-speech-bubble::after {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .aurora-ribbon,
  .diamond-node,
  .hud-fullness-fill,
  .mascot-figure {
    transition: none;
    animation: none;
  }
}
</style>
