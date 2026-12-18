<template>
  <div class="ten-frame-game">
    <!-- 2x5 Ten-Frame Bucket Card -->
    <div
      class="ten-frame-card mx-auto mb-4 pa-3 pa-md-4"
      @dragover.prevent
      @drop="onDropToBucket"
    >
      <div class="text-center text-body-2 font-weight-bold mb-2" style="color: #172B4D">
        Trong xô: {{ placedCount }} con cá
      </div>
      <div class="ten-frame-grid">
        <button
          v-for="slotIdx in 10"
          :key="slotIdx"
          type="button"
          :class="[
            'ten-frame-slot',
            slots[slotIdx - 1] ? 'ten-frame-slot--filled' : '',
            highlightCount >= slotIdx ? 'ten-frame-slot--highlight' : '',
          ]"
          :aria-label="`Ô số ${slotIdx}${slots[slotIdx - 1] ? ', đã có cá' : ', trống'}`"
          @click="onSlotClick"
        >
          <v-icon
            v-if="slots[slotIdx - 1]"
            icon="mdi-fish"
            size="28"
            :color="slots[slotIdx - 1].group === 'a' ? '#FF9F43' : '#38BDF8'"
          />
          <span v-else class="slot-num">{{ slotIdx }}</span>
        </button>
      </div>
    </div>

    <!-- Glowing Ice Hole Fish Pool -->
    <div class="ice-hole-oval mx-auto mb-4 px-5 py-3 d-flex flex-wrap align-center justify-center ga-2">
      <button
        v-for="fish in unplacedFish"
        :key="fish.id"
        type="button"
        draggable="true"
        :class="['fish-btn', fish.group === 'a' ? 'fish-btn--orange' : 'fish-btn--blue']"
        :aria-label="`Cá nhóm ${fish.group === 'a' ? '1' : '2'}, chạm để cho vào xô`"
        @dragstart="onDragStart(fish.id)"
        @click="placeFish(fish.id)"
      >
        <v-icon icon="mdi-fish" size="30" />
      </button>
      <div v-if="unplacedFish.length === 0" class="text-body-2 font-weight-bold text-white py-1">
        Đã câu hết cá vào xô! Chạm bong bóng có đáp án đúng.
      </div>
    </div>

    <!-- Pastel Bubble Answer Options (shown when all fish are placed) -->
    <template v-if="unplacedFish.length === 0">
      <div class="d-flex flex-wrap justify-center ga-3 mb-3">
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
          @click="selectedOptionId = opt.id"
        >
          {{ opt.content }}
        </button>
      </div>

      <div class="d-flex flex-wrap align-center justify-center ga-3">
        <span class="hint-pill px-4 py-1 text-caption font-weight-bold text-white">
          Chạm bong bóng có đáp án đúng.
        </span>
        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          size="large"
          :disabled="!selectedOptionId || solved"
          prepend-icon="mdi-home-heart"
          @click="submit"
        >
          Mang về tổ
        </v-btn>
      </div>
    </template>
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

const totalFish = computed(() => props.a + props.b);
const unplacedFish = computed(() => fishList.value.filter((f) => !f.placed));
const placedCount = computed(() => fishList.value.filter((f) => f.placed).length);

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
.ten-frame-card {
  max-width: 440px;
  background: rgba(242, 245, 255, 0.92);
  border-radius: 22px;
  border: 2px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 10px 24px rgba(23, 27, 75, 0.18);
}

.ten-frame-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(56px, 1fr));
  gap: 8px;
}

.ten-frame-slot {
  min-height: 56px;
  border-radius: 10px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  background: #67668a;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.slot-num {
  font-size: 0.75rem;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.45);
}

.ten-frame-slot--filled {
  background: #4e4d72;
  border-color: #93c5fd;
}

.ten-frame-slot--highlight {
  box-shadow: 0 0 0 3px rgba(255, 210, 63, 0.85);
}

.ice-hole-oval {
  max-width: 520px;
  min-height: 76px;
  border-radius: 999px;
  background: radial-gradient(ellipse at center, #1b9aaa 0%, #0f6e8c 70%, #0b4f6c 100%);
  border: 3px solid rgba(186, 230, 253, 0.85);
  box-shadow: 0 6px 20px rgba(14, 116, 144, 0.45), inset 0 4px 12px rgba(255, 255, 255, 0.25);
}

.fish-btn {
  min-width: 56px;
  min-height: 56px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.45);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.16);
  transition: transform 0.15s ease;
}

.fish-btn:hover {
  transform: translateY(-2px);
}

.fish-btn--orange {
  color: #ff9f43;
}

.fish-btn--blue {
  color: #7dd3fc;
}

.bubble-option-btn {
  min-width: 68px;
  min-height: 68px;
  border-radius: 50%;
  font-size: 1.5rem;
  font-weight: 900;
  color: #172b4d;
  border: 3px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 8px 18px rgba(20, 24, 68, 0.22), inset 0 -4px 8px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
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
  box-shadow: 0 0 0 4px #ffffff, 0 10px 22px rgba(20, 24, 68, 0.3);
}

.hint-pill {
  background: rgba(15, 23, 42, 0.65);
  border-radius: 999px;
}

@media (prefers-reduced-motion: reduce) {
  .ten-frame-slot,
  .fish-btn,
  .bubble-option-btn {
    transition: none;
  }
}
</style>
