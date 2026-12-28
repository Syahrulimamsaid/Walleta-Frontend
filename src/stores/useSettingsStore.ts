import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AppSettings, UserProfile } from "../types";

interface SettingsState {
  profile: UserProfile;
  settings: AppSettings;
  isAuthenticated: boolean;
  updateProfile: (data: Partial<UserProfile>) => void;
  setAuthUser: (user: Partial<UserProfile>) => void;
  clearAuthUser: () => void;
  hasRole: (roles: string[]) => boolean;
  hasPermission: (permission: string) => boolean;
  updateSettings: (data: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

const defaultProfile: UserProfile = {
  id: "usr-1",
  name: "Budi Santoso",
  email: "budi.santoso@walleta.id",
  phone: "+62 812-3456-7890",
  role: "OWNER",
  plan: "PRO",
  permissions: [],
};

const defaultSettings: AppSettings = {
  currency: "IDR",
  locale: "id-ID",
  dateFormat: "DD/MM/YYYY",
  compactNumbers: false,
  emailNotifications: true,
  debtReminderDays: 7,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      settings: defaultSettings,
      isAuthenticated: false,
      updateProfile: (data) =>
        set((state) => ({
          profile: { ...state.profile, ...data },
        })),
      setAuthUser: (user) =>
        set((state) => ({
          profile: { ...state.profile, ...user },
          isAuthenticated: true,
        })),
      clearAuthUser: () =>
        set({
          profile: defaultProfile,
          isAuthenticated: false,
        }),
      hasRole: (roles) => {
        const currentRole = (get().profile.role ?? "").toUpperCase();
        if (!currentRole) return false;
        if (currentRole === "SUPER_ADMIN") return true;
        return roles.map((r) => r.toUpperCase()).includes(currentRole);
      },
      hasPermission: (permission) => {
        const { role, permissions } = get().profile;
        if ((role ?? "").toUpperCase() === "SUPER_ADMIN") return true;
        return Array.isArray(permissions) && permissions.includes(permission);
      },
      updateSettings: (data) =>
        set((state) => ({
          settings: { ...state.settings, ...data },
        })),
      resetSettings: () =>
        set({
          profile: defaultProfile,
          settings: defaultSettings,
          isAuthenticated: false,
        }),
    }),
    {
      name: "walleta-settings-storage",
    }
  )
);
