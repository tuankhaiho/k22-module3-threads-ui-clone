import { Bookmark } from "lucide-react";
import PostCollectionPage from "@/components/post/PostCollectionPage";

export default function Saved() {
    return (
        <PostCollectionPage
            type="saved"
            title="Đã lưu"
            icon={Bookmark}
            emptyTitle="Chưa có bài viết đã lưu"
            emptyDescription="Nhấn vào dấu ba chấm ở bài viết bất kỳ và chọn Lưu bài viết để xem lại sau."
        />
    );
}
