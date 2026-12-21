<template>
  <div class="ten-frame-game">
    <div class="fishing-stage-grid mb-3">
      <!-- Left: Legend + Oval Ice Hole Pool -->
      <div class="ice-hole-column d-flex flex-column align-center">
        <div class="d-flex flex-wrap align-center justify-center ga-2 mb-2">
          <span class="legend-pill legend-pill--a">
            <span class="legend-dot legend-dot--a">{{ a }}</span>
            cá sọc cam
          </span>
          <span class="legend-pill legend-pill--b">
            <span class="legend-dot legend-dot--b">{{ b }}</span>
            cá xanh
          </span>
          <span class="legend-pill legend-pill--hole">Hồ băng</span>
        </div>

        <div class="ice-hole-pool d-flex align-center justify-center pa-4">
          <template v-if="unplacedFish.length > 0">
            <div class="d-flex flex-wrap align-center justify-center ga-3">
              <button
                v-for="fish in unplacedGroupA"
                :key="fish.id"
                type="button"
                draggable="true"
                class="fish-btn fish-btn--a"
                aria-label="Cá nhóm 1 màu cam, chạm để bỏ vào xô"
                @dragstart="onDragStart(fish.id)"
                @click="placeFish(fish.id)"
              >
                <v-icon icon="mdi-fish" size="42" />
              </button>

              <button
                v-for="fish in unplacedGroupB"
                :key="fish.id"
                type="button"
                draggable="true"
                class="fish-btn fish-btn--b"
                aria-label="Cá nhóm 2 màu xanh, chạm để bỏ vào xô"
                @dragstart="onDragStart(fish.id)"
                @click="placeFish(fish.id)"
              >
                <v-icon icon="mdi-fish" size="42" />
              </button>
            </div>
          </template>

          <div v-else class="text-center text-body-1 font-weight-bold text-white py-2">
            Đã câu hết cá vào xô!
          </div>
        </div>
      </div>

      <!-- Center: Arrow indicator / quick-place -->
      <div class="d-none d-md-flex align-center justify-center">
        <button
          type="button"
          class="transfer-arrow-btn"
          :disabled="unplacedFish.length === 0"
          aria-label="Bỏ một con cá vào xô"
          @click="unplacedFish.length > 0 && placeFish(unplacedFish[0].id)"
        >
          <v-icon icon="mdi-arrow-right" size="24" />
        </button>
      </div>

      <!-- Right: 2x5 Ten-Frame Bucket Card ("Xô của gấu con") -->
      <div
        class="ten-frame-card pa-3 pa-sm-4"
        @dragover.prevent
        @drop="onDropToBucket"
      >
        <div class="d-flex align-center justify-space-between mb-2 px-1">
          <span class="bucket-title">Xô của gấu con</span>
          <span class="bucket-counter">Trong xô: {{ placedCount }} con</span>
        </div>

        <div class="ten-frame-grid" role="group" aria-label="Xô 10 ô của gấu con">
          <button
            v-for="slotIdx in 10"
            :key="slotIdx"
            type="button"
            :class="[
              'ten-frame-slot',
              slots[slotIdx - 1]
                ? slots[slotIdx - 1].group === 'a'
                  ? 'ten-frame-slot--filled-a'
                  : 'ten-frame-slot--filled-b'
                : 'ten-frame-slot--empty',
              highlightCount >= slotIdx ? 'ten-frame-slot--highlight' : '',
            ]"
            :aria-label="
              slots[slotIdx - 1]
                ? `Ô đã có cá nhóm ${slots[slotIdx - 1].group === 'a' ? 'cam' : 'xanh'}`
                : 'Ô trống, chạm để bỏ cá vào xô'
            "
            @click="onSlotClick"
          >
            <v-icon
              v-if="slots[slotIdx - 1]"
              icon="mdi-fish"
              size="36"
              :class="slots[slotIdx - 1].group === 'a' ? 'slot-fish--a' : 'slot-fish--b'"
            />
          </button>
        </div>

        <div v-if="placedCount >= 5" class="bucket-row-note mt-2 px-1">
          <v-icon icon="mdi-check" size="16" color="#0f766e" class="mr-1" />
          Hàng trên đã đầy 5 con rồi!
        </div>
      </div>
    </div>

    <!-- Total Selection (shown only after all fish are placed) -->
    <div v-if="unplacedFish.length === 0" class="answer-section mb-3">
      <div class="answer-prompt text-center mb-2">
        Có tất cả mấy con cá?
      </div>
      <div class="d-flex flex-wrap justify-center ga-3">
        <button
          v-for="(opt, idx) in options"
          :key="opt.id"
          type="button"
          :disabled="solved"
          :class="[
            'bubble-option-btn',
            `bubble-option-btn--${idx % 4}`,
            selectedOptionId === opt.id ? 'bubble-option-btn--selected' : '',
          ]"
          :aria-label="`Chọn tổng là ${opt.content}`"
          :aria-pressed="selectedOptionId === opt.id"
          @click="selectedOptionId = opt.id"
        >
          {{ opt.content }}
        </button>
      </div>
    </div>

    <!-- Primary Action Row with Clear Disabled Reason -->
    <div class="d-flex flex-wrap align-center justify-end ga-3">
      <div class="bucket-progress-summary">
        Đã bỏ vào xô <strong>{{ placedCount }}</strong> / {{ a + b }}
      </div>
      <v-btn
        color="primary"
        variant="flat"
        rounded="pill"
        size="x-large"
        class="submit-bucket-btn"
        :disabled="unplacedFish.length > 0 || !selectedOptionId || solved"
        :prepend-icon="unplacedFish.length > 0 || !selectedOptionId ? 'mdi-lock-outline' : 'mdi-home-heart'"
        aria-label="Mang về tổ"
        @click="submit"
      >
        {{ unplacedFish.length > 0 ? `Còn ${unplacedFish.length} con cá nữa` : 'Mang về tổ' }}
      </v-btn>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  a: { type: Number, required: true },
  b: { type: Number, required: true },
  options: { type: Array, required: true },
  solved: { type: Boolean, default: false },
  muted: { type: Boolean, default: false },
  onPlaceSound: { type: Function, default: null },
});

