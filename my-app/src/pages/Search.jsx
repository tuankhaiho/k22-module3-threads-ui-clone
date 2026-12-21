import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
    Check,
    Hash,
    Loader2,
    MoreHorizontal,
    Search as SearchIcon,
    SlidersHorizontal,
    TrendingUp,
    X,
} from "lucide-react";
import { toast } from "sonner";

import EmbedModal from "@/components/post/EmbedModal";
import PostCard from "@/components/post/PostCard";
import ReplyModal from "@/components/post/ReplyModal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { searchService } from "@/services/searchService";
import { useAuthStore } from "@/stores/useAuthStore";

const FILTER_OPTIONS = [
    { key: "all", label: "Tất cả" },
    { key: "topics", label: "Chủ đề" },
    { key: "users", label: "Người dùng" },
];

const TRENDING_TOPICS = [
    {
        id: "t1",
        title: "React & Vite",
        summary:
            "Thảo luận về hiệu năng Vite, React 19 và hệ sinh thái frontend hiện đại",
        postsCount: "4K bài viết",
    },
    {
        id: "t2",
        title: "JavaScript",
        summary:
            "Chia sẻ kinh nghiệm, mẹo xử lý bất đồng bộ và tối ưu mã nguồn JS",
        postsCount: "2,3K bài viết",
    },
    {
        id: "t3",
        title: "Tailwind CSS",
        summary:
            "Xây dựng giao diện responsive, dark mode nhanh chóng với Tailwind v4",
        postsCount: "1,8K bài viết",
    },
    {
        id: "t4",
        title: "F8 Fullstack",
        summary:
            "Cộng đồng học lập trình chia sẻ dự án, hỏi đáp và kinh nghiệm phỏng vấn",
        postsCount: "1,5K bài viết",
    },
    {
        id: "t5",
        title: "AI & Lập trình",
        summary:
            "Ứng dụng AI vào quy trình phát triển phần mềm và tối ưu năng suất",
        postsCount: "3,1K bài viết",
    },
];

function extractSearchResults(res) {
    const root = res?.data ?? res ?? {};
    if (Array.isArray(root)) {
        return { topics: [], users: root, posts: [] };
    }

    const topicsRaw = root.topics?.data ?? root.topics ?? [];
    const usersRaw = root.users?.data ?? root.users ?? [];
    const postsRaw = root.posts?.data ?? root.posts ?? [];

    return {
        topics: Array.isArray(topicsRaw) ? topicsRaw : [],
        users: Array.isArray(usersRaw) ? usersRaw : [],
        posts: Array.isArray(postsRaw) ? postsRaw : [],
    };
}

function UserSuggestionRow({ userItem }) {
    const currentUser = useAuthStore((state) => state.user);
    const navigate = useNavigate();
    const [followOverride, setFollowOverride] = useState(null);
    const [isToggling, setIsToggling] = useState(false);

    const isFollowing =
        followOverride && followOverride.source === userItem
            ? followOverride.value
            : Boolean(userItem.is_following);

    const username = userItem.username || "user";

    const handleToggleFollow = async () => {
        if (!currentUser) {
            toast.info("Vui lòng đăng nhập để theo dõi người dùng");
            navigate("/login");
            return;
        }

        const prevOverride = followOverride;
        const nextFollowing = !isFollowing;
        setFollowOverride({ source: userItem, value: nextFollowing });
        setIsToggling(true);

        try {
            if (nextFollowing) {
                await searchService.followUser(userItem.id);
                toast.success(`Đã theo dõi @${username}`);
            } else {
                await searchService.unfollowUser(userItem.id);
                toast.success(`Đã bỏ theo dõi @${username}`);
            }
        } catch {
            setFollowOverride(prevOverride);
            toast.error("Không thể cập nhật trạng thái theo dõi");
        } finally {
            setIsToggling(false);
        }
    };

    return (
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-border-feed last:border-b-0">
            <div className="flex items-start gap-3 min-w-0">
                <Avatar className="size-10 shrink-0 mt-0.5">
                    <AvatarImage src={userItem.avatar_url} alt={username} />
                    <AvatarFallback className="uppercase text-xs font-semibold">
                        {username.slice(0, 1)}
                    </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">
                        {userItem.name || username}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                        @{username}
                    </p>
                    {userItem.bio && (
                        <p className="text-xs text-foreground/80 mt-1 line-clamp-2">
                            {userItem.bio}
                        </p>
                    )}
                    {typeof userItem.followers_count === "number" && (
                        <p className="text-xs text-muted-foreground mt-1">
                            {userItem.followers_count} người theo dõi
                        </p>
                    )}
                </div>
            </div>

            <Button
                type="button"
                variant={isFollowing ? "outline" : "default"}
                size="sm"
                disabled={isToggling}
                onClick={handleToggleFollow}
                className="rounded-xl px-4 shrink-0 cursor-pointer"
            >
                {isFollowing ? "Đang theo dõi" : "Theo dõi"}
            </Button>
        </div>
    );
}

