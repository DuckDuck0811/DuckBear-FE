<template>
  <v-app>
    <RouterView />
    <LearningChatbot v-if="chatbotEnabled" />
    <XpToast />
  </v-app>
</template>

<script setup>
import { computed, onBeforeUnmount, watch } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { API_BASE_URL } from "./services/api";
import { useAuthStore } from "./stores/auth";
import { useNotificationsStore } from "./stores/notifications";
import { useQuestionBankStore } from "./stores/questionBank";
import LearningChatbot from "./components/student/LearningChatbot.vue";
import XpToast from "./components/gamification/XpToast.vue";

const { t } = useI18n();
const authStore = useAuthStore();
const route = useRoute();
const chatbotEnabled = computed(
  () =>
    ["STUDENT", "TEACHER"].includes(authStore.user?.role) &&
    route.name !== "assignment-take" &&
    route.name !== "student-learn-kc",
);
const questionBankStore = useQuestionBankStore();
const notificationsStore = useNotificationsStore();
let classSocket = null;
let connectionVersion = 0;
let notificationRefreshTimer = null;
const handleSessionExpired = () => {
  questionBankStore.clearAllDrafts();
  authStore.logout();
};
const handleTokenRefreshed = (event) => {
  authStore.setSessionTokens(event.detail);
};
window.addEventListener("auth:session-expired", handleSessionExpired);
window.addEventListener("auth:token-refreshed", handleTokenRefreshed);

watch(
  () => [
    authStore.token,
    authStore.user?.role,
    authStore.user?.id,
    authStore.user?.userId,
    authStore.user?.email,
  ],
  async ([token, role, id, userId, email]) => {
    const currentVersion = ++connectionVersion;
    classSocket?.disconnect();
    classSocket = null;
    clearInterval(notificationRefreshTimer);
    notificationRefreshTimer = null;
    notificationsStore.setOwner(id || userId || email);
    if (token && role === "STUDENT") {
      notificationsStore.refresh();
    }
    if (token && role === "STUDENT") {
      notificationRefreshTimer = setInterval(
        () => notificationsStore.refresh(),
        5 * 60 * 1000,
      );
    }
    if (!token || !["TEACHER", "ADMIN", "STUDENT"].includes(role)) return;

    const { io } = await import("socket.io-client");
    if (currentVersion !== connectionVersion) return;
    classSocket = io(new URL(API_BASE_URL).origin, {
      auth: { token },
      reconnection: true,
    });

    if (["TEACHER", "ADMIN"].includes(role)) {
      classSocket.on("classes.join-request", (request) => {
        notificationsStore.add({
          type: "join-request",
          title: t("notifications.joinRequestTitle"),
          message: t("notifications.joinRequest", request),
          url: "/classes",
          icon: "mdi-account-plus-outline",
        });
        window.dispatchEvent(new CustomEvent("classes:refresh"));
      });
      classSocket.on("classes.assignment-activity", (activity) => {
        window.dispatchEvent(
          new CustomEvent("activity-log:assignment-event", {
            detail: activity,
          }),
        );
      });
    }

    if (role === "STUDENT") {
      classSocket.on("classes.assignment-reminder", (reminder) => {
        notificationsStore.add({
          type: "assignment-reminder",
          title: t("notifications.assignmentReminderTitle"),
          message: t("notifications.assignmentReminder", reminder),
          url: reminder.url,
          icon: "mdi-bell-ring-outline",
        });
      });
    }

    classSocket.on("connect", () => {
      window.dispatchEvent(new CustomEvent("activity-log:reconnected"));
    });
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  window.removeEventListener("auth:session-expired", handleSessionExpired);
  window.removeEventListener("auth:token-refreshed", handleTokenRefreshed);
  connectionVersion += 1;
  clearInterval(notificationRefreshTimer);
  classSocket?.disconnect();
});
</script>
