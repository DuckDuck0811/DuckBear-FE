<template>
  <StudentDashboardLayout>
    <v-container class="leaderboard-page py-6 py-md-10" fluid>
      <div class="leaderboard-shell">
        <div class="leaderboard-header">
          <div>
            <h1 class="leaderboard-title">
              <v-icon class="trophy-icon" size="42">mdi-trophy-outline</v-icon>
              <span>{{ t("gamification.leaderboard.title") }}</span>
            </h1>
            <p class="leaderboard-subtitle">
              {{ t("gamification.leaderboard.subtitle") }}
            </p>
          </div>

          <v-switch
            v-model="anonymous"
            color="primary"
            hide-details
            inset
            density="compact"
            :loading="savingAnon"
            :label="t('gamification.leaderboard.anonymous')"
            class="anonymous-switch"
            @update:model-value="onToggleAnonymous"
          />
        </div>

        <v-alert
          v-if="anonymous"
          type="info"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          {{ t("gamification.leaderboard.anonymousHint") }}
        </v-alert>

        <v-card v-if="loadingClasses" variant="outlined" rounded="lg" class="pa-6 text-center">
          <v-progress-circular indeterminate color="primary" />
        </v-card>

        <v-card v-else-if="classes.length === 0" variant="outlined" rounded="lg" class="pa-8 text-center">
          <v-icon size="48" color="grey">mdi-school-outline</v-icon>
          <div class="text-h6 mt-2">{{ t("gamification.leaderboard.noClassTitle") }}</div>
        </v-card>

        <template v-else>
          <div class="class-filter">
            <v-select
              v-model="selectedClassId"
              :items="classes"
              item-title="name"
              item-value="id"
              :label="t('gamification.leaderboard.classSelect')"
              variant="outlined"
              density="comfortable"
              hide-details
              class="class-select"
              @update:model-value="loadBoard"
            />
          </div>

          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
            {{ error }}
          </v-alert>

          <v-card v-if="loadingBoard" variant="outlined" rounded="lg" class="pa-6 text-center">
            <v-progress-circular indeterminate color="primary" />
          </v-card>

          <v-card
            v-else-if="items.length === 0"
            variant="outlined"
            rounded="lg"
            class="pa-8 text-center"
          >
            <v-icon size="48" color="amber-darken-1">mdi-trophy-broken</v-icon>
            <div class="text-h6 mt-2">{{ t("gamification.leaderboard.emptyTitle") }}</div>
            <div class="text-body-2 text-medium-emphasis mt-1">
              {{ t("gamification.leaderboard.emptyDesc") }}
            </div>
          </v-card>

          <v-card v-else class="leaderboard-table-card" elevation="0">
            <v-table density="comfortable" class="leaderboard-table">
              <thead>
                <tr>
                  <th class="rank-column text-left">{{ t("gamification.leaderboard.rank") }}</th>
                  <th class="text-left">{{ t("gamification.leaderboard.student") }}</th>
                  <th class="level-column text-center">{{ t("gamification.leaderboard.level") }}</th>
                  <th class="xp-column text-right">{{ t("gamification.leaderboard.xpWeek") }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, idx) in items"
                  :key="`${row.rank}-${idx}`"
                  :class="row.isMe ? 'current-user-row' : ''"
                >
                  <td class="rank-column">
                    <v-chip
                      v-if="row.rank <= 3"
                      size="small"
                      :color="rankColor(row.rank)"
                      variant="flat"
                      class="rank-badge"
                    >
                      #{{ row.rank }}
                    </v-chip>
                    <span v-else class="rank-number">#{{ row.rank }}</span>
                  </td>
                  <td>
                    <span class="student-name">{{ row.displayName }}</span>
                    <v-chip v-if="row.isMe" size="x-small" color="primary" variant="tonal" class="ml-2">
                      {{ t("gamification.leaderboard.you") }}
                    </v-chip>
                  </td>
                  <td class="level-column text-center">Lv {{ row.level }}</td>
                  <td class="xp-column text-right font-weight-bold">{{ row.xpWeek }}</td>
                </tr>
              </tbody>
            </v-table>

            <template v-if="me && !meInTop10">
              <v-divider />
              <div class="pa-3 bg-primary-lighten-5 d-flex align-center justify-space-between">
                <div class="text-body-2 font-weight-bold">
                  {{ t("gamification.leaderboard.yourPosition") }}: #{{ me.rank }} · {{ me.displayName }}
                </div>
                <div class="text-body-2 font-weight-bold">
                  Lv {{ me.level }} · {{ me.xpWeek }} XP
                </div>
              </div>
            </template>
          </v-card>
        </template>
      </div>
    </v-container>
  </StudentDashboardLayout>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { getLeaderboard, updateSettings } from "../../services/gamification";
import { useGamificationStore } from "../../stores/gamification";
import { useStudentDashboardStore } from "../../stores/studentDashboard";
import StudentDashboardLayout from "../../layouts/StudentDashboardLayout.vue";

const { t } = useI18n();
const gamificationStore = useGamificationStore();
const dashboardStore = useStudentDashboardStore();

