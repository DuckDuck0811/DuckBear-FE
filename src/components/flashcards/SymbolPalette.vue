<template>
  <div v-if="groups.length" class="symbol-palette rounded-lg pa-3 mt-2">
    <div class="d-flex align-center justify-space-between ga-2 mb-1">
      <span class="text-caption font-weight-bold text-primary">
        {{ t("flashcards.symbols.paletteTitle") }}
      </span>
      <v-btn
        size="x-small"
        variant="text"
        color="primary"
        class="text-none font-weight-bold"
        :prepend-icon="expanded ? 'mdi-chevron-up' : 'mdi-chevron-down'"
        @click="expanded = !expanded"
      >
        {{
          expanded
            ? t("flashcards.symbols.collapse")
            : t("flashcards.symbols.expand")
        }}
      </v-btn>
    </div>

    <div v-show="expanded" class="symbol-groups">
      <div
        v-for="group in groups"
        :key="group.groupKey"
        class="symbol-group mb-2"
      >
        <div class="text-caption text-secondary mb-1">
          {{ t(group.groupKey) }}
        </div>
        <div class="symbol-row d-flex flex-wrap ga-1">
          <v-btn
            v-for="(item, idx) in group.symbols"
            :key="idx"
            size="small"
            variant="tonal"
            color="primary"
            class="symbol-btn text-none"
            :title="symbolLabel(item)"
            :aria-label="symbolLabel(item)"
            @mousedown.prevent
            @click="handleSelect(item)"
          >
            {{ item.display || item.char }}
          </v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { getSymbolPaletteForSubject } from "../../config/symbolPalettes.config";

const props = defineProps({
  subject: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["insert"]);
const { t } = useI18n();
const expanded = ref(true);

const groups = computed(() => getSymbolPaletteForSubject(props.subject));

function symbolLabel(item) {
  if (item.labelKey) return t(item.labelKey);
  return t("flashcards.symbols.insertChar", { char: item.char });
}

function handleSelect(item) {
  if (item.type === "template") {
    emit("insert", {
      text: item.template,
      cursorOffset: item.cursorOffset ?? item.template.length,
    });
  } else {
    emit("insert", {
      text: item.char,
      cursorOffset: item.char.length,
    });
  }
}
</script>

<style scoped>
.symbol-palette {
  background: #f5f8fd;
  border: 1px solid #dce6f5;
}

.symbol-row {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.symbol-btn {
  min-width: 38px !important;
  min-height: 36px !important;
  padding: 0 8px !important;
  font-size: 1rem;
  font-weight: 600;
}
</style>
