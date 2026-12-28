<template>
  <v-navigation-drawer
    v-if="isStudent"
    v-model="drawerOpen"
    :permanent="!mobile"
    :temporary="mobile"
    :width="288"
    class="student-sidebar"
    :aria-label="t('studentSidebar.aria')"
  >
    <nav class="px-3 pb-5" :aria-label="t('studentSidebar.menu')">
      <h2 class="student-sidebar-heading px-3 mb-2">
        {{ t("studentSidebar.learning") }}
      </h2>
      <template v-for="item in items" :key="item.label">
        <RouterLink
          v-if="item.to"
          :to="item.to"
          class="student-sidebar-link"
          :class="{ 'student-sidebar-link-active': isActive(item) }"
          :aria-current="isActive(item) ? 'page' : undefined"
          @click="closeOnMobile"
        >
          <v-icon :icon="item.icon" size="20" />
          <span>{{ t(item.label) }}</span>
          <v-chip
            v-if="item.badgeSource && badgeCount(item) > 0"
            size="x-small"
            color="warning"
            variant="flat"
            class="ml-auto font-weight-bold"
          >
            {{ badgeCount(item) }}
          </v-chip>
        </RouterLink>
        <button
          v-else-if="item.action === 'openChatbot'"
          type="button"
          class="student-sidebar-link"
          @click="openChatbot"
        >
          <v-icon :icon="item.icon" size="20" />
          <span>{{ t(item.label) }}</span>
        </button>
        <div
          v-else
          class="student-sidebar-link student-sidebar-link-disabled"
          aria-disabled="true"
        >
          <v-icon :icon="item.icon" size="20" />
          <span class="student-sidebar-link-label">{{ t(item.label) }}</span>
          <span class="student-coming-soon">{{ t("sidebar.comingSoon") }}</span>
        </div>
      </template>
    </nav>
  </v-navigation-drawer>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useDisplay } from "vuetify";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "../../stores/auth";
import { useNotebookStore } from "../../stores/notebook";
import { useFlashcardStore } from "../../stores/flashcards";

const route = useRoute();
const authStore = useAuthStore();
const notebookStore = useNotebookStore();
const flashcardStore = useFlashcardStore();
const { mobile } = useDisplay({ mobileBreakpoint: "md" });
const { t } = useI18n();
const drawerOpen = ref(false);
const isStudent = computed(() => authStore.user?.role === "STUDENT");
if (isStudent.value) {
  notebookStore.loadSummary();
  flashcardStore.loadStats();
}
const items = [
  {
    label: "studentSidebar.overview",
    icon: "mdi-view-dashboard-outline",
    to: "/student",
    match: ["student-dashboard"],
  },
  {
    label: "studentSidebar.classes",
    icon: "mdi-account-group-outline",
    to: "/classes",
    match: ["classes", "class-detail"],
  },
  {
    label: "studentSidebar.curriculum",
    icon: "mdi-bookshelf",
    to: "/",
    match: ["books", "book-detail", "lesson-detail"],
  },
  {
    label: "studentSidebar.assignments",
    icon: "mdi-clipboard-text-outline",
    to: "/assignments",
    match: ["assignments", "assignment-take"],
  },
  {
    label: "notebook.sidebarTitle",
    icon: "mdi-notebook-edit-outline",
    to: "/student/notebook",
    match: ["student-notebook", "student-notebook-review"],
    badgeSource: "notebook",
  },
  {
    label: "Năng lực kiến thức",
    icon: "mdi-brain",
    to: "/student/mastery",
    match: ["student-mastery"],
  },
  {
    label: "studentSidebar.learningPath",
    icon: "mdi-map-marker-path",
    to: "/student/path",
    match: ["student-path", "student-learn-kc"],
  },
  {
    label: "flashcards.sidebarTitle",
    icon: "mdi-cards-outline",
    to: "/student/flashcards",
    match: [
      "student-flashcards",
      "student-flashcard-deck",
      "student-flashcard-review",
    ],
    badgeSource: "flashcard",
  },
  {
    label: "gamification.sidebarLeaderboard",
    icon: "mdi-trophy-outline",
    to: "/student/leaderboard",
    match: ["student-leaderboard"],
  },
  {
    label: "practice.sidebarTitle",
    icon: "mdi-lightning-bolt-outline",
    to: "/student/practice",
    match: ["student-practice", "student-practice-session"],
  },
  {
    label: "mockExam.sidebarTitle",
    icon: "mdi-timer-outline",
    to: "/student/mock-exam",
    match: [
      "student-mock-exam",
      "student-mock-exam-room",
      "student-mock-exam-result",
    ],
  },
  {
    label: "library.reading.annotations.sidebarTitle",
    icon: "mdi-marker",
    to: "/student/notes",
    match: ["student-notes"],
  },
  {
    label: "studentSidebar.manualAssignments",
    icon: "mdi-cloud-upload-outline",
    to: "/manual-assignments",
    match: ["manual-assignments", "class-manual-assignments"],
  },
  {
    label: "studentSidebar.schedule",
    icon: "mdi-calendar-week-outline",
    to: "/schedule",
    match: ["schedule"],
  },
  {
    label: "studentSidebar.results",
    icon: "mdi-chart-box-outline",
    to: "/results",
    match: ["results"],
  },
  {
    label: "studentSidebar.chatbot",
    icon: "mdi-robot-outline",
    to: "/student/assistant",
    match: ["student-assistant"],
  },
  {
    label: "studentSidebar.profile",
    icon: "mdi-account-circle-outline",
    to: "/profile",
    match: ["profile"],
  },
];

