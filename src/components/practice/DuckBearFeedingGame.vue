<template>
  <div ref="gameRoot" class="feeding-game-shell rounded-xl pa-4 pa-md-6 position-relative overflow-hidden">
    <!-- Aurora Sky & Top HUD -->
    <div class="aurora-sky mb-4 pa-3 rounded-xl">
      <div
        class="aurora-ribbon"
        :style="{ opacity: Math.min(1, 0.15 + (completedCount / totalMeals) * 0.85) }"
      />
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 position-relative" style="z-index: 2">
        <div class="d-flex align-center ga-3">
          <DuckBearMascot :size="52" />
          <div>
            <div class="text-subtitle-1 font-weight-bold text-white">
              DuckBear đi kiếm ăn
            </div>
            <div class="text-caption text-blue-lighten-4">
              Bữa {{ currentIndex + 1 }} / {{ totalMeals }} · No bụng: {{ fullnessPercent }}%
            </div>
          </div>
        </div>

        <div class="d-flex align-center ga-2">
          <v-btn
            :icon="muted ? 'mdi-volume-off' : 'mdi-volume-high'"
            variant="tonal"
            color="white"
            size="small"
            :aria-label="muted ? 'Bật âm thanh' : 'Tắt âm thanh'"
            @click="toggleMute"
          />
          <v-btn
            :icon="isFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'"
            variant="tonal"
            color="white"
            size="small"
            :aria-label="isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'"
            @click="toggleFullscreen"
          />
          <v-btn
            variant="tonal"
            color="white"
            size="small"
            rounded="pill"
            @click="$emit('exit')"
          >
            Thoát
          </v-btn>
        </div>
      </div>

      <!-- Fullness ("No bụng") Progress -->
      <div class="mt-3 position-relative" style="z-index: 2">
        <v-progress-linear
          :model-value="fullnessPercent"
          color="#FFD23F"
          bg-color="rgba(255,255,255,0.25)"
          height="10"
          rounded
        />
      </div>

      <!-- 5-Meal Stage Map -->
      <div class="d-flex align-center justify-space-between mt-3 px-2 position-relative" style="z-index: 2">
        <div
          v-for="idx in totalMeals"
          :key="idx"
          :class="[
            'meal-node d-flex align-center justify-center',
            idx - 1 < completedCount ? 'meal-node--done' : '',
            idx - 1 === currentIndex ? 'meal-node--active' : '',
          ]"
        >
          <v-icon
            :icon="idx - 1 < completedCount ? 'mdi-check' : 'mdi-fish'"
            size="16"
            :color="idx - 1 < completedCount ? 'white' : '#17303D'"
          />
        </div>
      </div>
    </div>

    <!-- Active Meal Question -->
    <v-card v-if="!finished && currentQuestion" variant="flat" rounded="xl" class="bg-white pa-5 pa-md-6">
      <div class="d-flex flex-wrap align-center justify-space-between gap-2 mb-4">
        <h2 class="text-h5 text-md-h4 font-weight-bold" style="color: #17303D">
          {{ currentQuestion.content }}
        </h2>
        <v-btn
          v-if="hasViVoice"
          color="primary"
          variant="tonal"
          rounded="pill"
          prepend-icon="mdi-volume-high"
          aria-label="Nghe câu hỏi"
          @click="speakQuestion"
        >
          Nghe câu hỏi
        </v-btn>
      </div>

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
    </v-card>

    <!-- Stage Summary -->
    <v-card v-else-if="finished" variant="flat" rounded="xl" class="bg-white pa-6 text-center">
      <DuckBearMascot :size="80" class="mb-2" />
      <h2 class="text-h5 font-weight-bold mb-1" style="color: #17303D">
        Gấu con đã no bụng rồi!
      </h2>
      <div class="text-body-1 text-medium-emphasis mb-3">
        Bé đạt {{ stars }} sao · Đúng lần đầu {{ firstTryCorrectCount }} / {{ totalMeals }} bữa
      </div>
      <div class="d-flex justify-center ga-1 mb-4">
        <v-icon
          v-for="s in 3"
          :key="s"
          icon="mdi-star"
          size="36"
          :color="s <= stars ? '#FFD23F' : 'grey-lighten-2'"
        />
      </div>
      <div class="d-flex flex-wrap justify-center ga-3">
        <v-btn color="primary" variant="flat" rounded="pill" @click="$emit('finish')">
          Hoàn thành chặng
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
import DuckBearMascot from '../shared/DuckBearMascot.vue';
import TenFrameFishingGame from './TenFrameFishingGame.vue';
import NumberLineIceGame from './NumberLineIceGame.vue';
import { GAME_TYPES, mapQuestionToGame } from '../../utils/questionToGameMapper';

const props = defineProps({
  questions: { type: Array, required: true },
  onAnswer: { type: Function, required: true },
});

defineEmits(['exit', 'finish']);

const gameRoot = ref(null);
const isFullscreen = ref(false);
const muted = ref(localStorage.getItem('duckbear_game_muted') === 'true');
const hasViVoice = ref(false);

const currentIndex = ref(0);
const wrongAttemptsThisMeal = ref(0);
const recordedFirstAttempt = ref({});
const mealSolved = ref(false);
const selectedId = ref(null);
const feedback = ref(null);
const finished = ref(false);
const firstTryCorrectCount = ref(0);

let audioCtx = null;

const totalMeals = computed(() => props.questions.length || 1);
const currentQuestion = computed(() => props.questions[currentIndex.value] || null);
const prevGameType = ref(null);
const activeGame = computed(() => {
  if (!currentQuestion.value) {
    return { interactionType: GAME_TYPES.ICE_CARDS_2X2, operands: null };
  }
  return mapQuestionToGame(currentQuestion.value, prevGameType.value);
});
const completedCount = computed(() =>
  mealSolved.value ? currentIndex.value + 1 : currentIndex.value,
);
const fullnessPercent = computed(() =>
  Math.round((completedCount.value / totalMeals.value) * 100),
);
const stars = computed(() => {
  const ratio = firstTryCorrectCount.value / totalMeals.value;
  if (ratio >= 0.8) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
});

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

  let result;
  if (!recordedFirstAttempt.value[currentQuestion.value.id]) {
    result = await props.onAnswer(currentQuestion.value.id, optId);
    recordedFirstAttempt.value[currentQuestion.value.id] = result;
    if (result?.isCorrect) {
      firstTryCorrectCount.value += 1;
    }
  } else {
    const first = recordedFirstAttempt.value[currentQuestion.value.id];
    result = {
      ...first,
      isCorrect: optId === first.correctOptionId,
    };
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
    finished.value = true;
    return;
  }
  currentIndex.value += 1;
  wrongAttemptsThisMeal.value = 0;
  mealSolved.value = false;
  selectedId.value = null;
  feedback.value = null;
}
</script>

<style scoped>
.feeding-game-shell {
  background: #EAF6FF;
}

.aurora-sky {
  background: linear-gradient(135deg, #17303D 0%, #1B5E7A 100%);
  position: relative;
  overflow: hidden;
}

.aurora-ribbon {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(46, 204, 113, 0.35), rgba(52, 152, 219, 0.45), rgba(155, 89, 182, 0.35));
  transition: opacity 0.4s ease;
}

.meal-node {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
}

.meal-node--done {
  background: #22B573;
}

.meal-node--active {
  background: #FFD23F;
  box-shadow: 0 0 0 4px rgba(255, 210, 63, 0.35);
}

.ice-card-btn {
  min-height: 64px;
}

@media (prefers-reduced-motion: reduce) {
  .aurora-ribbon {
    transition: none;
  }
}
</style>