const emit = defineEmits(['submit']);

const fishList = ref([]);
const slots = ref(Array(10).fill(null));
const draggingId = ref(null);
const selectedOptionId = ref(null);
const highlightCount = ref(0);

watch(
  () => [props.a, props.b],
  () => {
    const list = [];
    for (let i = 0; i < props.a; i += 1) list.push({ id: `a-${i}`, group: 'a', placed: false });
    for (let i = 0; i < props.b; i += 1) list.push({ id: `b-${i}`, group: 'b', placed: false });
    fishList.value = list;
    slots.value = Array(10).fill(null);
    selectedOptionId.value = null;
    highlightCount.value = 0;
  },
  { immediate: true },
);

const unplacedFish = computed(() => fishList.value.filter((f) => !f.placed));
const unplacedGroupA = computed(() => unplacedFish.value.filter((f) => f.group === 'a'));
const unplacedGroupB = computed(() => unplacedFish.value.filter((f) => f.group === 'b'));
const placedCount = computed(() => fishList.value.filter((f) => f.placed).length);

const disabledReason = computed(() => {
  if (unplacedFish.value.length > 0) {
    return `Còn ${unplacedFish.value.length} con cá nữa`;
  }
  if (!selectedOptionId.value) {
    return 'Chọn một đáp án nhé';
  }
  return '';
});

function placeFish(fishId) {
  const fish = fishList.value.find((f) => f.id === fishId && !f.placed);
  if (!fish) return;
  const emptyIdx = slots.value.findIndex((s) => s === null);
  if (emptyIdx === -1) return;
  fish.placed = true;
  slots.value[emptyIdx] = fish;
  if (!props.muted && props.onPlaceSound) {
    props.onPlaceSound();
  }
}

