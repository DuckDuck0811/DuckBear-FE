import { defineStore } from "pinia";
import { api } from "../services/api";
import { useQuestionBankStore } from "./questionBank";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    token: localStorage.getItem("accessToken") || null,
    refreshToken: localStorage.getItem("refreshToken") || null,
    user: (() => {
      try {
        const stored = localStorage.getItem("user");
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    })(),
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    isStudent: (state) => state.user?.role === "STUDENT",
    isTeacher: (state) =>
      state.user?.role === "TEACHER" || state.user?.role === "ADMIN",
  },

  actions: {
    setUser(user) {
      this.user = user;
      localStorage.setItem("user", JSON.stringify(user));
    },

    setSessionTokens({ accessToken, refreshToken }) {
      this.token = accessToken;
      this.refreshToken = refreshToken;
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
    },

    /**
     * Đăng nhập tài khoản
     * @param {{ email: string, password: string }} credentials
     */
    async login({ email, password }) {
      const data = await api("/auth/login", {
        method: "POST",
        body: { email, password },
      });

      this.token = data.accessToken;
      this.user = data.user;

      localStorage.setItem("accessToken", data.accessToken);
      this.refreshToken = data.refreshToken;
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("user", JSON.stringify(data.user));

      return data;
    },

    async requestPasswordReset({ email }) {
      return await api("/auth/password/reset-request", {
        method: 'POST',
        body: { email },
      });
    },

    async verifyResetOtp({ email, otp }) {
      return await api("/auth/password/verify-otp", {
        method: "POST",
        body: { email, otp },
      });
    },

    async resetPassword({ email, resetToken, newPassword }) {
      return await api("/auth/password/reset", {
        method: "POST",
        body: { email, resetToken, newPassword },
      });
    },

    async loginWithGoogle({ credential }) {
      const data = await api("/auth/google/login", {
        method: "POST",
        body: { credential },
      });

      this.token = data.accessToken;
      this.user = data.user;
      localStorage.setItem("accessToken", data.accessToken);
      this.refreshToken = data.refreshToken;
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      return data;
    },

    async registerWithGoogle({ credential, role }) {
      return await api("/auth/google/register", {
        method: "POST",
        body: { credential, role },
      });
    },

    /**
     * Đăng ký tài khoản mới và tự động đăng nhập
     * @param {{ email: string, password: string, fullName: string, role: string }} info
     */
    async register({ email, password, fullName, role }) {
      await api("/auth/register", {
        method: "POST",
        body: { email, password, fullName, role },
      });

      // Đăng ký thành công thì tự động đăng nhập
      return await this.login({ email, password });
    },

    /**
     * Đăng xuất tài khoản
     */
    logout() {
      const refreshToken =
        localStorage.getItem("refreshToken") || this.refreshToken;
      useQuestionBankStore().clearAllDrafts();
      this.token = null;
      this.refreshToken = null;
      this.user = null;
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      if (refreshToken) {
        void api("/auth/logout", {
          method: "POST",
          body: { refreshToken },
        }).catch(() => {});
      }
    },
  },
});
