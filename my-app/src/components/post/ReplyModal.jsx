import { useRef, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import { toast } from "sonner";
import {
    BarChart2,
    ChevronRight,
    Image,
    Loader2,
    MapPin,
    Plus,
    SlidersHorizontal,
    Smile,
    X,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { useAuthStore } from "@/stores/useAuthStore";
import { useThemeStore } from "@/stores/useThemeStore";

const REPLY_OPTION_LABELS = {
    everyone: "Bất kỳ ai cũng có thể trả lời",
    following: "Trang cá nhân bạn theo dõi",
    mentioned: "Chỉ người được nhắc đến",
};

export default function ReplyModal({
    open,
    onOpenChange,
    post = null,
    mode = "reply",
    onSuccess,
}) {
    const currentUser = useAuthStore((state) => state.user);
    const theme = useThemeStore((state) => state.theme);
    const fileInputRef = useRef(null);

    const [content, setContent] = useState("");
    const [topic, setTopic] = useState("");
    const [showTopicInput, setShowTopicInput] = useState(false);

    const [mediaFiles, setMediaFiles] = useState([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const [showPoll, setShowPoll] = useState(false);
    const [pollOptions, setPollOptions] = useState(["", ""]);

    const [location, setLocation] = useState("");
    const [showLocationInput, setShowLocationInput] = useState(false);

    const [extraThreads, setExtraThreads] = useState([]);
    const [replyOption, setReplyOption] = useState("everyone");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isCreate = mode === "create";
    const isQuote = mode === "quote";

    if (!isCreate && !post) return null;

    const postUsername = post?.user?.username || "user";
    const myUsername = currentUser?.username || "Bạn";

    const resetForm = () => {
        setContent("");
        setTopic("");
        setShowTopicInput(false);
        setMediaFiles((prev) => {
            prev.forEach((item) => URL.revokeObjectURL(item.preview));
            return [];
        });
        setShowEmojiPicker(false);
        setShowPoll(false);
        setPollOptions(["", ""]);
        setLocation("");
        setShowLocationInput(false);
        setExtraThreads([]);
        setReplyOption("everyone");
    };

    const handleOpenChange = (nextOpen) => {
        if (!nextOpen) resetForm();
        onOpenChange(nextOpen);
    };

    const handleSelectFiles = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const mapped = files.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
            type: file.type.startsWith("video") ? "video" : "image",
        }));
        setMediaFiles((prev) => [...prev, ...mapped]);
        e.target.value = "";
    };

    const hasContent =
        content.trim().length > 0 ||
        mediaFiles.length > 0 ||
        extraThreads.some((t) => t.trim().length > 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!hasContent) return;

        setIsSubmitting(true);
        try {
            const cleanContent = content.trim();
            const validPoll = showPoll
                ? pollOptions.map((o) => o.trim()).filter(Boolean)
                : [];

            if (isCreate) {
                if (mediaFiles.length > 0) {
                    const formData = new FormData();
                    formData.append("content", cleanContent);
                    if (topic.trim()) formData.append("topic", topic.trim());
                    if (location.trim())
                        formData.append("location", location.trim());
                    formData.append("reply_permission", replyOption);
                    mediaFiles.forEach((item) =>
                        formData.append("media[]", item.file),
                    );
                    await postService.createPost(formData);
                } else {
                    await postService.createPost({
                        content: cleanContent,
                        topic: topic.trim() || undefined,
                        location: location.trim() || undefined,
                        reply_permission: replyOption,
                        poll: validPoll.length > 0 ? validPoll : undefined,
                    });
                }
                toast.success("Đã đăng bài viết mới");
            } else if (isQuote) {
                await postService.quotePost(post.id, cleanContent);
                toast.success("Đã trích dẫn bài viết");
            } else {
                await postService.replyPost(post.id, cleanContent, {
                    topic: topic.trim() || undefined,
                    location: location.trim() || undefined,
                    reply_permission: replyOption,
                    poll: validPoll.length > 0 ? validPoll : undefined,
                });
                toast.success("Đã gửi bình luận");
            }
            resetForm();
            onSuccess?.(post?.id, mode);
            onOpenChange(false);
        } catch {
            toast.error(
                isCreate
                    ? "Không thể đăng bài viết"
                    : isQuote
                      ? "Không thể trích dẫn bài viết"
                      : "Không thể gửi bình luận",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {isCreate
                            ? "Thread mới"
                            : isQuote
                              ? "Trích dẫn"
                              : "Trả lời"}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isQuote && !isCreate && post && (
                        <div className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <Avatar className="size-9 shrink-0">
                                    <AvatarImage
                                        src={post.user?.avatar_url}
                                        alt={postUsername}
                                    />
                                    <AvatarFallback className="uppercase text-xs font-semibold">
                                        {postUsername.slice(0, 1)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="w-0.5 flex-1 bg-border mt-2" />
                            </div>
                            <div className="min-w-0 flex-1 pb-3">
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
                        <div className="flex flex-col items-center">
                            <Avatar className="size-9 shrink-0">
                                <AvatarImage
                                    src={currentUser?.avatar_url}
                                    alt={myUsername}
                                />
                                <AvatarFallback className="uppercase text-xs font-semibold">
                                    {myUsername.slice(0, 1)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="w-0.5 flex-1 bg-border mt-2" />
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex items-center gap-1 text-sm flex-wrap">
                                <span className="font-semibold">
                                    {myUsername}
                                </span>
                                <ChevronRight className="size-3.5 text-muted-foreground" />
                                {showTopicInput ? (
                                    <input
                                        type="text"
                                        value={topic}
                                        onChange={(e) =>
                                            setTopic(e.target.value)
                                        }
                                        placeholder="Thêm chủ đề"
                                        autoFocus
                                        className="text-xs bg-muted/60 rounded-md px-2 py-0.5 outline-none"
                                    />
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setShowTopicInput(true)}
                                        className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                                    >
                                        {topic || "Thêm chủ đề"}
                                    </button>
                                )}
                            </div>

                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                rows={3}
                                placeholder={
                                    isCreate
                                        ? "Có gì mới?"
                                        : isQuote
                                          ? "Trích dẫn bài viết này..."
                                          : `Trả lời @${postUsername}...`
                                }
                                className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                            />

                            {mediaFiles.length > 0 && (
                                <div className="flex gap-2 flex-wrap">
                                    {mediaFiles.map((item, idx) => (
                                        <div
                                            key={idx}
                                            className="relative size-20 rounded-lg overflow-hidden border"
                                        >
                                            {item.type === "video" ? (
                                                <video
                                                    src={item.preview}
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                <img
                                                    src={item.preview}
                                                    alt=""
                                                    className="size-full object-cover"
                                                />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    URL.revokeObjectURL(
                                                        item.preview,
                                                    );
                                                    setMediaFiles((prev) =>
                                                        prev.filter(
                                                            (_, i) => i !== idx,
                                                        ),
                                                    );
                                                }}
                                                className="absolute top-1 right-1 rounded-full bg-black/70 text-white p-0.5 cursor-pointer"
                                            >
                                                <X className="size-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {showPoll && (
                                <div className="rounded-xl border p-3 space-y-2">
                                    {pollOptions.map((opt, idx) => (
                                        <input
                                            key={idx}
                                            type="text"
                                            value={opt}
                                            onChange={(e) => {
                                                const next = [...pollOptions];
                                                next[idx] = e.target.value;
                                                setPollOptions(next);
                                            }}
                                            placeholder={`Lựa chọn ${idx + 1}`}
                                            className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                                        />
                                    ))}
                                    {pollOptions.length < 4 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPollOptions((prev) => [
                                                    ...prev,
                                                    "",
                                                ])
                                            }
                                            className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 cursor-pointer"
                                        >
                                            <Plus className="size-3" /> Thêm lựa
                                            chọn
                                        </button>
                                    )}
                                </div>
                            )}

                            {showLocationInput && (
                                <input
                                    type="text"
                                    value={location}
                                    onChange={(e) =>
                                        setLocation(e.target.value)
                                    }
                                    placeholder="Nhập vị trí..."
                                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                                />
                            )}

                            <div className="relative flex items-center gap-1 text-muted-foreground pt-1">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*,video/*"
                                    multiple
                                    hidden
                                    onChange={handleSelectFiles}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    title="Tải lên ảnh / video"
                                    className="p-1.5 rounded-full hover:bg-muted cursor-pointer"
                                >
                                    <Image className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    title="Tải lên GIF"
                                    className="p-1.5 rounded-full hover:bg-muted cursor-pointer text-[11px] font-bold"
                                >
                                    GIF
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowEmojiPicker((v) => !v)
                                    }
                                    title="Chọn biểu tượng cảm xúc"
                                    className="p-1.5 rounded-full hover:bg-muted cursor-pointer"
                                >
                                    <Smile className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowPoll((v) => !v)}
                                    title="Tạo bình chọn"
                                    className="p-1.5 rounded-full hover:bg-muted cursor-pointer"
                                >
                                    <BarChart2 className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowLocationInput((v) => !v)
                                    }
                                    title="Thêm vị trí"
                                    className="p-1.5 rounded-full hover:bg-muted cursor-pointer"
                                >
                                    <MapPin className="size-4" />
                                </button>
                            </div>

                            {showEmojiPicker && (
                                <div className="mt-2">
                                    <EmojiPicker
                                        theme={theme}
                                        height={340}
                                        width="100%"
                                        onEmojiClick={(emojiData) => {
                                            setContent(
                                                (prev) =>
                                                    prev + emojiData.emoji,
                                            );
                                            setShowEmojiPicker(false);
                                        }}
                                    />
                                </div>
                            )}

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

                    {extraThreads.map((item, idx) => (
                        <div key={idx} className="flex gap-3">
                            <Avatar className="size-7 shrink-0 ml-1">
                                <AvatarImage
                                    src={currentUser?.avatar_url}
                                    alt={myUsername}
                                />
                                <AvatarFallback className="uppercase text-[10px]">
                                    {myUsername.slice(0, 1)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 flex gap-2">
                                <textarea
                                    value={item}
                                    onChange={(e) => {
                                        const next = [...extraThreads];
                                        next[idx] = e.target.value;
                                        setExtraThreads(next);
                                    }}
                                    rows={2}
                                    placeholder="Viết tiếp vào Thread..."
                                    className="flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setExtraThreads((prev) =>
                                            prev.filter((_, i) => i !== idx),
                                        )
                                    }
                                    className="text-muted-foreground hover:text-foreground self-start cursor-pointer"
                                >
                                    <X className="size-4" />
                                </button>
                            </div>
                        </div>
                    ))}

                    <div className="flex items-center gap-3 pl-2">
                        <Avatar className="size-5 opacity-60">
                            <AvatarImage
                                src={currentUser?.avatar_url}
                                alt={myUsername}
                            />
                            <AvatarFallback className="uppercase text-[9px]">
                                {myUsername.slice(0, 1)}
                            </AvatarFallback>
                        </Avatar>
                        <button
                            type="button"
                            onClick={() =>
                                setExtraThreads((prev) => [...prev, ""])
                            }
                            className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                            Thêm vào Thread
                        </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                        <DropdownMenu>
                            <DropdownMenuTrigger className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer outline-none">
                                <SlidersHorizontal className="size-3.5" />
                                <span>{REPLY_OPTION_LABELS[replyOption]}</span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                {Object.entries(REPLY_OPTION_LABELS).map(
                                    ([key, label]) => (
                                        <DropdownMenuItem
                                            key={key}
                                            onClick={() => setReplyOption(key)}
                                        >
                                            {label}
                                        </DropdownMenuItem>
                                    ),
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                            type="submit"
                            disabled={isSubmitting || !hasContent}
                            className="rounded-xl px-5 cursor-pointer"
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
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
