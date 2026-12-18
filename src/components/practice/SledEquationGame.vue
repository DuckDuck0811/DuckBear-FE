<template>
  <div class="sled-game">
    <div class="text-body-2 font-weight-bold mb-3" style="color: #17303D">
      Chạm các toa số để xếp phép tính lên xe trượt tuyết:
    </div>

    <!-- Sled with 3 slots -->
    <div class="sled-track pa-3 rounded-xl mb-4 d-flex flex-wrap align-center justify-center ga-3">
      <div class="sled-slot" :aria-label="`Chỗ trống thứ nhất: ${slots[0] ?? 'trống'}`">
        {{ slots[0] ?? '?' }}
      </div>
      <div class="sled-slot sled-slot--op" :aria-label="`Dấu phép tính: ${slots[1] ?? 'trống'}`">
        {{ slots[1] ?? '?' }}
      </div>
      <div class="sled-slot" :aria-label="`Chỗ trống thứ hai: ${slots[2] ?? 'trống'}`">
        {{ slots[2] ?? '?' }}
      </div>
      <span class="text-h6 font-weight-bold" style="color: #17303D">= ?</span>
    </div>

    <!-- Available Cars -->
    <div v-if="!equationReady" class="d-flex flex-wrap justify-center ga-2 mb-3">
      <v-btn
        v-for="car in cars"
        :key="car.id"
        :disabled="car.used || solved"
        color="primary"
        variant="tonal"
        rounded="xl"
        size="large"
        class="font-weight-bold text-h6"
        style="min-width: 64px; min-height: 56px"
        :aria-label="`Toa ${car.label}`"
        @click="placeCar(car)"
      >
        {{ car.label }}
      </v-btn>
    </div>

    <!-- Result Options -->
    <div v-else class="d-flex flex-wrap ga-2">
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
        :aria-label="`Chọn kết quả là ${opt.content}`"
        @click="pickOption(opt.id)"
      >
        {{ opt.content }}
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
});

const emit = defineEmits(['submit']);

const slots = ref([null, null, null]);
const cars = ref([]);
const selectedOptionId = ref(null);

watch(
  () => [props.a, props.b],
  () => {
    slots.value = [null, null, null];
    cars.value = [
      { id: 'a', label: String(props.a), type: 'num', value: props.a, used: false },
      { id: 'op', label: '+', type: 'op', value: '+', used: false },
      { id: 'b', label: String(props.b), type: 'num', value: props.b, used: false },
    ];
    selectedOptionId.value = null;
  },
  { immediate: true },
);

const equationReady = computed(() => slots.value.every((s) => s !== null));

function placeCar(car) {
  if (car.used || props.solved) return;
  if (car.type === 'op' && slots.value[1] === null) {
    slots.value[1] = '+';
    car.used = true;
    return;
  }
  if (car.type === 'num') {
    if (slots.value[0] === null) {
      slots.value[0] = car.value;
      car.used = true;
    } else if (slots.value[2] === null) {
      slots.value[2] = car.value;
      car.used = true;
    }
  }
}

function pickOption(optId) {
  if (props.solved) return;
  selectedOptionId.value = optId;
  emit('submit', optId);
}
</script>

<style scoped>
.sled-track {
  background: #D8F0FA;
  border: 2px solid #B3E5FC;
}

.sled-slot {
  min-width: 56px;
  min-height: 56px;
  border-radius: 14px;
  background: #FFFFFF;
  border: 2px dashed #2F6BEB;
  font-size: 1.25rem;
  font-weight: 800;
  color: #17303D;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sled-slot--op {
  border-color: #FFD23F;
  background: #FFF8E1;
}
</style>
