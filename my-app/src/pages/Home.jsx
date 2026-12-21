import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import EmbedModal from "@/components/post/EmbedModal";
import PostCard from "@/components/post/PostCard";
import ReplyModal from "@/components/post/ReplyModal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { postService } from "@/services/postService";
import { useAuthStore } from "@/stores/useAuthStore";

const FEED_TABS = [
    { key: "for_you", label: "Dành cho bạn" },
    { key: "following", label: "Đang theo dõi" },
    { key: "ghost", label: "Bài viết tự hủy" },
];

const getNextPage = (lastPage, allPages) => {
    const meta = lastPage?.meta ?? lastPage?.pagination;
    if (meta?.current_page && meta?.last_page) {
        return meta.current_page < meta.last_page
            ? meta.current_page + 1
            : undefined;
    }
    const items = lastPage?.data ?? [];
    return items.length >= 10 ? allPages.length + 1 : undefined;
};

export default function Home() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const currentUser = useAuthStore((state) => state.user);

    const tabParam = searchParams.get("tab");
    const activeTab = FEED_TABS.some((tab) => tab.key === tabParam)
        ? tabParam
        : "for_you";

    const handleSelectTab = (tabKey) => {
        setSearchParams(tabKey === "for_you" ? {} : { tab: tabKey });
    };

    const [replyState, setReplyState] = useState({
        open: false,
        mode: "reply",
        post: null,
    });
    const [embedPost, setEmbedPost] = useState(null);

    const handleOpenCreate = () => {
        if (!currentUser) {
            toast.info("Vui lòng đăng nhập để đăng bài");
            navigate("/login");
            return;
        }
        setReplyState({ open: true, mode: "create", post: null });
    };

    const {
        data,
        isLoading,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["posts", activeTab],
        queryFn: ({ pageParam = 1 }) =>
            postService.getFeed({
                type: activeTab,
                page: pageParam,
                per_page: 10,
            }),
        initialPageParam: 1,
        getNextPageParam: getNextPage,
    });

    const loadMoreRef = useInfiniteScroll({
        hasNextPage,
        isFetchingNextPage,
        fetchNextPage,
    });

    const posts = data?.pages?.flatMap((page) => page?.data ?? []) ?? [];

    const handleUpdatePost = (updatedPost) => {
        queryClient.setQueryData(["posts", activeTab], (old) => {
            if (!old) return old;
            return {
                ...old,
                pages: old.pages.map((page) => ({
                    ...page,
                    data: (page.data ?? []).map((item) =>
                        item.id === updatedPost.id
                            ? { ...item, ...updatedPost }
                            : item,
                    ),
                })),
            };
        });
    };

    const handleRemovePost = (postId) => {
        queryClient.setQueryData(["posts", activeTab], (old) => {
            if (!old) return old;
            return {
                ...old,
                pages: old.pages.map((page) => ({
                    ...page,
                    data: (page.data ?? []).filter(
                        (item) => item.id !== postId,
                    ),
                })),
            };
        });
    };

    return (
        <div className="w-full">
            <header className="sticky top-0 z-20 bg-bg-layout/90 dark:bg-background/90 backdrop-blur pt-2">
                <div className="grid grid-cols-3 border-b border-border-feed">
                    {FEED_TABS.map((tab) => {
                        const isActive = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => handleSelectTab(tab.key)}
                                className={`py-3 text-sm font-semibold transition-colors border-b-2 cursor-pointer ${
                                    isActive
                                        ? "border-foreground text-foreground"
                                        : "border-transparent text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </header>

            <div className="border-x border-border-feed bg-card rounded-b-2xl min-h-[calc(100dvh-4rem)]">
                <div
                    onClick={handleOpenCreate}
                    className="flex items-center justify-between gap-3 border-b border-border-feed px-4 py-3.5 cursor-pointer hover:bg-muted/20 transition-colors"
                >
                    <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="size-9 shrink-0">
                            <AvatarImage
                                src={currentUser?.avatar_url}
                                alt={currentUser?.username || "Bạn"}
                            />
                            <AvatarFallback className="uppercase text-xs font-semibold">
                                {(currentUser?.username || "U").slice(0, 1)}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-muted-foreground truncate">
                            Có gì mới?
                        </span>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-xl px-4 font-semibold cursor-pointer"
                    >
                        Đăng
                    </Button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
                        <Loader2 className="size-5 animate-spin" />
                        <span className="text-sm">Đang tải bài viết...</span>
                    </div>
                ) : error ? (
                    <div className="p-6 text-center text-sm text-destructive">
                        Lỗi tải dữ liệu: {error.message}
                    </div>
                ) : posts.length === 0 ? (
                    <div className="p-10 text-center text-sm text-muted-foreground">
                        Chưa có bài viết nào.
                    </div>
                ) : (
                    <>
                        {posts.map((post) => (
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
                                onUpdatePost={handleUpdatePost}
                                onRemovePost={handleRemovePost}
                            />
                        ))}

                        <div
                            ref={loadMoreRef}
                            className="py-6 flex items-center justify-center"
                        >
                            {isFetchingNextPage && (
                                <Loader2 className="size-5 animate-spin text-muted-foreground" />
                            )}
                        </div>
                    </>
                )}
            </div>

            <ReplyModal
                open={replyState.open}
                onOpenChange={(open) =>
                    setReplyState((prev) => ({ ...prev, open }))
                }
                mode={replyState.mode}
                post={replyState.post}
                onSuccess={() =>
                    queryClient.invalidateQueries({
                        queryKey: ["posts", activeTab],
                    })
                }
            />

            <EmbedModal
                open={Boolean(embedPost)}
                onOpenChange={(open) => !open && setEmbedPost(null)}
                post={embedPost}
            />
        </div>
    );
}
