<template>
  <div
    ref="gameRoot"
    class="feeding-game-shell rounded-xl pa-3 pa-md-4 position-relative overflow-hidden"
    :class="{
      'feeding-game-shell--compact': isTrueFalseQuestion || isLongTextQuestion,
      'feeding-game-shell--long': isLongTextQuestion,
    }"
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
        :class="{ 'question-card--text': !activeGame.operands }"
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
        <h2 v-else class="question-text mb-0">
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
          <div :class="['mascot-figure', mascotStateClass]">
            <DuckBearMascot :size="108" />
          </div>
          <div class="mascot-speech-bubble">
            {{ mascotSpeech }}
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
        <div class="d-flex align-center justify-space-between flex-wrap ga-3 w-100">
          <div class="d-flex align-center ga-3">
            <v-icon
              :icon="feedback.type === 'success' ? 'mdi-check-circle' : 'mdi-refresh'"
              size="30"
              class="flex-shrink-0"
            />
            <div>
              <div class="font-weight-bold text-body-1">{{ feedback.title }}</div>
              <div v-if="feedback.detail" class="text-body-2 mt-1">{{ feedback.detail }}</div>
            </div>
          </div>

          <v-btn
            v-if="feedback.type !== 'success'"
            color="#ffb547"
            variant="flat"
            rounded="pill"
            size="large"
            class="retry-meal-btn"
            prepend-icon="mdi-refresh"
            @click="feedback = null"
          >
            Thử lại
          </v-btn>
          <v-btn
            v-else-if="mealSolved"
            color="#14566f"
            variant="flat"
            size="large"
            rounded="pill"
            class="next-meal-btn"
            append-icon="mdi-arrow-right"
            @click="nextMeal"
          >
            {{ currentIndex + 1 >= totalMeals ? 'Xem kết quả chặng' : 'Bữa tiếp theo' }}
          </v-btn>
        </div>
      </div>
        </div>
      </div>
    </div>

    <!-- Stage Summary (2-column desktop, stacked mobile) -->
    <div v-else-if="finished" class="summary-grid position-relative" style="z-index: 3">
      <!-- Left Summary Card -->
      <div class="summary-card pa-5 text-center d-flex flex-column align-center justify-center">
        <div class="summary-kicker mb-1">HẾT CHẶNG BẮC CỰC</div>
        <h2 class="text-h5 font-weight-black mb-3" style="color: #0f293a">
          Gấu con no bụng rồi!
        </h2>

        <div class="d-flex justify-center ga-2 mb-2">
          <v-icon
            v-for="s in 3"
            :key="s"
            :icon="s <= stars ? 'mdi-star' : 'mdi-star-outline'"
            size="44"
            :color="s <= stars ? '#ffb547' : '#94a3b8'"
          />
        </div>
        <div class="text-body-2 font-weight-bold mb-4" style="color: #14566f">
          {{ stars }} sao · Đúng {{ firstTryCorrectCount }} trên {{ totalMeals }} bữa ngay lần đầu
        </div>

        <DuckBearMascot :size="96" class="mb-4" />

        <div class="summary-stats-row w-100">
          <div class="stat-pill stat-pill--amber">
            <div class="stat-label">No bụng</div>
            <div class="stat-value">{{ fullnessPercent }}%</div>
          </div>
          <div class="stat-pill stat-pill--green">
            <div class="stat-label">XP nhận</div>
            <div class="stat-value">+{{ xpAwarded }}</div>
          </div>
          <div class="stat-pill stat-pill--blue">
            <div class="stat-label">Cực quang</div>
            <div class="stat-value">{{ firstTryCorrectCount }}/{{ totalMeals }}</div>
          </div>
        </div>
      </div>

      <!-- Right Review & Igloo Collection -->
      <div class="d-flex flex-column ga-3">
        <div v-if="firstTryWrongItems.length > 0" class="summary-card pa-4 text-left">
          <div class="text-subtitle-1 font-weight-bold mb-2" style="color: #0f293a">
            Bữa cần đếm lại
          </div>
          <div
            v-for="w in firstTryWrongItems"
            :key="w.questionId"
            class="wrong-review-row mb-2"
          >
            <span class="font-weight-black mr-2" style="color: #78350f">{{ w.content }}</span>
            <span class="text-body-2">Đáp án đúng: <strong>{{ w.correctText }}</strong></span>
          </div>
          <div class="text-caption font-weight-bold" style="color: #334e68">
            <v-icon icon="mdi-notebook-outline" size="15" class="mr-1" />
            Bữa này đã được thêm vào Sổ câu sai để em ôn lại.
          </div>
        </div>

        <div class="summary-card pa-4 text-left">
          <div class="d-flex align-center justify-space-between mb-3">
            <span class="text-subtitle-1 font-weight-bold" style="color: #0f293a">Tổ ấm của DuckBear</span>
            <span class="igloo-count-pill">{{ unlockedIglooIds.length }} / {{ IGLOO_ITEMS.length }} món</span>
          </div>
          <div class="igloo-grid">
            <div
              v-for="item in IGLOO_ITEMS"
              :key="item.id"
              :class="[
                'igloo-item-card',
                unlockedIglooIds.includes(item.id) ? 'igloo-item-card--owned' : 'igloo-item-card--locked',
                newlyUnlockedItem && newlyUnlockedItem.id === item.id ? 'igloo-item-card--new' : '',
              ]"
            >
              <span v-if="newlyUnlockedItem && newlyUnlockedItem.id === item.id" class="igloo-new-badge">Mới!</span>
              <v-icon
                :icon="unlockedIglooIds.includes(item.id) ? item.icon : 'mdi-help'"
                size="24"
                :color="unlockedIglooIds.includes(item.id) ? '#14566f' : '#64748b'"
              />
              <div class="igloo-item-name">{{ item.name }}</div>
              <div class="igloo-item-status">
                {{
                  newlyUnlockedItem && newlyUnlockedItem.id === item.id
                    ? 'Vừa mở khóa'
                    : unlockedIglooIds.includes(item.id)
                      ? 'Đã có'
                      : 'Chưa có'
                }}
              </div>
            </div>
          </div>
        </div>

        <div class="d-flex flex-wrap justify-space-between ga-3">
          <v-btn
            color="#14566f"
            variant="flat"
            rounded="pill"
            size="large"
            class="summary-action-btn"
            prepend-icon="mdi-arrow-left"
            to="/student/path"
          >
            Quay lại lộ trình
          </v-btn>
          <v-btn
            color="#ffb547"
            variant="flat"
            rounded="pill"
            size="large"
            class="summary-action-btn summary-action-btn--amber"
            prepend-icon="mdi-refresh"
            @click="resetGame"
          >
            Chơi lại chặng
          </v-btn>
        </div>
      </div>
    </div>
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

