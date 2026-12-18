<template>
  <div class="ten-frame-game">
    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
      <div class="text-body-2 font-weight-bold" style="color: #17303D">
        Chạm hoặc kéo từng con cá vào xô 10 ô ({{ placedCount }} / {{ totalFish }})
      </div>
      <v-chip size="small" color="primary" variant="tonal" class="font-weight-bold">
        Trong xô: {{ placedCount }} con cá
      </v-chip>
    </div>

    <!-- Fish Pool (Two groups with distinct brightness) -->
    <div class="ice-hole pa-3 rounded-xl mb-3 d-flex flex-wrap align-center ga-2">
      <button
        v-for="fish in unplacedFish"
        :key="fish.id"
        type="button"
        draggable="true"
        :class="['fish-btn', fish.group === 'a' ? 'fish-btn--light' : 'fish-btn--dark']"
        :aria-label="`Cá nhóm ${fish.group === 'a' ? '1' : '2'}, chạm để cho vào xô`"
        @dragstart="onDragStart(fish.id)"
        @click="placeFish(fish.id)"
      >
        <v-icon icon="mdi-fish" size="28" />
      </button>
      <div v-if="unplacedFish.length === 0" class="text-caption font-weight-bold text-primary py-2">
        Đã câu hết cá vào xô! Hãy chọn tổng số cá bên dưới.
      </div>
    </div>

    <!-- 2x5 Ten-Frame Bucket -->
    <div
      class="ten-frame-grid mb-4"
      @dragover.prevent
      @drop="onDropToBucket"
    >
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
          size="26"
          :color="slots[slotIdx - 1].group === 'a' ? '#0288D1' : '#01579B'"
        />
        <span v-else class="text-caption text-medium-emphasis">{{ slotIdx }}</span>
      </button>
    </div>

    <!-- Answer Options (shown when all fish are placed) -->
    <template v-if="unplacedFish.length === 0">
      <div class="d-flex flex-wrap ga-2 mb-3">
        <v-btn
          v-for="opt in options"
          :key="opt.id"
          :color="selectedOptionId === opt.id ? (solved ? 'success' : 'primary') : 'primary'"
          :variant="selectedOptionId === opt.id ? 'flat' : 'outlined'"
          rounded="xl"
          size="large"
          :disabled="solved"
          class="flex-grow-1 font-weight-bold text-h6"
          style="min-height: 56px; min-width: 72px"
          :aria-label="`Chọn tổng là ${opt.content}`"
          @click="selectedOptionId = opt.id"
        >
          {{ opt.content }}
        </v-btn>
      </div>

      <div class="d-flex justify-end">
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
.ice-hole {
  background: #D8F0FA;
  border: 2px dashed #81D4FA;
  min-height: 72px;
}

.fish-btn {
  min-width: 56px;
  min-height: 56px;
  border-radius: 14px;
  border: 2px solid transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.fish-btn--light {
  background: #E1F5FE;
  color: #0288D1;
  border-color: #81D4FA;
}

.fish-btn--dark {
  background: #B3E5FC;
  color: #01579B;
  border-color: #29B6F6;
}

.ten-frame-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(56px, 1fr));
  gap: 8px;
}

.ten-frame-slot {
  min-height: 56px;
  border-radius: 12px;
  border: 2px solid #B0BEC5;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ten-frame-slot--filled {
  background: #E8F5E9;
  border-color: #66BB6A;
}

.ten-frame-slot--highlight {
  box-shadow: 0 0 0 3px rgba(255, 210, 63, 0.7);
}
</style>