const classes = computed(() => dashboardStore.classes || []);
const selectedClassId = ref(null);
const loadingClasses = computed(() => dashboardStore.isLoading);
const loadingBoard = ref(false);
const savingAnon = ref(false);
const error = ref("");
const items = ref([]);
const me = ref(null);
const anonymous = ref(false);

const meInTop10 = computed(() => items.value.some((r) => r.isMe));

function rankColor(rank) {
  if (rank === 1) return "amber-darken-1";
  if (rank === 2) return "blue-grey-lighten-1";
  if (rank === 3) return "deep-orange-lighten-1";
  return "grey";
}

async function loadClasses() {
  if (classes.value.length === 0) {
    await dashboardStore.load();
  }
  if (dashboardStore.hasError) {
    error.value = dashboardStore.errorMessage || t("gamification.leaderboard.loadError");
    return;
  }
  if (classes.value.length > 0) {
    selectedClassId.value = classes.value[0].id;
    await loadBoard();
  }
}

async function loadBoard() {
  if (!selectedClassId.value) return;
  loadingBoard.value = true;
  error.value = "";
  try {
    const res = await getLeaderboard(selectedClassId.value);
    items.value = res?.items || [];
    me.value = res?.me || null;
  } catch (err) {
    error.value = err?.message || t("gamification.leaderboard.loadError");
  } finally {
    loadingBoard.value = false;
  }
}

async function onToggleAnonymous(val) {
  savingAnon.value = true;
  try {
    await updateSettings(Boolean(val));
    await gamificationStore.loadMe();
    await loadBoard();
  } catch (err) {
    error.value = err?.message || t("gamification.leaderboard.loadError");
  } finally {
    savingAnon.value = false;
  }
}

onMounted(async () => {
  await gamificationStore.loadMe();
  anonymous.value = Boolean(gamificationStore.me?.leaderboardAnonymous);
  await loadClasses();
});
</script>

<style scoped>
.leaderboard-page {
  background: #f7faff;
  min-height: calc(100vh - 64px);
}

.leaderboard-shell {
  width: 100%;
  max-width: 1010px;
  margin: 0 auto;
}

.leaderboard-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 18px;
}

.leaderboard-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  color: #17243b;
  font-size: 38px;
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.trophy-icon {
  color: #ffad05;
}

.leaderboard-subtitle {
  margin: 22px 0 0;
  color: #6f7fc1;
  font-size: 18px;
  line-height: 1.4;
}

.anonymous-switch {
  margin-top: 22px;
  color: #6f7c91;
  font-size: 16px;
}

.class-filter {
  width: 395px;
  margin: 0 0 20px;
  position: relative;
}

.class-filter::before {
  content: "";
  position: absolute;
  z-index: 1;
  left: 23px;
  top: -7px;
  width: 62px;
  height: 14px;
  background: #f7faff;
}

.class-select :deep(.v-field) {
  min-height: 56px;
  border-radius: 11px;
  background: #fff;
}

.class-select :deep(.v-field-label) {
  color: #98a2b3;
  background: #f7faff;
  padding: 0 7px;
}

.leaderboard-table-card {
  border: 1.5px solid #6d82d9;
  border-radius: 11px;
  overflow: hidden;
  background: #fff;
}

.leaderboard-table :deep(.v-table__wrapper) {
  border-radius: 10px;
}

.leaderboard-table :deep(thead tr) {
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #eef1f7;
}

.leaderboard-table :deep(thead th) {
  color: #6677bd;
  font-size: 15px;
  font-weight: 700;
  border-bottom: none;
}

.leaderboard-table :deep(tbody tr) {
  height: 52px;
}

.leaderboard-table :deep(tbody td) {
  border-bottom: 1px solid #edf0f5;
  color: #5267af;
  font-size: 15px;
}

.leaderboard-table :deep(tbody tr:last-child td) {
  border-bottom: none;
}

.leaderboard-table :deep(.current-user-row) {
  background: #fbfcff;
  font-weight: 700;
}

.rank-column {
  width: 78px;
  padding-left: 24px !important;
}

.level-column {
  width: 145px;
}

.xp-column {
  width: 125px;
  padding-right: 24px !important;
}

.rank-badge {
  min-width: 38px;
  height: 30px;
  border-radius: 999px;
  color: #fff;
  font-size: 13px;
  justify-content: center;
}

.rank-number {
  color: #5267af;
  font-weight: 700;
  padding-left: 5px;
}

.student-name {
  color: #5267b9;
  font-weight: 700;
}

@media (max-width: 960px) {
  .leaderboard-page {
    padding-left: 12px;
    padding-right: 12px;
  }

  .leaderboard-title {
    font-size: 30px;
  }

  .leaderboard-subtitle {
    margin-top: 14px;
  }

  .class-filter {
    width: min(395px, 100%);
  }
}

@media (max-width: 600px) {
  .leaderboard-header {
    flex-direction: column;
  }

  .anonymous-switch {
    margin-top: 0;
  }

  .leaderboard-title {
    font-size: 26px;
  }

  .trophy-icon {
    width: 34px;
  }

  .rank-column {
    width: 62px;
    padding-left: 12px !important;
  }

  .level-column {
    width: 72px;
  }

  .xp-column {
    width: 78px;
    padding-right: 12px !important;
  }
}
</style>
