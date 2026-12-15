import { create } from "zustand";
import { getUserInfoApi } from "@/config/api";

export const useAuthStore = create((set) => ({
    user: null,
    isLoadingUser: false,

    setUser: (user) => set({ user }),

    fetchUser: async () => {
        const token = localStorage.getItem("access_token");
        if (!token) {
            set({ user: null, isLoadingUser: false });
            return null;
        }

        set({ isLoadingUser: true });
        try {
            const res = await getUserInfoApi();
            const userData = res?.data ?? res;
            set({ user: userData, isLoadingUser: false });
            return userData;
        } catch {
            set({ user: null, isLoadingUser: false });
            return null;
        }
    },

    clearAuth: () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        set({ user: null });
    },
}));
