import apiClient, { unwrapData } from "./apiClient";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const authService = {
  async register(payload: RegisterPayload) {
    if (USE_MOCK) {
      return {
        accessToken: "mock-jwt-token",
        refreshToken: "mock-refresh-token",
        user: { id: "usr-1", name: payload.name, email: payload.email },
      };
    }
    const { data } = await apiClient.post("/auth/register", payload);
    return unwrapData(data);
  },

  async login(payload: LoginPayload) {
    if (USE_MOCK) {
      return {
        accessToken: "mock-jwt-token",
        refreshToken: "mock-refresh-token",
        user: { id: "usr-1", name: "Budi Santoso", email: payload.email },
      };
    }
    const { data } = await apiClient.post("/auth/login", payload);
    return unwrapData(data);
  },

  async getMe() {
    if (USE_MOCK) {
      return { id: "usr-1", name: "Budi Santoso", email: "budi.santoso@walleta.id" };
    }
    const { data } = await apiClient.get("/auth/me");
    return unwrapData(data);
  },

  async updateProfile(payload: { name?: string; email?: string; phone?: string }) {
    if (USE_MOCK) {
      return { success: true, data: payload };
    }
    const { data } = await apiClient.patch("/users/me", payload);
    return unwrapData(data);
  },

  async changePassword(payload: ChangePasswordPayload) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 400));
      return { success: true, message: "Password berhasil diperbarui" };
    }
    const { data } = await apiClient.patch("/users/change-password", payload);
    return unwrapData(data);
  },

  async logout() {
    if (!USE_MOCK) {
      await apiClient.post("/auth/logout").catch(() => undefined);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
  },
};
