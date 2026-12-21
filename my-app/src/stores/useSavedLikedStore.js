import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSavedLikedStore = create(
    persist(
        (set, get) => ({
            savedPosts: [],
            likedPosts: [],

            toggleSavedPost: (post, shouldSave) => {
                if (!post?.id) return;
                const current = get().savedPosts;
                const exists = current.some((item) => item.id === post.id);
                const nextSave =
                    typeof shouldSave === "boolean" ? shouldSave : !exists;

                if (nextSave) {
                    const normalized = { ...post, is_saved: true };
                    set({
                        savedPosts: [
                            normalized,
                            ...current.filter((item) => item.id !== post.id),
                        ],
                    });
                } else {
                    set({
                        savedPosts: current.filter(
                            (item) => item.id !== post.id,
                        ),
                    });
                }
            },

            toggleLikedPost: (post, shouldLike, nextLikesCount) => {
                if (!post?.id) return;
                const current = get().likedPosts;
                const exists = current.some((item) => item.id === post.id);
                const nextLike =
                    typeof shouldLike === "boolean" ? shouldLike : !exists;

                if (nextLike) {
                    const normalized = {
                        ...post,
                        is_liked: true,
                        likes_count:
                            typeof nextLikesCount === "number"
                                ? nextLikesCount
                                : (post.likes_count ?? 0) + (exists ? 0 : 1),
                    };
                    set({
                        likedPosts: [
                            normalized,
                            ...current.filter((item) => item.id !== post.id),
                        ],
                    });
                } else {
                    set({
                        likedPosts: current.filter(
                            (item) => item.id !== post.id,
                        ),
                    });
                }
            },

            updateStoredPost: (updatedPost) => {
                if (!updatedPost?.id) return;
                set({
                    savedPosts: get().savedPosts.map((item) =>
                        item.id === updatedPost.id
                            ? { ...item, ...updatedPost }
                            : item,
                    ),
                    likedPosts: get().likedPosts.map((item) =>
                        item.id === updatedPost.id
                            ? { ...item, ...updatedPost }
                            : item,
                    ),
                });
            },

            removeStoredPost: (postId) => {
                set({
                    savedPosts: get().savedPosts.filter(
                        (item) => item.id !== postId,
                    ),
                    likedPosts: get().likedPosts.filter(
                        (item) => item.id !== postId,
                    ),
                });
            },
        }),
        { name: "saved-liked-storage" },
    ),
);
