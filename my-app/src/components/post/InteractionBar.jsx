import { useRef, useState } from "react";
import copy from "copy-to-clipboard";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import {
    Download,
    Heart,
    Loader2,
    MessageCircle,
    Repeat2,
    Send,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { postService } from "@/services/postService";
import { useSavedLikedStore } from "@/stores/useSavedLikedStore";

export default function InteractionBar({
    post,
    onOpenReply,
    onOpenQuote,
    onOpenEmbed,
}) {
    const [likeOverride, setLikeOverride] = useState(null);
    const [repostOverride, setRepostOverride] = useState(null);
    const toggleLikedPost = useSavedLikedStore(
        (state) => state.toggleLikedPost,
    );

    const [imageModalOpen, setImageModalOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const cardCaptureRef = useRef(null);

    const liked =
        likeOverride && likeOverride.source === post
            ? likeOverride.liked
            : Boolean(post.is_liked);
    const likesCount =
        likeOverride && likeOverride.source === post
            ? likeOverride.count
            : (post.likes_count ?? 0);

    const reposted =
        repostOverride && repostOverride.source === post
            ? repostOverride.reposted
            : Boolean(post.is_reposted);
    const repostsCount =
        repostOverride && repostOverride.source === post
            ? repostOverride.count
            : (post.reposts_count ?? 0);

    const username = post.user?.username || "user";
    const postUrl = `${window.location.origin}/${username}/post/${post.id}`;

    const handleToggleLike = async () => {
        const prevOverride = likeOverride;
        const nextLiked = !liked;
        const nextCount = nextLiked
            ? likesCount + 1
            : Math.max(0, likesCount - 1);

        setLikeOverride({ source: post, liked: nextLiked, count: nextCount });
        toggleLikedPost(post, nextLiked, nextCount);

        try {
            await postService.toggleLike(post.id);
        } catch {
            setLikeOverride(prevOverride);
            toggleLikedPost(post, !nextLiked, likesCount);
            toast.error("Không thể cập nhật lượt thích. Vui lòng thử lại.");
        }
    };

    const handleToggleRepost = async () => {
        const prevOverride = repostOverride;
        const nextReposted = !reposted;
        const nextCount = nextReposted
            ? repostsCount + 1
            : Math.max(0, repostsCount - 1);

        setRepostOverride({
            source: post,
            reposted: nextReposted,
            count: nextCount,
        });

        try {
            await postService.toggleRepost(post.id);
        } catch {
            setRepostOverride(prevOverride);
            toast.error("Không thể đăng lại bài viết.");
        }
    };

    const handleCopyLink = () => {
        copy(postUrl);
        toast.success("Đã sao chép liên kết");
    };

    const handleDownloadImage = async () => {
        if (!cardCaptureRef.current) return;
        setIsExporting(true);
        try {
            const dataUrl = await toPng(cardCaptureRef.current, {
                cacheBust: true,
                pixelRatio: 2,
            });
            const link = document.createElement("a");
            link.download = `post-${post.id}.png`;
            link.href = dataUrl;
            link.click();
            toast.success("Đã tải ảnh bài viết");
        } catch {
            toast.error("Không thể tạo ảnh. Vui lòng thử lại.");
        } finally {
            setIsExporting(false);
        }
    };

    const commentsCount = post.replies_count ?? post.comments_count ?? 0;

    return (
        <>
            <div className="flex items-center gap-1 mt-2 -ml-2 text-muted-foreground">
                <button
                    type="button"
                    onClick={handleToggleLike}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs hover:bg-muted transition-colors cursor-pointer"
                >
                    <Heart
                        className={`size-[18px] transition-colors ${
                            liked ? "fill-red-500 text-red-500" : ""
                        }`}
                    />
                    {likesCount > 0 && (
                        <span
                            className={liked ? "text-red-500 font-medium" : ""}
                        >
                            {likesCount}
                        </span>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => onOpenReply?.(post)}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs hover:bg-muted transition-colors cursor-pointer"
                >
                    <MessageCircle className="size-[18px]" />
                    {commentsCount > 0 && <span>{commentsCount}</span>}
                </button>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs hover:bg-muted transition-colors cursor-pointer outline-none ${
                            reposted ? "text-emerald-500 font-medium" : ""
                        }`}
                    >
                        <Repeat2 className="size-[18px]" />
                        {repostsCount > 0 && <span>{repostsCount}</span>}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuItem onClick={handleToggleRepost}>
                            {reposted ? "Bỏ đăng lại" : "Đăng lại"}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onOpenQuote?.(post)}>
                            Trích dẫn
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs hover:bg-muted transition-colors cursor-pointer outline-none">
                        <Send className="size-[18px]" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuItem onClick={handleCopyLink}>
                            Sao chép liên kết
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => setImageModalOpen(true)}
                        >
                            Lưu dưới dạng ảnh
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onOpenEmbed?.(post)}>
                            Lấy mã nhúng
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <Dialog open={imageModalOpen} onOpenChange={setImageModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Lưu bài viết thành ảnh</DialogTitle>
                    </DialogHeader>

                    <div className="rounded-xl bg-muted/50 p-4">
                        <div
                            ref={cardCaptureRef}
                            className="rounded-2xl border bg-background p-5 shadow-sm space-y-3"
                        >
                            <div className="flex items-center gap-2.5">
                                {post.user?.avatar_url ? (
                                    <img
                                        src={post.user.avatar_url}
                                        alt={username}
                                        crossOrigin="anonymous"
                                        className="size-9 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="size-9 rounded-full bg-muted flex items-center justify-center text-xs font-semibold uppercase">
                                        {username.slice(0, 1)}
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-semibold">
                                        {post.user?.name || username}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        @{username}
                                    </p>
                                </div>
                            </div>
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">
                                {post.content}
                            </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        onClick={handleDownloadImage}
                        disabled={isExporting}
                        className="w-full rounded-xl cursor-pointer"
                    >
                        {isExporting ? (
                            <>
                                <Loader2 className="size-4 animate-spin mr-2" />
                                Đang tạo ảnh...
                            </>
                        ) : (
                            <>
                                <Download className="size-4 mr-2" />
                                Tải ảnh về máy
                            </>
                        )}
                    </Button>
                </DialogContent>
            </Dialog>
        </>
    );
}
