<template>
  <div class="dig-ice-game">
    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
      <div class="text-body-2 font-weight-bold" style="color: #17303D">
        Chạm vào từng khối băng để tìm cá ({{ brokenCount }} / {{ totalBlocks }})
      </div>
      <v-chip size="small" color="primary" variant="tonal" class="font-weight-bold">
        Đã tìm thấy: {{ brokenCount }} con cá
      </v-chip>
    </div>

    <div class="ice-blocks-grid pa-3 rounded-xl mb-4">
      <button
        v-for="block in blocks"
        :key="block.id"
        type="button"
        :disabled="block.broken || solved"
        :class="[
          'ice-block-btn',
          block.broken ? 'ice-block-btn--broken' : '',
          block.broken && block.group === 'a' ? 'ice-block-btn--light' : '',
          block.broken && block.group === 'b' ? 'ice-block-btn--dark' : '',
        ]"
        :aria-label="block.broken ? `Khối băng đã vỡ, có 1 con cá` : `Đập khối băng số ${block.index + 1}`"
        @click="crackBlock(block.id)"
      >
        <v-icon
          v-if="block.broken"
          icon="mdi-fish"
          size="28"
          :color="block.group === 'a' ? '#0288D1' : '#01579B'"
        />
        <v-icon v-else icon="mdi-cube-outline" size="28" color="#1B5E7A" />
      </button>
    </div>

    <template v-if="brokenCount === totalBlocks">
      <div class="d-flex flex-wrap ga-2">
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
          @click="pickOption(opt.id)"
        >
          {{ opt.content }}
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
  onCrackSound: { type: Function, default: null },
});

const emit = defineEmits(['submit']);

const blocks = ref([]);
const selectedOptionId = ref(null);

watch(
  () => [props.a, props.b],
  () => {
    const list = [];
    for (let i = 0; i < props.a; i += 1) {
      list.push({ id: `a-${i}`, index: list.length, group: 'a', broken: false });
    }
    for (let i = 0; i < props.b; i += 1) {
      list.push({ id: `b-${i}`, index: list.length, group: 'b', broken: false });
    }
    blocks.value = list;
    selectedOptionId.value = null;
  },
  { immediate: true },
);

const totalBlocks = computed(() => props.a + props.b);
const brokenCount = computed(() => blocks.value.filter((b) => b.broken).length);

function crackBlock(id) {
  const block = blocks.value.find((b) => b.id === id && !b.broken);
  if (!block) return;
  block.broken = true;
  if (!props.muted && props.onCrackSound) {
    props.onCrackSound();
  }
}

function pickOption(optId) {
  if (props.solved) return;
  selectedOptionId.value = optId;
  emit('submit', optId);
}
</script>

<style scoped>
.ice-blocks-grid {
  background: #D8F0FA;
  border: 2px solid #B3E5FC;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.ice-block-btn {
  min-width: 56px;
  min-height: 56px;
  border-radius: 14px;
  background: #FFFFFF;
  border: 2px solid #81D4FA;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.ice-block-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.ice-block-btn--light {
  background: #E1F5FE;
  border-color: #4FC3F7;
}

.ice-block-btn--dark {
  background: #B3E5FC;
  border-color: #0288D1;
}

@media (prefers-reduced-motion: reduce) {
  .ice-block-btn {
    transition: none;
  }
}
</style>
