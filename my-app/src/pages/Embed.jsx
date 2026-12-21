import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import InteractionBar from "@/components/post/InteractionBar";
import { postService } from "@/services/postService";

function formatRelativeTime(dateString) {
    if (!dateString) return "";
    const diffSec = Math.floor(
        (Date.now() - new Date(dateString).getTime()) / 1000,
    );
    if (Number.isNaN(diffSec) || diffSec < 0) return "";
    if (diffSec < 60) return `${Math.max(1, diffSec)}s`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}h`;
    return `${Math.floor(diffHour / 24)}d`;
}

export default function Embed() {
    const { username, postId } = useParams();

    const { data, isLoading, error } = useQuery({
        queryKey: ["embed-post", postId],
        queryFn: () => postService.getPostById(postId),
        enabled: Boolean(postId),
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-10 text-neutral-500 gap-2">
                <Loader2 className="size-5 animate-spin" />
                <span className="text-sm">Đang tải bài viết...</span>
            </div>
        );
    }

    const post = data?.data ?? data;

    if (error || !post) {
        return (
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center text-sm text-neutral-500">
                Không tìm thấy bài viết hoặc bài viết đã bị xóa.
            </div>
        );
    }

    const authorUsername = post.user?.username || username || "user";
    const mediaList = post.media_urls || post.media || [];

    return (
        <article className="w-full rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar className="size-9 shrink-0">
                        <AvatarImage
                            src={post.user?.avatar_url}
                            alt={authorUsername}
                        />
                        <AvatarFallback className="uppercase text-xs font-semibold">
                            {authorUsername.slice(0, 1)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-sm truncate">
                            {post.user?.name || authorUsername}
                        </span>
                        <span className="text-xs text-neutral-500 shrink-0">
                            {formatRelativeTime(post.created_at)}
                        </span>
                    </div>
                </div>

                <Link
                    to="/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:underline shrink-0"
                >
                    Xem trên Threads
                </Link>
            </div>

            <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                {post.content}
            </p>

            {Array.isArray(mediaList) && mediaList.length > 0 && (
                <div className="grid gap-2">
                    {mediaList.map((src, idx) => (
                        <img
                            key={idx}
                            src={typeof src === "string" ? src : src?.url}
                            alt=""
                            className="w-full max-h-96 object-cover rounded-xl border border-neutral-200"
                        />
                    ))}
                </div>
            )}

            <InteractionBar post={post} />
        </article>
    );
}
