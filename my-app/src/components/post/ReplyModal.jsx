import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { postService } from "@/services/postService";
import { useAuthStore } from "@/stores/useAuthStore";

export default function ReplyModal({
  open,
  onOpenChange,
  post,
  mode = "reply", // "reply" | "quote"
  onSuccess,
}) {
  const currentUser = useAuthStore((state) => state.user);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!post) return null;

  const isQuote = mode === "quote";
  const postUsername = post.user?.username || "user";
  const myUsername = currentUser?.username || "Bạn";

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) setContent("");
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      if (isQuote) {
        await postService.quotePost(post.id, content.trim());
        toast.success("Đã trích dẫn bài viết");
      } else {
        await postService.replyPost(post.id, content.trim());
        toast.success("Đã gửi bình luận");
      }
      setContent("");
      onSuccess?.(post.id, mode);
      onOpenChange(false);
    } catch {
      toast.error(
        isQuote ? "Không thể trích dẫn bài viết" : "Không thể gửi bình luận"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isQuote ? "Quote" : "Trả lời"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isQuote && (
            <div className="flex gap-3">
              <Avatar className="size-9 shrink-0">
                <AvatarImage src={post.user?.avatar_url} alt={postUsername} />
                <AvatarFallback className="uppercase text-xs font-semibold">
                  {postUsername.slice(0, 1)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {post.user?.name || postUsername}
                </p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words mt-0.5">
                  {post.content}
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Avatar className="size-9 shrink-0">
              <AvatarImage src={currentUser?.avatar_url} alt={myUsername} />
              <AvatarFallback className="uppercase text-xs font-semibold">
                {myUsername.slice(0, 1)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 space-y-3">
              <p className="text-sm font-semibold">
                {currentUser?.name || myUsername}
              </p>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                placeholder={
                  isQuote ? "Quote this post..." : `Trả lời @${postUsername}...`
                }
                className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />

              {isQuote && (
                <div className="rounded-xl border border-border-feed p-3 space-y-1.5 bg-muted/30">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-5">
                      <AvatarImage
                        src={post.user?.avatar_url}
                        alt={postUsername}
                      />
                      <AvatarFallback className="uppercase text-[10px]">
                        {postUsername.slice(0, 1)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-semibold">
                      {post.user?.name || postUsername}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-pre-wrap break-words">
                    {post.content}
                  </p>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="rounded-xl cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Đang đăng...
                </>
              ) : (
                "Đăng"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
