import { Heart } from "lucide-react";
import PostCollectionPage from "@/components/post/PostCollectionPage";

export default function Liked() {
    return (
        <PostCollectionPage
            type="liked"
            title="Đã thích"
            icon={Heart}
            emptyTitle="Chưa có bài viết đã thích"
            emptyDescription="Nhấn vào biểu tượng trái tim ở bài viết bạn yêu thích để lưu lại tại đây."
        />
    );
}
