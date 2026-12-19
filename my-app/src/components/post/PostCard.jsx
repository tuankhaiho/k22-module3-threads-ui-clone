import { useState } from "react";
import copy from "copy-to-clipboard";
import { toast } from "sonner";
import { MoreHorizontal } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import InteractionBar from "@/components/post/InteractionBar";
import { postService } from "@/services/postService";
import { useAuthStore } from "@/stores/useAuthStore";

const REPORT_REASONS = [
  "Spam hoặc nội dung lừa đảo",
  "Ngôn từ thù ghét hoặc quấy rối",
  "Thông tin sai sự thật",
  "Nội dung nhạy cảm hoặc bạo lực",
];

function formatRelativeTime(dateString) {
  if (!dateString) return "";
  const diffSec = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (Number.isNaN(diffSec) || diffSec < 0) return "";
  if (diffSec < 60) return `${Math.max(1, diffSec)}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}d`;
}

export default function PostCard({
  post,
  onOpenReply,
  onOpenQuote,
  onOpenEmbed,
  onUpdatePost,
  onRemovePost,
}) {
  const currentUser = useAuthStore((state) => state.user);
  const isOwner = Boolean(currentUser?.id && currentUser.id === post.user?.id);

  const [isSaved, setIsSaved] = useState(Boolean(post.is_saved));
  const [confirmAction, setConfirmAction] = useState(null); // "block" | "delete" | null
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [editOpen, setEditOpen] = useState(false);
  const [editContent, setEditContent] = useState(post.content || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const username = post.user?.username || "unknown";
  const postUrl = `${window.location.origin}/${username}/post/${post.id}`;

  const handleToggleSave = async () => {
    const prev = isSaved;
    setIsSaved(!prev);
    try {
      await postService.toggleSave(post.id);
      toast.success(!prev ? "Đã lưu bài viết" : "Đã bỏ lưu bài viết");
    } catch {
      setIsSaved(prev);
      toast.error("Không thể cập nhật trạng thái lưu");
    }
  };

  const handleNotInterested = async () => {
    try {
      await postService.notInterested(post.id);
      toast.success("Đã ẩn bài viết này");
      onRemovePost?.(post.id);
    } catch {
      toast.error("Không thể thực hiện thao tác");
    }
  };

  const handleMute = async () => {
    try {
      await postService.muteUser(post.user.id);
      toast.success(`Đã tắt tiếng @${username}`);
    } catch {
      toast.error("Không thể tắt tiếng người dùng");
    }
  };

  const handleRestrict = async () => {
    try {
      await postService.restrictUser(post.user.id);
      toast.success(`Đã hạn chế @${username}`);
    } catch {
      toast.error("Không thể hạn chế người dùng");
    }
  };

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (confirmAction === "block") {
        await postService.blockUser(post.user.id);
        toast.success(`Đã chặn @${username}`);
        onRemovePost?.(post.id);
      } else if (confirmAction === "delete") {
        await postService.deletePost(post.id);
        toast.success("Đã xóa bài viết");
        onRemovePost?.(post.id);
      }
      setConfirmAction(null);
    } catch {
      toast.error("Thao tác thất bại. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReportSubmit = async () => {
    setIsSubmitting(true);
    try {
      await postService.reportPost(post.id, reportReason);
      toast.success("Cảm ơn bạn đã báo cáo bài viết");
      setReportOpen(false);
    } catch {
      toast.error("Gửi báo cáo thất bại");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await postService.updatePost(post.id, {
        content: editContent.trim(),
      });
      const updated = res?.data ?? { ...post, content: editContent.trim() };
      onUpdatePost?.(updated);
      toast.success("Đã cập nhật bài viết");
      setEditOpen(false);
    } catch {
      toast.error("Cập nhật thất bại");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <article className="border-b border-border-feed px-4 py-4">
        <div className="flex gap-3">
          <Avatar className="size-9 shrink-0 mt-0.5">
            <AvatarImage src={post.user?.avatar_url} alt={username} />
            <AvatarFallback className="uppercase text-xs font-semibold">
              {username.slice(0, 1)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-sm truncate">
                  {post.user?.name || username}
                </span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {formatRelativeTime(post.created_at)}
                </span>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger className="rounded-full p-1.5 text-muted-foreground hover:bg-muted transition-colors cursor-pointer outline-none">
                  <MoreHorizontal className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={handleToggleSave}>
                    {isSaved ? "Unsave" : "Save"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleNotInterested}>
                    Not interested
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      copy(postUrl);
                      toast.success("Đã sao chép liên kết");
                    }}
                  >
                    Copy link URL
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  {isOwner ? (
                    <>
                      <DropdownMenuItem
                        onClick={() => {
                          setEditContent(post.content || "");
                          setEditOpen(true);
                        }}
                      >
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setConfirmAction("delete")}
                        className="text-destructive focus:text-destructive"
                      >
                        Delete
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={handleMute}>
                        Mute user
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleRestrict}>
                        Restrict user
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setConfirmAction("block")}
                        className="text-destructive focus:text-destructive"
                      >
                        Block user
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setReportOpen(true)}
                        className="text-destructive focus:text-destructive"
                      >
                        Report
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <p className="text-sm whitespace-pre-wrap break-words mt-1 leading-relaxed">
              {post.content}
            </p>

            <InteractionBar
              post={post}
              onOpenReply={onOpenReply}
              onOpenQuote={onOpenQuote}
              onOpenEmbed={onOpenEmbed}
            />
          </div>
        </div>
      </article>

      {/* Dialog xác nhận Block / Delete */}
      <Dialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => !open && setConfirmAction(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {confirmAction === "block"
                ? `Chặn @${username}?`
                : "Xóa bài viết?"}
            </DialogTitle>
            <DialogDescription>
              {confirmAction === "block"
                ? "Bạn sẽ không còn thấy bài viết hoặc tương tác từ người dùng này."
                : "Hành động này không thể hoàn tác."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmAction(null)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isSubmitting}
              onClick={handleConfirmSubmit}
            >
              {confirmAction === "block" ? "Chặn" : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Report */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Báo cáo bài viết</DialogTitle>
            <DialogDescription>
              Chọn lý do bạn muốn báo cáo:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            {REPORT_REASONS.map((reason) => (
              <label
                key={reason}
                className="flex items-center gap-2.5 rounded-lg border p-2.5 text-sm cursor-pointer hover:bg-muted/50"
              >
                <input
                  type="radio"
                  name={`report-${post.id}`}
                  checked={reportReason === reason}
                  onChange={() => setReportReason(reason)}
                />
                <span>{reason}</span>
              </label>
            ))}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReportOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isSubmitting}
              onClick={handleReportSubmit}
            >
              Gửi báo cáo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit bài viết */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa bài viết</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={4}
              className="w-full rounded-xl border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !editContent.trim()}
              >
                Lưu thay đổi
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
