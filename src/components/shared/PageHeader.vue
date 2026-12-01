<template>
  <v-card
    class="page-header-banner pa-5 pa-md-7 mb-6"
    color="transparent"
    elevation="0"
  >
    <div
      class="d-flex flex-column flex-md-row align-start align-md-center justify-space-between ga-4"
    >
      <div class="d-flex align-start ga-4">
        <div class="header-icon-box d-flex align-center justify-center">
          <v-icon :icon="icon" color="primary" size="30" />
        </div>

        <div>
          <v-chip
            v-if="tag"
            color="primary"
            size="x-small"
            variant="tonal"
            class="font-weight-bold mb-2 header-tag"
          >
            {{ tag }}
          </v-chip>
          <h1 class="header-title text-h4 mb-1">
            {{ title }}
          </h1>
          <p v-if="subtitle" class="header-subtitle text-body-2 mb-0">
            {{ subtitle }}
          </p>
        </div>
      </div>

      <!-- Vùng Nút Hành Động (Align thẳng hàng với flex) -->
      <div
        v-if="$slots.actions"
        class="d-flex flex-wrap align-center ga-3 w-100 w-md-auto justify-start justify-md-end mt-2 mt-md-0"
      >
        <slot name="actions" />
      </div>
    </div>
  </v-card>
</template>

<script setup>
defineProps({
  tag: {
    type: String,
    default: "",
  },
  title: {
    type: String,
    required: true,
  },
  subtitle: {
    type: String,
    default: "",
  },
  icon: {
    type: String,
    default: "mdi-book-open-variant",
  },
});
</script>

<style scoped>
.page-header-banner {
  background: linear-gradient(135deg, #eaf2ff 0%, #f5f9ff 100%) !important;
  border-radius: 20px !important;
  border: 1px solid #dce7f7 !important;
}

.header-icon-box {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #dce7f7;
  box-shadow: 0 4px 12px rgba(47, 124, 246, 0.1);
  flex-shrink: 0;
}

.header-title {
  font-family: "Be Vietnam Pro", sans-serif !important;
  font-size: clamp(1.75rem, 2.5vw, 2rem) !important;
  font-weight: 700 !important;
  color: #1d2939;
  margin-top: 0 !important;
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.header-subtitle {
  font-family: "Be Vietnam Pro", sans-serif;
  font-size: 0.9375rem !important;
  color: #667085;
  line-height: 1.5;
  max-width: 680px;
}

.header-tag {
  font-family: "Be Vietnam Pro", sans-serif;
  font-weight: 600 !important;
  letter-spacing: 0;
}
</style>
