import { useState } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import EmbedModal from "@/components/post/EmbedModal";
import PostCard from "@/components/post/PostCard";
import ReplyModal from "@/components/post/ReplyModal";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { postService } from "@/services/postService";

const FEED_TABS = [
  { key: "for_you", label: "For you" },
  { key: "following", label: "Following" },
  { key: "ghost", label: "Ghost posts" },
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
  const [activeTab, setActiveTab] = useState("for_you");

  const [replyState, setReplyState] = useState({
    open: false,
    mode: "reply",
    post: null,
  });
  const [embedPost, setEmbedPost] = useState(null);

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
      postService.getFeed({ type: activeTab, page: pageParam, per_page: 10 }),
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
            item.id === updatedPost.id ? { ...item, ...updatedPost } : item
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
          data: (page.data ?? []).filter((item) => item.id !== postId),
        })),
      };
    });
  };

  return (
    <div className="w-full">
      {/* Header với 3 tab */}
      <header className="sticky top-0 z-20 bg-bg-layout/90 dark:bg-background/90 backdrop-blur pt-2">
        <div className="grid grid-cols-3 border-b border-border-feed">
          {FEED_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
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

      {/* Danh sách bài viết */}
      <div className="border-x border-border-feed bg-card rounded-b-2xl min-h-[calc(100dvh-4rem)]">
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
                  setReplyState({ open: true, mode: "reply", post: target })
                }
                onOpenQuote={(target) =>
                  setReplyState({ open: true, mode: "quote", post: target })
                }
                onOpenEmbed={(target) => setEmbedPost(target)}
                onUpdatePost={handleUpdatePost}
                onRemovePost={handleRemovePost}
              />
            ))}

            {/* Điểm kích hoạt tải thêm khi cuộn đến cuối */}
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

      {/* Modal Reply / Quote */}
      <ReplyModal
        open={replyState.open}
        onOpenChange={(open) => setReplyState((prev) => ({ ...prev, open }))}
        mode={replyState.mode}
        post={replyState.post}
        onSuccess={() =>
          queryClient.invalidateQueries({ queryKey: ["posts", activeTab] })
        }
      />

      {/* Modal Embed */}
      <EmbedModal
        open={Boolean(embedPost)}
        onOpenChange={(open) => !open && setEmbedPost(null)}
        post={embedPost}
      />
    </div>
  );
}
