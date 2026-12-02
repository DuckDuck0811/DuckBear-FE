<template>
  <span>
    <template v-for="(seg, idx) in segments" :key="idx">
      <span
        v-if="seg.annotation"
        role="button"
        tabindex="0"
        class="lesson-highlight"
        :class="`lesson-highlight-${seg.annotation.color.toLowerCase()}`"
        :data-annotation-id="seg.annotation.id"
        @click.stop="emit('select-annotation', seg.annotation, $event)"
        @keydown.enter.prevent="
          emit('select-annotation', seg.annotation, $event)
        "
      >{{ seg.text }}</span>
      <template v-else>{{ seg.text }}</template>
    </template>
  </span>
</template>

<script setup>
import { computed } from "vue";
import {
  anchorAnnotation,
  splitTextByAnnotations,
} from "../../utils/annotationAnchor";

const props = defineProps({
  text: {
    type: String,
    default: "",
  },
  blockKey: {
    type: String,
    default: "",
  },
  annotations: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["select-annotation"]);

const segments = computed(() => {
  if (!props.text) return [];
  const relevant = props.annotations.filter(
    (a) => !props.blockKey || a.blockKey === props.blockKey,
  );
  if (!relevant.length) {
    return [{ text: props.text, annotation: null }];
  }

  const ranges = [];
  for (const ann of relevant) {
    const pos = anchorAnnotation(props.text, ann);
    if (pos) {
      ranges.push({ ...pos, annotation: ann });
    }
  }
  return splitTextByAnnotations(props.text, ranges);
});
</script>

<style scoped>
.lesson-highlight {
  border-radius: 3px;
  padding: 0 2px;
  cursor: pointer;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-thickness: 2px;
}

.lesson-highlight-yellow {
  background-color: rgba(250, 204, 21, 0.35);
  text-decoration-color: #ca8a04;
}

.lesson-highlight-green {
  background-color: rgba(74, 222, 128, 0.32);
  text-decoration-color: #16a34a;
}

.lesson-highlight-blue {
  background-color: rgba(96, 165, 250, 0.32);
  text-decoration-color: #2563eb;
}

.lesson-highlight-pink {
  background-color: rgba(244, 114, 182, 0.32);
  text-decoration-color: #db2777;
}
</style>
