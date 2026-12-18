<template>
  <div class="number-line-game">
    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-4">
      <v-chip color="primary" variant="tonal" class="font-weight-bold">
        Bắt đầu ở số {{ a }} · Nhảy thêm {{ b }} bước
      </v-chip>
      <span v-if="showArcHint" class="text-caption font-weight-bold text-warning">
        Gợi ý: Đếm thêm {{ b }} bước từ {{ a }}!
      </span>
    </div>

    <div class="ice-track d-flex flex-wrap align-center justify-center ga-2 py-4 px-2 rounded-xl">
      <button
        v-for="num in 11"
        :key="num - 1"
        type="button"
        :disabled="solved"
        :class="[
          'ice-floe-btn',
          num - 1 === bearPos ? 'ice-floe-btn--bear' : '',
          num - 1 === wrongNum ? 'ice-floe-btn--shake' : '',
          showArcHint && num - 1 > a && num - 1 <= a + b ? 'ice-floe-btn--hint' : '',
        ]"
        :aria-label="`Tảng băng số ${num - 1}${num - 1 === a ? ', vị trí bắt đầu' : ''}`"
        @click="pickFloe(num - 1)"
      >
        <DuckBearMascot v-if="num - 1 === bearPos" :size="30" class="mb-1" />
        <span class="text-subtitle-1 font-weight-bold">{{ num - 1 }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import DuckBearMascot from '../shared/DuckBearMascot.vue';

const props = defineProps({
  a: { type: Number, required: true },
  b: { type: Number, required: true },
  options: { type: Array, required: true },
  solved: { type: Boolean, default: false },
  showArcHint: { type: Boolean, default: false },
});

const emit = defineEmits(['submit']);

const bearPos = ref(props.a);
const wrongNum = ref(null);

watch(
  () => [props.a, props.b],
  () => {
    bearPos.value = props.a;
    wrongNum.value = null;
  },
);

function pickFloe(num) {
  if (props.solved) return;
  const matchingOpt = props.options.find(
    (o) => Number(String(o.content).trim()) === num,
  );
  if (num === props.a + props.b && matchingOpt) {
    bearPos.value = num;
    emit('submit', matchingOpt.id);
    return;
  }

  wrongNum.value = num;
  setTimeout(() => {
    wrongNum.value = null;
  }, 400);

  const fallbackOpt =
    matchingOpt ??
    props.options.find((o) => Number(String(o.content).trim()) !== props.a + props.b) ??
    props.options[0];
  if (fallbackOpt) {
    emit('submit', fallbackOpt.id);
  }
}
</script>

<style scoped>
.ice-track {
  background: #D8F0FA;
  border: 2px solid #B3E5FC;
}

.ice-floe-btn {
  min-width: 56px;
  min-height: 56px;
  border-radius: 14px;
  background: #FFFFFF;
  border: 2px solid #90CAF9;
  color: #17303D;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ice-floe-btn--bear {
  background: #FFF8E1;
  border-color: #FFD23F;
  box-shadow: 0 0 0 3px rgba(255, 210, 63, 0.35);
}

.ice-floe-btn--hint {
  border-color: #FB8C00;
  background: #FFF3E0;
}

.ice-floe-btn--shake {
  animation: floe-shake 0.35s ease;
}

@keyframes floe-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

@media (prefers-reduced-motion: reduce) {
  .ice-floe-btn--shake {
    animation: none;
  }
}
</style>
