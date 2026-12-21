import api from "@/config/api";

export const searchService = {
    searchAll: async ({
        q,
        page = 1,
        per_page_topics = 10,
        per_page_users = 10,
        signal,
    }) => {
        const res = await api.get("/api/search", {
            params: { q, page, per_page_topics, per_page_users },
            signal,
        });
        return res.data;
    },

    searchTopics: async ({ q, signal }) => {
        const res = await api.get("/api/topics/search", {
            params: { q },
            signal,
        });
        return res.data;
    },

    getSuggestions: async ({ page = 1, per_page = 10 } = {}) => {
        const res = await api.get("/api/users/suggestions", {
            params: { page, per_page },
        });
        return res.data;
    },

    followUser: async (userId) => {
        const res = await api.post(`/api/users/${userId}/follow`);
        return res.data;
    },

    unfollowUser: async (userId) => {
        const res = await api.post(`/api/users/${userId}/follow`, {
            _method: "DELETE",
        });
        return res.data;
    },
};
