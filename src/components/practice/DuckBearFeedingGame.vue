<template>
  <div ref="gameRoot" class="feeding-game-shell rounded-xl pa-4 pa-md-6 position-relative overflow-hidden">
    <!-- Arctic Night Sky Decorations -->
    <div class="arctic-moon" aria-hidden="true" />
    <div class="arctic-stars" aria-hidden="true" />
    <div
      class="aurora-ribbon"
      aria-hidden="true"
      :style="{ opacity: Math.min(1, 0.35 + (completedCount / totalMeals) * 0.65) }"
    />
    <svg class="arctic-mountains" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,220 L0,130 L130,55 L260,140 L410,40 L570,135 L730,50 L890,145 L1050,45 L1200,120 L1200,220 Z" fill="rgba(45, 43, 108, 0.55)" />
      <path d="M0,220 L0,155 L190,90 L340,165 L520,85 L680,170 L840,95 L1010,160 L1200,105 L1200,220 Z" fill="rgba(78, 76, 158, 0.45)" />
    </svg>
    <div class="arctic-ice-floor" aria-hidden="true" />

    <!-- Top HUD -->
    <div class="arctic-hud d-flex flex-wrap align-center justify-space-between ga-3 mb-4 position-relative" style="z-index: 3">
      <div class="d-flex align-center ga-3">
        <div class="hud-avatar d-flex align-center justify-center">
          <DuckBearMascot :size="38" />
        </div>
        <div class="text-subtitle-1 font-weight-bold text-white">
          Câu {{ currentIndex + 1 }} / {{ totalMeals }}
        </div>
        <!-- Diamond Progress Nodes -->
        <div class="d-flex align-center ga-2 ml-1" aria-label="Tiến độ các câu">
          <span
            v-for="idx in totalMeals"
            :key="idx"
            :class="[
              'diamond-node',
              idx - 1 < completedCount ? 'diamond-node--done' : '',
              idx - 1 === currentIndex ? 'diamond-node--active' : '',
            ]"
          />
        </div>
      </div>

      <div class="d-flex align-center ga-2">
        <div class="hud-hearts d-none d-sm-flex align-center ga-1 mr-1" :aria-label="`No bụng ${fullnessPercent}%`">
          <v-icon
            v-for="h in 3"
            :key="h"
            icon="mdi-heart"
            size="18"
            :color="fullnessPercent >= h * 30 ? '#FF6B8B' : 'rgba(255,255,255,0.28)'"
          />
        </div>
        <div class="hud-fish-badge d-flex align-center ga-1 px-3 py-1 rounded-pill">
          <v-icon icon="mdi-fish" size="18" color="#FF9F43" />
          <span class="text-body-2 font-weight-bold text-white">{{ firstTryCorrectCount }}</span>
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
          class="hud-icon-btn"
          @click="$emit('exit')"
        >
          Thoát
        </v-btn>
      </div>
    </div>

    <!-- Active Meal Question -->
    <div v-if="!finished && currentQuestion" class="position-relative" style="z-index: 3">
      <!-- Center Question Pill -->
      <div class="d-flex align-center justify-center position-relative mb-4">
        <div class="question-pill d-inline-flex align-center ga-3 px-6 py-3">
          <h2 class="text-h4 text-md-h3 font-weight-black mb-0" style="color: #172B4D; letter-spacing: 0.5px">
            {{ currentQuestion.content }}
          </h2>
          <v-btn
            v-if="hasViVoice"
            icon="mdi-volume-high"
            color="primary"
            variant="tonal"
            size="small"
            aria-label="Nghe câu hỏi"
            @click="speakQuestion"
          />
        </div>
      </div>

      <!-- Stage Content with Mascot -->
      <div class="arctic-stage-area pa-2 pa-md-3">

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
      <v-alert
        v-if="feedback"
        :type="feedback.type"
        variant="tonal"
        rounded="xl"
        class="mt-4"
      >
        <div class="font-weight-bold">{{ feedback.title }}</div>
        <div v-if="feedback.detail" class="text-body-2 mt-1">{{ feedback.detail }}</div>
      </v-alert>

      <div v-if="mealSolved" class="d-flex justify-end mt-4">
        <v-btn
          color="primary"
          variant="flat"
          size="large"
          rounded="pill"
          prepend-icon="mdi-arrow-right"
          @click="nextMeal"
        >
          {{ currentIndex + 1 >= totalMeals ? 'Xem kết quả chặng' : 'Bữa tiếp theo' }}
        </v-btn>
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
const completedCount = computed(() =>
  mealSolved.value ? currentIndex.value + 1 : currentIndex.value,
);
const fullnessPercent = computed(() =>
  Math.round((completedCount.value / totalMeals.value) * 100),
);
const stars = computed(() =>
  computeFeedingStars(firstTryCorrectCount.value, totalMeals.value),
);

