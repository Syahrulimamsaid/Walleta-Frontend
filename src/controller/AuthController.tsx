import apiClient, { unwrapData } from "../services/apiClient";
import { useSettingsStore } from "../stores/useSettingsStore";
import { UserProfile } from "../types";

export interface AuthResponsePayload {
  accessToken?: string;
  refreshToken?: string;
  token?: string;
  tokens?: {
    accessToken?: string;
    refreshToken?: string;
  };
  user?: Partial<UserProfile>;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  organizationId?: string;
  organizationName?: string;
  plan?: string;
  permissions?: string[];
}

function persistAuthData(data: AuthResponsePayload) {
  // Support both cookie-based auth (no token in body) and JSON token fallback.
  const accessToken =
    data.tokens?.accessToken ?? data.accessToken ?? data.token;
  const refreshToken = data.tokens?.refreshToken ?? data.refreshToken;

  if (accessToken) {
    localStorage.setItem("token", accessToken);
  }
  if (refreshToken) {
    localStorage.setItem("refreshToken", refreshToken);
  }

  const user = data.user ?? data;
  const profilePatch: Partial<UserProfile> = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId,
    organizationName: user.organizationName,
    plan: user.plan,
    permissions: user.permissions,
  };

  if (profilePatch.id) localStorage.setItem("userId", profilePatch.id);
  if (profilePatch.name) localStorage.setItem("name", profilePatch.name);
  if (profilePatch.email) localStorage.setItem("email", profilePatch.email);
  if (profilePatch.role) localStorage.setItem("role", String(profilePatch.role));
  if (profilePatch.organizationId) {
    localStorage.setItem("organizationId", profilePatch.organizationId);
  }
  if (profilePatch.plan) localStorage.setItem("plan", String(profilePatch.plan));

  useSettingsStore.getState().setAuthUser(profilePatch);
}

function clearAuthStorage() {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("userId");
  localStorage.removeItem("name");
  localStorage.removeItem("email");
  localStorage.removeItem("role");
  localStorage.removeItem("organizationId");
  localStorage.removeItem("plan");
  useSettingsStore.getState().clearAuthUser();
}

class AuthController {
  async login(email: string, password: string) {
    const res = await apiClient.post("/auth/login", { email, password });
    const data = unwrapData<AuthResponsePayload>(res.data);
    persistAuthData(data);
    return res.data;
  }

  async register(
    name: string,
    email: string,
    password: string,
    organizationName?: string
  ) {
    const res = await apiClient.post("/auth/register", {
      name,
      email,
      password,
      ...(organizationName ? { organizationName } : {}),
    });
    const data = unwrapData<AuthResponsePayload>(res.data);
    persistAuthData(data);
    return res.data;
  }

  async logout() {
    const refreshToken = localStorage.getItem("refreshToken");
    try {
      await apiClient.post(
        "/auth/logout",
        refreshToken ? { refreshToken } : {}
      );
    } finally {
      clearAuthStorage();
    }
  }

  async logked() {
    // Validates session via httpOnly cookie (and optional Bearer header fallback).
    const res = await apiClient.get("/auth/me");
    const data = unwrapData<AuthResponsePayload>(res.data);
    persistAuthData(data);
    return res.data;
  }
}

export default AuthController;