.feeding-game-shell--long {
  height: min(690px, calc(100vh - 112px));
  min-height: 0;
  display: flex;
  flex-direction: column;
  scroll-margin-top: 96px;
}

.feeding-game-shell--long > .position-relative {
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
  text-wrap: balance;
}

.question-subtitle {
  font-size: 0.95rem;
  font-weight: 600;
  color: #334e68;
  max-width: 240px;
}

.question-equation {
  font-size: 2rem;
  line-height: 1.25;
  font-weight: 900;
  color: var(--db-ink);
  letter-spacing: 0.5px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.question-card--text .question-text {
  width: 100%;
  max-width: none;
  flex: initial;
  font-size: 2rem;
  line-height: 1.25;
  text-wrap: balance;
}

@media (min-width: 960px) {
  .question-card--text {
    display: grid !important;
    grid-template-columns: minmax(180px, 200px) minmax(0, 1fr) auto;
    gap: clamp(10px, 1.2vw, 20px) !important;
  }

  .question-card--text .question-card-meta {
    min-width: 180px;
    max-width: 200px;
  }

  .question-card--text .question-speak-btn {
    padding-inline: 14px !important;
  }
}

.question-text {
  font-size: clamp(1.2rem, 2vw, 1.55rem);
  line-height: 1.35;
  font-weight: 800;
  color: var(--db-ink);
  letter-spacing: normal;
  min-width: 0;
  flex: 1;
  max-width: 520px;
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
  display: flex;
  flex-direction: column-reverse;
  gap: 4px;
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
  position: relative;
  z-index: 3;
  flex-direction: row;
  align-items: flex-end;
  justify-content: flex-start;
  gap: 12px;
  min-height: 90px;
  max-height: 110px;
  padding: 0 0 4px;
  min-width: 0;
}

.feeding-game-shell--compact .mascot-figure :deep(svg) {
  width: 80px !important;
  height: 80px !important;
  display: block;
}

.feeding-game-shell--compact .mascot-speech-bubble {
  position: relative;
  max-width: 240px;
  padding: 8px 12px;
  font-size: 0.85rem;
  text-align: center;
}

.feeding-game-shell--compact .mascot-speech-bubble::before,
.feeding-game-shell--compact .mascot-speech-bubble::after {
  content: '';
  position: absolute;
  top: 50%;
  left: -12px;
  bottom: auto;
  transform: translateY(-50%);
  width: 0;
  height: 0;
  border-top: 9px solid transparent;
  border-bottom: 9px solid transparent;
}

.feeding-game-shell--compact .mascot-speech-bubble::before {
  border-right: 12px solid var(--db-ice-border);
}

.feeding-game-shell--compact .mascot-speech-bubble::after {
  left: -9px;
  border-right: 10px solid var(--db-ice-surface);
  border-bottom: 9px solid transparent;
  background: transparent;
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
  flex: 1;
  min-width: 0;
  min-height: 0;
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
  .question-equation,
  .question-card--text .question-text {
    font-size: 1.25rem;
  }

  .arctic-stage-layout {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .mascot-companion {
    flex-direction: row;
    justify-content: center;
  }

  .feeding-game-shell--long {
    height: auto;
    max-height: none;
  }

  .feeding-game-shell--compact .arctic-stage-layout {
    display: flex;
    flex-direction: column-reverse;
  }

  .feeding-game-shell--compact .mascot-companion {
    flex-direction: row;
    align-items: flex-end;
    justify-content: center;
    min-height: 90px;
    max-height: 110px;
  }

  .feeding-game-shell--compact .mascot-figure :deep(svg) {
    width: 80px !important;
    height: 80px !important;
  }

  .mascot-speech-bubble::after {
    display: none;
  }
}

.retry-meal-btn,
.next-meal-btn {
  min-height: 56px !important;
  padding: 0 24px !important;
  font-weight: 800 !important;
}

.retry-meal-btn {
  color: #451a03 !important;
}

.summary-grid {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 16px;
  align-items: stretch;
}

@media (max-width: 959px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
}

.summary-card {
  background: #ffffff;
  border-radius: 22px;
  box-shadow: var(--db-shadow-card);
}

.summary-kicker {
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #14566f;
}

.summary-stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.stat-pill {
  border-radius: 14px;
  padding: 10px 8px;
}

.stat-pill--amber {
  background: #fff4e0;
  color: #78350f;
}

.stat-pill--green {
  background: #dcfce7;
  color: #14532d;
}

.stat-pill--blue {
  background: #e0f2fe;
  color: #0c4a6e;
}

.stat-label {
  font-size: 0.75rem;
  font-weight: 700;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 900;
}

.wrong-review-row {
  background: #fef3c7;
  border: 1.5px solid #f59e0b;
  border-radius: 12px;
  padding: 10px 14px;
}

.igloo-count-pill {
  font-size: 0.82rem;
  font-weight: 800;
  background: #e0f2fe;
  color: #14566f;
  padding: 4px 10px;
  border-radius: 999px;
}

.igloo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

@media (max-width: 599px) {
  .igloo-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.igloo-item-card {
  position: relative;
  border-radius: 14px;
  padding: 12px 8px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.igloo-item-card--owned {
  background: #f0f9ff;
  border: 1.5px solid #bae6fd;
}

.igloo-item-card--locked {
  background: #f8fafc;
  border: 2px dashed #cbd5e1;
}

.igloo-item-card--new {
  background: #fffbeb;
  border: 2px solid #f59e0b;
}

.igloo-new-badge {
  position: absolute;
  top: -8px;
  right: 8px;
  background: #f59e0b;
  color: #451a03;
  font-size: 0.7rem;
  font-weight: 900;
  padding: 2px 8px;
  border-radius: 999px;
}

.igloo-item-name {
  font-size: 0.85rem;
  font-weight: 800;
  color: #0f293a;
}

.igloo-item-status {
  font-size: 0.75rem;
  font-weight: 700;
  color: #334e68;
}

.summary-action-btn {
  min-height: 56px !important;
  padding: 0 24px !important;
  font-weight: 800 !important;
  flex: 1 1 200px;
}

.summary-action-btn--amber {
  color: #451a03 !important;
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