function badgeCount(item) {
  if (item.badgeSource === "notebook") {
    return notebookStore.summary.dueToday;
  }
  if (item.badgeSource === "flashcard") {
    return flashcardStore.stats.dueToday;
  }
  return 0;
}

function isActive(item) {
  if (item.match?.includes(route.name)) return true;
  if (item.to === "/student") return route.path === "/student";
  if (item.to && item.to !== "/" && route.path.startsWith(`${item.to}/`)) return true;
  if (item.to === "/" && route.path === "/") return true;
  return false;
}

function closeOnMobile() {
  if (mobile.value) drawerOpen.value = false;
}

function openChatbot() {
  window.dispatchEvent(new CustomEvent("open-learning-chatbot"));
  closeOnMobile();
}

function toggleFromHeader() {
  if (mobile.value && isStudent.value) drawerOpen.value = !drawerOpen.value;
}

watch(
  mobile,
  (isMobile) => {
    drawerOpen.value = !isMobile;
  },
  { immediate: true },
);

onMounted(() =>
  window.addEventListener("student-sidebar:toggle", toggleFromHeader),
);
onBeforeUnmount(() =>
  window.removeEventListener("student-sidebar:toggle", toggleFromHeader),
);
</script>

<style scoped>
.student-sidebar {
  position: fixed !important;
  top: 70px !important;
  height: calc(100vh - 70px) !important;
  height: calc(100dvh - 70px) !important;
  border-right: 1px solid #e4ecf7;
  background: #fff;
}

.student-sidebar-brand {
  margin-bottom: 16px;
  border-bottom: 1px solid #edf2fa;
  color: #147d72;
}

.student-sidebar-heading {
  color: #8492a6;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.student-sidebar-link {
  display: flex;
  min-height: 44px;
  align-items: center;
  gap: 12px;
  margin: 3px 0;
  padding: 0 12px;
  border-radius: 13px;
  color: #475467;
  font-size: 0.9rem;
  font-weight: 700;
  text-decoration: none;
  transition:
    background-color 0.16s ease,
    color 0.16s ease;
}

.student-sidebar-link > span {
  white-space: nowrap;
}

.student-sidebar-link:hover,
.student-sidebar-link:focus-visible {
  outline: none;
  background: #f0f6ff;
  color: #1f5fd0;
}

.student-sidebar-link-active {
  background: #e8f1ff;
  color: #1f5fd0;
  font-weight: 800;
}

.student-sidebar-link-active .v-icon {
  color: #1f5fd0 !important;
}

.student-sidebar-link-disabled {
  color: #9aa6b6;
  cursor: not-allowed;
}

.student-sidebar-link-label {
  flex: 1;
  min-width: 0;
}

.student-coming-soon {
  flex: none;
  color: #8492a6;
  font-size: 0.58rem;
  font-weight: 700;
}
</style>