function onDragStart(fishId) {
  draggingId.value = fishId;
}

function onDropToBucket() {
  if (draggingId.value) {
    placeFish(draggingId.value);
    draggingId.value = null;
  }
}

function onSlotClick() {
  if (unplacedFish.value.length > 0) {
    placeFish(unplacedFish.value[0].id);
  }
}

function submit() {
  if (!selectedOptionId.value) return;
  highlightCount.value = placedCount.value;
  emit('submit', selectedOptionId.value);
}
</script>

<style scoped>
.fishing-stage-grid {
  display: grid;
  grid-template-columns: 1fr 48px 1.15fr;
  gap: 16px;
  align-items: center;
}

@media (max-width: 959px) {
  .fishing-stage-grid {
    grid-template-columns: 1fr;
  }
}

.legend-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.94);
  color: var(--db-ink);
  box-shadow: 0 4px 10px rgba(13, 59, 77, 0.12);
}

.legend-pill--hole {
  background: #0d3b4d;
  color: #ffffff;
}

.legend-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  font-size: 0.78rem;
  font-weight: 900;
}

.legend-dot--a {
  background: #ff9f1c;
  color: #451a03;
}

.legend-dot--b {
  background: #bae6fd;
  color: #0c4a6e;
}

.ice-hole-pool {
  width: 100%;
  min-height: 196px;
  border-radius: 50%;
  background: radial-gradient(ellipse at 50% 45%, #1e7596 0%, #0d3b4d 72%, #07222d 100%);
  border: 6px solid rgba(255, 255, 255, 0.92);
  box-shadow:
    inset 0 10px 24px rgba(0, 0, 0, 0.35),
    0 12px 28px rgba(13, 59, 77, 0.22);
}

.transfer-arrow-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #ffffff;
  color: #14566f;
  border: 2px solid #bae6fd;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(13, 59, 77, 0.16);
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.transfer-arrow-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ten-frame-card {
  width: 100%;
  background: var(--db-ice-frost);
  border-radius: var(--db-radius-lg);
  border: 2.5px solid #ffffff;
  box-shadow: var(--db-shadow-card);
}

.bucket-title {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--db-ink);
}

.bucket-counter {
  font-size: 0.95rem;
  font-weight: 800;
  color: var(--db-teal);
  background: var(--db-ice-bg);
  padding: 4px 12px;
  border-radius: var(--db-radius-pill);
  border: 1.5px solid var(--db-ice-border);
}

.ten-frame-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(56px, 1fr));
  gap: 8px;
}

.ten-frame-slot {
  height: 76px;
  min-height: 76px;
  border-radius: var(--db-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform var(--db-anim-fast) ease, opacity var(--db-anim-fast) ease;
}

.bucket-row-note {
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f766e;
  display: flex;
  align-items: center;
}

.bucket-progress-summary {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--db-ink);
}

.submit-bucket-btn {
  min-height: 60px !important;
  padding: 0 28px !important;
  font-weight: 800 !important;
}

.ten-frame-slot:focus-visible {
  outline: none;
  box-shadow: var(--db-focus-ring);
}

.ten-frame-slot--empty {
  background: #f8fafc;
  border: 2.5px dashed #94a3b8;
}

.ten-frame-slot--filled-a {
  background: var(--db-group-a-bg);
  border: 2.5px solid var(--db-group-a-border);
}

.ten-frame-slot--filled-b {
  background: repeating-linear-gradient(
    -45deg,
    var(--db-group-b-bg),
    var(--db-group-b-bg) 8px,
    #bfdbfe 8px,
    #bfdbfe 16px
  );
  border: 2.5px dashed var(--db-group-b-border);
}

.slot-fish--a {
  color: var(--db-group-a-border);
}

.slot-fish--b {
  color: var(--db-group-b-border);
}

.ten-frame-slot--highlight {
  box-shadow: 0 0 0 3px var(--db-amber);
}

