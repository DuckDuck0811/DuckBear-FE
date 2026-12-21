<template>
  <div class="number-line-game">
    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
      <div class="jump-instruction-pill">
        <v-icon icon="mdi-waves" size="18" color="#14566f" class="mr-1" />
        Nhảy thêm <span class="jump-count-badge">{{ b }}</span> bước, rồi chạm tảng băng đích
      </div>
      <span v-if="showArcHint" class="jump-hint-pill">
        Gợi ý: Đếm thêm {{ b }} bước từ {{ a }}!
      </span>
    </div>

    <div class="ice-track d-flex flex-wrap align-end justify-center ga-2 py-5 px-3 rounded-xl mb-3">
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
        <div v-if="num - 1 === bearPos" class="bear-on-floe">
          <DuckBearMascot :size="44" />
          <span class="start-tag">Bắt đầu</span>
        </div>
        <span class="ice-floe-num">{{ num - 1 }}</span>
      </button>
    </div>

    <div class="d-flex flex-wrap align-center justify-space-between ga-2">
      <div class="ice-helper-pill">
        <v-icon icon="mdi-information-outline" size="18" color="#14566f" class="mr-1" />
        Đếm {{ b }} bước từ tảng số {{ a }} rồi chạm vào tảng băng em chọn.
      </div>
      <div class="ice-lock-pill">
        <v-icon icon="mdi-lock-outline" size="18" class="mr-1" />
        Chọn một tảng băng nhé
      </div>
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
.jump-instruction-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #ffffff;
  color: #0f293a;
  font-size: 0.92rem;
  font-weight: 800;
  padding: 6px 14px;
  border-radius: 999px;
  box-shadow: 0 4px 12px rgba(13, 59, 77, 0.12);
}

.jump-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #bae6fd;
  color: #0c4a6e;
  border: 2px dashed #0284c7;
  font-weight: 900;
}

.jump-hint-pill {
  background: #fef3c7;
  color: #92400e;
  font-size: 0.85rem;
  font-weight: 800;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1.5px solid #f59e0b;
}

.ice-track {
  background: rgba(255, 255, 255, 0.22);
  border: 2px solid rgba(255, 255, 255, 0.45);
  min-height: 170px;
}

.ice-floe-btn {
  position: relative;
  min-width: 58px;
  min-height: 68px;
  border-radius: 16px;
  background: #ffffff;
  border: 2px solid #bae6fd;
  color: #0f293a;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 6px 0 #9bd5ea;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.ice-floe-btn--bear {
  background: #fffbeb;
  border: 3px solid #d97706;
  box-shadow: 0 6px 0 #d97706;
}

.bear-on-floe {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: -32px;
  margin-bottom: 2px;
}

.start-tag {
  font-size: 0.68rem;
  font-weight: 800;
  color: #78350f;
}

.ice-floe-num {
  font-size: 1.35rem;
  font-weight: 900;
}

.ice-helper-pill {
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.94);
  color: #0f293a;
  font-size: 0.88rem;
  font-weight: 700;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1.5px solid #bae6fd;
}

.ice-lock-pill {
  display: inline-flex;
  align-items: center;
  background: rgba(226, 232, 240, 0.92);
  color: #334e68;
  font-size: 0.92rem;
  font-weight: 800;
  min-height: 48px;
  padding: 8px 18px;
  border-radius: 999px;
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
