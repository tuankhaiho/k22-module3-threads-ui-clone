import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";

export default function LoginPanel() {
    return (
        <aside className="hidden lg:block w-80 shrink-0 pt-15">
            <div className="sticky top-6 rounded-2xl border border-border-feed bg-card p-6 text-center space-y-3 shadow-xs">
                <h2 className="text-base font-bold">Đăng nhập để xem thêm</h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                    Tham gia cuộc trò chuyện để thích, bình luận và đăng lại bài
                    viết.
                </p>
                <Link
                    to="/login"
                    className={buttonVariants({
                        className:
                            "w-full h-11 rounded-xl font-semibold text-sm",
                    })}
                >
                    Đăng nhập
                </Link>
            </div>
        </aside>
    );
}