.ice-hole-pool {
  max-width: 620px;
  min-height: 92px;
  border-radius: var(--db-radius-pill);
  background: radial-gradient(ellipse at center, #1b9aaa 0%, var(--db-teal) 70%, var(--db-teal-dark) 100%);
  border: 3px solid rgba(186, 230, 253, 0.9);
  box-shadow: 0 6px 20px rgba(13, 59, 77, 0.45), inset 0 4px 12px rgba(255, 255, 255, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
}

.fish-group-cluster {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--db-radius-pill);
  background: rgba(255, 255, 255, 0.14);
}

.group-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  border-radius: 50%;
  font-size: 1.1rem;
  font-weight: 900;
}

.group-count-badge--a {
  background: var(--db-group-a-bg);
  color: var(--db-group-a-ink);
  border: 2px solid var(--db-group-a-border);
}

.group-count-badge--b {
  background: var(--db-group-b-bg);
  color: var(--db-group-b-ink);
  border: 2px dashed var(--db-group-b-border);
}

.fish-btn {
  min-width: var(--db-item-size);
  min-height: var(--db-item-size);
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  touch-action: manipulation;
  box-shadow: var(--db-shadow-btn);
  transition: transform var(--db-anim-fast) ease;
  animation: fish-invite 2s ease-in-out infinite;
}

.fish-btn:hover {
  transform: translateY(-3px) scale(1.04);
}

.fish-btn:focus-visible {
  outline: none;
  box-shadow: var(--db-focus-ring);
}

.fish-btn--a {
  background: var(--db-group-a);
  color: var(--db-group-a-ink);
  border: 3px solid var(--db-group-a-border);
}

.fish-btn--b {
  background: repeating-linear-gradient(
    -45deg,
    var(--db-group-b-bg),
    var(--db-group-b-bg) 8px,
    #93c5fd 8px,
    #93c5fd 16px
  );
  color: var(--db-group-b-ink);
  border: 3px dashed var(--db-group-b-border);
}

@keyframes fish-invite {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

.answer-prompt {
  font-size: 1.15rem;
  font-weight: 900;
  color: #ffffff;
  text-shadow: 0 2px 6px rgba(13, 59, 77, 0.5);
}

.bubble-option-btn {
  min-width: 68px;
  min-height: 68px;
  border-radius: 50%;
  font-size: 1.6rem;
  font-weight: 900;
  color: var(--db-ink);
  border: 3px solid #ffffff;
  box-shadow: var(--db-shadow-btn);
  cursor: pointer;
  touch-action: manipulation;
  transition: transform var(--db-anim-fast) ease;
}

.bubble-option-btn:focus-visible {
  outline: none;
  box-shadow: var(--db-focus-ring);
}

.bubble-option-btn--0 {
  background: radial-gradient(circle at 30% 30%, #f3e8ff 0%, #c4b5fd 100%);
}

.bubble-option-btn--1 {
  background: radial-gradient(circle at 30% 30%, #ffedd5 0%, #fdba74 100%);
}

.bubble-option-btn--2 {
  background: radial-gradient(circle at 30% 30%, #ccfbf1 0%, #5eead4 100%);
}

.bubble-option-btn--3 {
  background: radial-gradient(circle at 30% 30%, #fef9c3 0%, #fde047 100%);
}

.bubble-option-btn--selected {
  transform: scale(1.1);
  box-shadow: 0 0 0 4px #ffffff, var(--db-shadow-card);
}

.submit-bucket-btn {
  min-height: var(--db-touch-min);
  min-width: 220px;
  font-size: 1.05rem;
  font-weight: 900;
}

.disabled-reason-pill {
  background: rgba(13, 59, 77, 0.85);
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 4px 14px;
  border-radius: var(--db-radius-pill);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

@media (prefers-reduced-motion: reduce) {
  .ten-frame-slot,
  .fish-btn,
  .bubble-option-btn {
    transition: none;
    animation: none;
  }
}
</style>
