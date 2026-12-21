import api from "@/config/api";

export const postService = {
    getFeed: async ({ type = "for_you", page = 1, per_page = 10 } = {}) => {
        const res = await api.get("/api/posts/feed", {
            params: { type, page, per_page },
        });
        return res.data;
    },

    getPostById: async (postId) => {
        const res = await api.get(`/api/posts/${postId}`);
        return res.data;
    },

    createPost: async (payload) => {
        const isFormData = payload instanceof FormData;
        const res = await api.post("/api/posts", payload, {
            headers: isFormData
                ? { "Content-Type": "multipart/form-data" }
                : undefined,
        });
        return res.data;
    },

    toggleLike: async (postId) => {
        const res = await api.post(`/api/posts/${postId}/like`);
        return res.data;
    },

    toggleRepost: async (postId) => {
        const res = await api.post(`/api/posts/${postId}/repost`);
        return res.data;
    },

    replyPost: async (postId, content, options = {}) => {
        const res = await api.post(`/api/posts/${postId}/reply`, {
            content,
            ...options,
        });
        return res.data;
    },

    quotePost: async (postId, content) => {
        const res = await api.post(`/api/posts/${postId}/quote`, { content });
        return res.data;
    },

    toggleSave: async (postId) => {
        const res = await api.post(`/api/posts/${postId}/save`);
        return res.data;
    },

    notInterested: async (postId) => {
        const res = await api.post(`/api/posts/${postId}/hide`);
        return res.data;
    },

    reportPost: async (postId, reason) => {
        const res = await api.post(`/api/posts/${postId}/report`, { reason });
        return res.data;
    },

    updatePost: async (postId, payload) => {
        const res = await api.post(`/api/posts/${postId}`, {
            _method: "PUT",
            ...payload,
        });
        return res.data;
    },

    deletePost: async (postId) => {
        const res = await api.post(`/api/posts/${postId}`, {
            _method: "DELETE",
        });
        return res.data;
    },

    muteUser: async (userId) => {
        const res = await api.post(`/api/users/${userId}/mute`);
        return res.data;
    },

    restrictUser: async (userId) => {
        const res = await api.post(`/api/users/${userId}/restrict`);
        return res.data;
    },

    blockUser: async (userId) => {
        const res = await api.post(`/api/users/${userId}/block`);
        return res.data;
    },
};
