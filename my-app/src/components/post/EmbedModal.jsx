import copy from "copy-to-clipboard";
import { toast } from "sonner";
import { Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

export default function EmbedModal({ open, onOpenChange, post }) {
    if (!post) return null;

    const username = post.user?.username || "user";
    const embedSrc = `${window.location.origin}/${username}/post/${post.id}/embed`;
    const embedCode = `<iframe src="${embedSrc}" width="100%" height="300" frameborder="0" scrolling="no" allowtransparency="true"></iframe>`;

    const handleCopy = () => {
        copy(embedCode);
        toast.success("Đã sao chép mã nhúng");
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Mã nhúng bài viết</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="rounded-xl border border-border-feed overflow-hidden bg-muted/30">
                        <iframe
                            title={`Xem trước bài viết ${post.id}`}
                            src={embedSrc}
                            className="w-full h-56 border-0 bg-background"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            readOnly
                            value={embedCode}
                            className="flex-1 rounded-xl border bg-muted/40 px-3 py-2 text-xs font-mono text-muted-foreground outline-none"
                        />
                        <Button
                            type="button"
                            onClick={handleCopy}
                            className="rounded-xl shrink-0 cursor-pointer"
                        >
                            <Copy className="size-4 mr-1.5" />
                            Sao chép
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
