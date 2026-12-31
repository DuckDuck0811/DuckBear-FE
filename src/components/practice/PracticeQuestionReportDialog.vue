<template>
  <v-dialog :model-value="modelValue" max-width="480" @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="xl" class="pa-2">
      <v-card-title class="text-h6 font-weight-bold">{{ t('questionReport.title') }}</v-card-title>
      <v-card-text>
        <p class="text-body-2 text-medium-emphasis mb-4">{{ t('questionReport.description') }}</p>
        <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-3">{{ error }}</v-alert>
        <v-radio-group v-model="selectedReason" hide-details>
          <v-radio v-for="reason in reasons" :key="reason.value" :label="reason.title" :value="reason.value" />
        </v-radio-group>
      </v-card-text>
      <v-card-actions class="px-4 pb-4">
        <v-spacer />
        <v-btn variant="text" @click="$emit('update:modelValue', false)">{{ t('questionReport.cancel') }}</v-btn>
        <v-btn color="primary" :disabled="!selectedReason" :loading="loading" @click="submit">
          {{ t('questionReport.submit') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
});

const emit = defineEmits(['update:modelValue', 'submit']);
const { t } = useI18n();
const selectedReason = ref(null);
const reasons = computed(() => [
  'WRONG_ANSWER',
  'UNCLEAR_QUESTION',
  'TYPO_OR_FORMATTING',
  'EXPLANATION_INCORRECT',
  'OTHER',
].map((value) => ({ value, title: t(`questionReport.reasons.${value}`) })));

watch(() => props.modelValue, (isOpen) => {
  if (isOpen) selectedReason.value = null;
});

function submit() {
  if (selectedReason.value) emit('submit', selectedReason.value);
}
</script>