export default function Search() {
    const currentUser = useAuthStore((state) => state.user);
    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [showTrending, setShowTrending] = useState(true);

    const [replyState, setReplyState] = useState({
        open: false,
        mode: "reply",
        post: null,
    });
    const [embedPost, setEmbedPost] = useState(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(query.trim());
        }, 450);
        return () => clearTimeout(timer);
    }, [query]);

    const isSearching = debouncedQuery.length >= 2;

    const {
        data: searchData,
        isLoading: isSearchLoading,
        error: searchError,
    } = useQuery({
        queryKey: ["search", debouncedQuery, filterType],
        queryFn: ({ signal }) =>
            filterType === "topics"
                ? searchService.searchTopics({ q: debouncedQuery, signal })
                : searchService.searchAll({
                      q: debouncedQuery,
                      per_page_topics: filterType === "users" ? 0 : 10,
                      per_page_users: 10,
                      signal,
                  }),
        enabled: isSearching,
    });

    const {
        data: suggestionsData,
        isLoading: isSuggestionsLoading,
        refetch: refetchSuggestions,
    } = useQuery({
        queryKey: ["user-suggestions", Boolean(currentUser)],
        queryFn: () => searchService.getSuggestions({ page: 1, per_page: 10 }),
        enabled: !isSearching,
        retry: false,
    });

    const suggestionsRaw =
        suggestionsData?.data?.data ??
        suggestionsData?.data ??
        suggestionsData?.users ??
        [];
    const suggestions = Array.isArray(suggestionsRaw) ? suggestionsRaw : [];

    const parsedResults = extractSearchResults(searchData);
    const topicsList =
        filterType === "topics" && Array.isArray(searchData?.data)
            ? searchData.data
            : parsedResults.topics;
    const usersList = filterType === "topics" ? [] : parsedResults.users;
    const postsList = filterType === "all" ? parsedResults.posts : [];

    const hasAnyResult =
        topicsList.length > 0 || usersList.length > 0 || postsList.length > 0;

    return (
        <div className="w-full pt-4 space-y-4">
            <div className="flex items-center gap-2.5 px-1">
                <div className="flex-1 flex items-center gap-2.5 rounded-full border border-border-feed bg-card px-4 h-11 shadow-2xs focus-within:border-foreground/40 transition-colors">
                    <SearchIcon className="size-4 text-muted-foreground shrink-0" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm kiếm"
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />

                    {query && (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery("");
                                setDebouncedQuery("");
                            }}
                            aria-label="Xóa từ khóa"
                            className="rounded-full p-1 text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}

                    <DropdownMenu>
                        <DropdownMenuTrigger
                            aria-label="Lọc tìm kiếm"
                            className="rounded-full p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer outline-none"
                        >
                            <SlidersHorizontal className="size-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                            {FILTER_OPTIONS.map((opt) => (
                                <DropdownMenuItem
                                    key={opt.key}
                                    onClick={() => setFilterType(opt.key)}
                                    className="flex items-center justify-between"
                                >
                                    <span>{opt.label}</span>
                                    {filterType === opt.key && (
                                        <Check className="size-3.5" />
                                    )}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        aria-label="Tùy chọn tìm kiếm"
                        className="size-9 rounded-full border border-border-feed bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer outline-none shrink-0"
                    >
                        <MoreHorizontal className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem
                            onClick={() => setShowTrending((prev) => !prev)}
                        >
                            {showTrending
                                ? "Ẩn mục Đang thịnh hành"
                                : "Hiện mục Đang thịnh hành"}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => refetchSuggestions()}>
                            Làm mới gợi ý theo dõi
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="rounded-2xl border border-border-feed bg-card overflow-hidden">
                {query.trim().length === 1 && (
                    <div className="px-4 py-2.5 text-xs text-muted-foreground border-b border-border-feed bg-muted/30">
                        Nhập ít nhất 2 ký tự để tìm kiếm chủ đề và người dùng.
                    </div>
                )}

                {isSearching ? (
                    <div>
                        <div className="grid grid-cols-3 border-b border-border-feed">
                            {FILTER_OPTIONS.map((opt) => {
                                const isActive = filterType === opt.key;
                                return (
                                    <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() => setFilterType(opt.key)}
                                        className={`py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                                            isActive
                                                ? "border-foreground text-foreground"
                                                : "border-transparent text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>

                        {isSearchLoading ? (
                            <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
                                <Loader2 className="size-5 animate-spin" />
                                <span className="text-sm">
                                    Đang tìm kiếm...
                                </span>
                            </div>
                        ) : searchError ? (
                            <div className="p-6 text-center text-sm text-destructive">
                                Không thể tìm kiếm lúc này. Vui lòng thử lại.
                            </div>
                        ) : !hasAnyResult ? (
                            <div className="p-10 text-center text-sm text-muted-foreground">
                                Không tìm thấy kết quả cho &ldquo;
                                {debouncedQuery}&rdquo;.
                            </div>
                        ) : (
                            <div>
                                {topicsList.length > 0 && (
                                    <div>
                                        <div className="px-4 pt-4 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                                            Chủ đề
                                        </div>
                                        {topicsList.map((topic, idx) => {
                                            const topicName =
                                                typeof topic === "string"
                                                    ? topic
                                                    : topic.name ||
                                                      topic.title ||
                                                      topic.slug;
                                            return (
                                                <button
                                                    key={topic.id ?? idx}
                                                    type="button"
                                                    onClick={() =>
                                                        setQuery(topicName)
                                                    }
                                                    className="w-full flex items-center justify-between px-4 py-3 border-b border-border-feed hover:bg-muted/30 transition-colors text-left cursor-pointer"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="size-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                                                            <Hash className="size-4 text-muted-foreground" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold truncate">
                                                                {topicName}
                                                            </p>
                                                            {typeof topic.posts_count ===
                                                                "number" && (
                                                                <p className="text-xs text-muted-foreground">
                                                                    {
                                                                        topic.posts_count
                                                                    }{" "}
                                                                    bài viết
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                {usersList.length > 0 && (
                                    <div>
                                        <div className="px-4 pt-4 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                                            Người dùng
                                        </div>
                                        {usersList.map((userItem) => (
                                            <UserSuggestionRow
                                                key={
                                                    userItem.id ??
                                                    userItem.username
                                                }
                                                userItem={userItem}
                                            />
                                        ))}
                                    </div>
                                )}

                                {postsList.length > 0 && (
                                    <div>
                                        <div className="px-4 pt-4 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                                            Bài viết
                                        </div>
                                        {postsList.map((post) => (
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
                                                onOpenEmbed={(target) =>
                                                    setEmbedPost(target)
                                                }
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <div>
                        {showTrending && (
                            <div>
                                <div className="px-4 pt-4 pb-2">
                                    <h1 className="text-base font-bold">
                                        Đang thịnh hành
                                    </h1>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Những gì mọi người đang bàn luận, do AI
                                        tóm tắt
                                    </p>
                                </div>

                                <div>
                                    {TRENDING_TOPICS.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setQuery(item.title)}
                                            className="w-full flex items-center justify-between gap-4 px-4 py-3.5 border-b border-border-feed hover:bg-muted/30 transition-colors text-left cursor-pointer"
                                        >
                                            <div className="min-w-0 flex-1 space-y-0.5">
                                                <p className="text-sm font-semibold truncate">
                                                    {item.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground line-clamp-2">
                                                    {item.summary} ·{" "}
                                                    {item.postsCount}
                                                </p>
                                            </div>
                                            <div className="size-11 rounded-xl bg-muted flex items-center justify-center shrink-0">
                                                <TrendingUp className="size-4 text-muted-foreground" />
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div>
                            <div className="px-4 pt-4 pb-2">
                                <h2 className="text-sm font-bold text-muted-foreground">
                                    Gợi ý theo dõi
                                </h2>
                            </div>

                            {isSuggestionsLoading ? (
                                <div className="flex items-center justify-center py-8 text-muted-foreground gap-2">
                                    <Loader2 className="size-4 animate-spin" />
                                    <span className="text-xs">
                                        Đang tải gợi ý...
                                    </span>
                                </div>
                            ) : suggestions.length === 0 ? (
                                <div className="px-4 pb-5 pt-2 text-xs text-muted-foreground">
                                    {currentUser
                                        ? "Chưa có gợi ý theo dõi mới."
                                        : "Đăng nhập để xem gợi ý người dùng phù hợp với bạn."}
                                </div>
                            ) : (
                                suggestions.map((userItem) => (
                                    <UserSuggestionRow
                                        key={userItem.id ?? userItem.username}
                                        userItem={userItem}
                                    />
                                ))
                            )}
                        </div>
                    </div>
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
