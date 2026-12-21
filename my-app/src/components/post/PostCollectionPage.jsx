import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import EmbedModal from "@/components/post/EmbedModal";
import PostCard from "@/components/post/PostCard";
import ReplyModal from "@/components/post/ReplyModal";
import { buttonVariants } from "@/components/ui/button";
import { postService } from "@/services/postService";
import { useAuthStore } from "@/stores/useAuthStore";
import { useSavedLikedStore } from "@/stores/useSavedLikedStore";

export default function PostCollectionPage({
    type,
    title,
    emptyTitle,
    emptyDescription,
    icon: Icon,
}) {
    const user = useAuthStore((state) => state.user);
    const savedPosts = useSavedLikedStore((state) => state.savedPosts);
    const likedPosts = useSavedLikedStore((state) => state.likedPosts);
    const updateStoredPost = useSavedLikedStore(
        (state) => state.updateStoredPost,
    );
    const removeStoredPost = useSavedLikedStore(
        (state) => state.removeStoredPost,
    );

    const [replyState, setReplyState] = useState({
        open: false,
        mode: "reply",
        post: null,
    });
    const [embedPost, setEmbedPost] = useState(null);

    const isSavedPage = type === "saved";

    const { data: feedRes, isLoading } = useQuery({
        queryKey: ["collection-feed", type, Boolean(user)],
        queryFn: () =>
            postService.getFeed({ type: "for_you", page: 1, per_page: 30 }),
        enabled: Boolean(user),
        retry: false,
    });

    const posts = useMemo(() => {
        const localList = isSavedPage ? savedPosts : likedPosts;
        const feedItems = feedRes?.data ?? [];
        const matchedFromApi = feedItems.filter((item) =>
            isSavedPage ? Boolean(item.is_saved) : Boolean(item.is_liked),
        );

        const map = new Map();
        localList.forEach((item) => map.set(item.id, item));
        matchedFromApi.forEach((item) => {
            if (!map.has(item.id)) {
                map.set(item.id, item);
            }
        });

        return Array.from(map.values());
    }, [isSavedPage, savedPosts, likedPosts, feedRes]);

    return (
        <div className="w-full">
            <header className="sticky top-0 z-20 bg-bg-layout/90 dark:bg-background/90 backdrop-blur pt-2">
                <div className="flex items-center justify-between border-b border-border-feed px-4 py-3">
                    <div className="flex items-center gap-2">
                        {Icon && <Icon className="size-4.5" />}
                        <h1 className="text-sm font-bold">{title}</h1>
                    </div>
                    {user && posts.length > 0 && (
                        <span className="text-xs text-muted-foreground">
                            {posts.length} bài viết
                        </span>
                    )}
                </div>
            </header>

            <div className="border-x border-border-feed bg-card rounded-b-2xl min-h-[calc(100dvh-4rem)]">
                {!user ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                        {Icon && (
                            <Icon className="size-10 text-muted-foreground/60" />
                        )}
                        <p className="text-sm font-semibold">
                            Đăng nhập để xem {title.toLowerCase()}
                        </p>
                        <p className="text-xs text-muted-foreground max-w-xs">
                            Tất cả bài viết bạn {isSavedPage ? "lưu" : "thích"}{" "}
                            sẽ được hiển thị tại đây.
                        </p>
                        <Link
                            to="/login"
                            className={buttonVariants({
                                className: "rounded-xl px-6 mt-1",
                            })}
                        >
                            Đăng nhập
                        </Link>
                    </div>
                ) : isLoading && posts.length === 0 ? (
                    <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
                        <Loader2 className="size-5 animate-spin" />
                        <span className="text-sm">Đang tải bài viết...</span>
                    </div>
                ) : posts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
                        {Icon && (
                            <Icon className="size-10 text-muted-foreground/50" />
                        )}
                        <p className="text-sm font-semibold">{emptyTitle}</p>
                        <p className="text-xs text-muted-foreground max-w-xs">
                            {emptyDescription}
                        </p>
                    </div>
                ) : (
                    posts.map((post) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            onOpenReply={(target) =>
                                setReplyState({
                                    open: true,
                                    mode: "reply",
                                    post: target,
                                })
                            }
                            onOpenQuote={(target) =>
                                setReplyState({
                                    open: true,
                                    mode: "quote",
                                    post: target,
                                })
                            }
                            onOpenEmbed={(target) => setEmbedPost(target)}
                            onUpdatePost={updateStoredPost}
                            onRemovePost={removeStoredPost}
                        />
                    ))
                )}
            </div>

            <ReplyModal
                open={replyState.open}
                onOpenChange={(open) =>
                    setReplyState((prev) => ({ ...prev, open }))
                }
                mode={replyState.mode}
                post={replyState.post}
            />

            <EmbedModal
                open={Boolean(embedPost)}
                onOpenChange={(open) => !open && setEmbedPost(null)}
                post={embedPost}
            />
        </div>
    );
}