onMounted(() => {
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
  background: linear-gradient(180deg, #1b1b4b 0%, #3b3b8f 38%, #6866b8 68%, #9b99e8 100%);
  min-height: 520px;
  box-shadow: 0 18px 40px rgba(27, 27, 75, 0.25);
}

.arctic-moon {
  position: absolute;
  top: 28px;
  right: 72px;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fffef2 0%, #e7ecff 65%, rgba(231, 236, 255, 0) 100%);
  box-shadow: 0 0 36px rgba(235, 242, 255, 0.65);
  pointer-events: none;
  z-index: 1;
}

.arctic-stars {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(2px 2px at 12% 18%, rgba(255, 255, 255, 0.85), transparent),
    radial-gradient(1.5px 1.5px at 28% 12%, rgba(255, 255, 255, 0.75), transparent),
    radial-gradient(2px 2px at 48% 24%, rgba(255, 255, 255, 0.7), transparent),
    radial-gradient(1.5px 1.5px at 66% 14%, rgba(255, 255, 255, 0.85), transparent),
    radial-gradient(2px 2px at 84% 28%, rgba(255, 255, 255, 0.75), transparent),
    radial-gradient(1.5px 1.5px at 92% 16%, rgba(255, 255, 255, 0.7), transparent);
  pointer-events: none;
  z-index: 1;
}

.aurora-ribbon {
  position: absolute;
  top: -20px;
  left: -10%;
  right: -10%;
  height: 180px;
  background: linear-gradient(105deg, rgba(64, 224, 208, 0.38) 0%, rgba(114, 239, 221, 0.28) 45%, rgba(167, 139, 250, 0.35) 100%);
  filter: blur(24px);
  transform: rotate(-4deg);
  transition: opacity 0.4s ease;
  pointer-events: none;
  z-index: 1;
}

.arctic-mountains {
  position: absolute;
  bottom: 90px;
  left: 0;
  width: 100%;
  height: 190px;
  pointer-events: none;
  z-index: 1;
}

.arctic-ice-floor {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120px;
  background: linear-gradient(180deg, rgba(196, 198, 245, 0.65) 0%, rgba(226, 229, 255, 0.92) 100%);
  border-top: 2px solid rgba(255, 255, 255, 0.45);
  pointer-events: none;
  z-index: 1;
}

.hud-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  border: 2px solid rgba(255, 255, 255, 0.85);
  overflow: hidden;
}

.diamond-node {
  width: 12px;
  height: 12px;
  transform: rotate(45deg);
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.28);
  border: 1.5px solid rgba(255, 255, 255, 0.45);
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.diamond-node--done {
  background: #4ade80;
  border-color: #bbf7d0;
}

.diamond-node--active {
  background: #5eead4;
  border-color: #ffffff;
  box-shadow: 0 0 10px rgba(94, 234, 212, 0.9);
  transform: rotate(45deg) scale(1.18);
}

.hud-fish-badge {
  background: rgba(15, 23, 42, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.hud-icon-btn {
  background: rgba(15, 23, 42, 0.4) !important;
  border: 1px solid rgba(255, 255, 255, 0.22);
}

.question-pill {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(232, 239, 255, 0.94) 100%);
  border-radius: 24px;
  border: 2px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 10px 26px rgba(20, 24, 68, 0.24);
}

.arctic-stage-area {
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(6px);
  border-radius: 24px;
  border: 1.5px solid rgba(255, 255, 255, 0.28);
}

.ice-card-btn {
  min-height: 64px;
}

@media (prefers-reduced-motion: reduce) {
  .aurora-ribbon,
  .diamond-node {
    transition: none;
  }
}
</style>
