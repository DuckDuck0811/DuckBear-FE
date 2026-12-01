<template>
  <span class="math-text">
    <template v-for="(token, idx) in tokens" :key="idx">
      <span
        v-if="token.type === 'fraction'"
        class="math-fraction"
        role="math"
        :aria-label="
          t('flashcards.symbols.fractionAria', {
            numerator: token.numerator,
            denominator: token.denominator,
          })
        "
      >
        <span class="math-fraction-num">{{ token.numerator }}</span>
        <span class="math-fraction-den">{{ token.denominator }}</span>
      </span>
      <template v-else>{{ token.value }}</template>
    </template>
  </span>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { parseMathText } from "../../utils/mathText";

const props = defineProps({
  text: {
    type: String,
    default: "",
  },
});

const { t } = useI18n();
const tokens = computed(() => parseMathText(props.text));
</script>

<style scoped>
.math-text {
  white-space: pre-wrap;
  word-break: break-word;
}

.math-fraction {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  vertical-align: middle;
  line-height: 1.05;
  margin: 0 0.16em;
  font-size: 0.85em;
}

.math-fraction-num {
  padding: 0 0.2em 0.08em;
  border-bottom: 1.5px solid currentColor;
}

.math-fraction-den {
  padding: 0.08em 0.2em 0;
}
</style>
