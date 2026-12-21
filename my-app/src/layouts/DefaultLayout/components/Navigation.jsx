import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { Bookmark, Heart, Home, Lock, Search, Send, User } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import NavigationItem from "./NavigationItem";

const mobileItems = [
    {
        path: "/",
        icon: (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                aria-label="Trang chủ"
                className="h-6 w-6"
                viewBox="0 0 26 26"
                fill="currentColor"
            >
                <path
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                    d="M2.25 12.886v7.864a2 2 0 0 0 2 2h5a.5.5 0 0 0 .5-.5V16.5a3.25 3.25 0 0 1 6.5 0v5.75a.5.5 0 0 0 .5.5h5a2 2 0 0 0 2-2v-7.864a5 5 0 0 0-1.855-3.887l-5.75-4.654a5 5 0 0 0-6.29 0L4.105 9a5 5 0 0 0-1.855 3.887Z"
                ></path>
            </svg>
        ),
    },
    {
        path: "/search",
        icon: <Search className="size-6" />,
    },
    {
        icon: (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                aria-label="Tạo bài viết"
                className="h-6 w-6"
                viewBox="0 0 12 12"
                fill="currentColor"
            >
                <path
                    fill="currentColor"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.5"
                    d="M6 2v8m4-4H2"
                ></path>
            </svg>
        ),
    },
    {
        path: "/activity",
        icon: <Heart className="size-6" />,
    },
    {
        path: "/profile",
        icon: <User className="size-6" />,
    },
];

function InsightsIcon({ className = "size-5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <path d="M8 16v-3" />
            <path d="M12 16V8" />
            <path d="M16 16v-5" />
        </svg>
    );
}

function GhostFeedIcon({ className = "size-4.5" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <circle cx="12" cy="12" r="9" strokeDasharray="3.2 2.6" />
            <circle
                cx="9.5"
                cy="10.5"
                r="0.8"
                fill="currentColor"
                stroke="none"
            />
            <circle
                cx="14.5"
                cy="10.5"
                r="0.8"
                fill="currentColor"
                stroke="none"
            />
            <path d="M9.5 14c.8.8 1.6 1.1 2.5 1.1s1.7-.3 2.5-1.1" />
        </svg>
    );
}

const OTHER_FEED_OPTIONS = [
    { key: "following", label: "Đang theo dõi" },
    { key: "saved", label: "Đã lưu" },
    { key: "liked", label: "Đã thích" },
    { key: "ghost", label: "Bài viết tự hủy" },
    { key: "archived", label: "Lưu trữ" },
];

export default function Navigation({ horizontal = false, onOpenCreate }) {
    const { pathname } = useLocation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const currentTab = searchParams.get("tab") || "for_you";

    const [editOpen, setEditOpen] = useState(false);
    const [visibleFeeds, setVisibleFeeds] = useState(() =>
        OTHER_FEED_OPTIONS.map((item) => item.key),
    );

    if (horizontal) {
        return (
            <ul className="flex flex-row items-center justify-around w-full">
                {mobileItems.map((item, index) => (
                    <li key={index}>
                        <NavigationItem
                            path={item.path}
                            onClick={!item.path ? onOpenCreate : undefined}
                        >
                            {item.icon}
                        </NavigationItem>
                    </li>
                ))}
            </ul>
        );
    }

    const primaryItems = [
        {
            key: "for_you",
            label: "Dành cho bạn",
            active: pathname === "/" && currentTab === "for_you",
            icon: (isActive) => (
                <Home
                    className="size-5"
                    fill={isActive ? "currentColor" : "none"}
                    strokeWidth={isActive ? 2 : 1.9}
                />
            ),
            onClick: () => navigate("/"),
        },
        {
            key: "search",
            label: "Tìm kiếm",
            active: pathname === "/search",
            icon: () => <Search className="size-5" strokeWidth={1.9} />,
            onClick: () => navigate("/search"),
        },
        {
            key: "messages",
            label: "Tin nhắn",
            active: false,
            icon: () => <Send className="size-5" strokeWidth={1.9} />,
            onClick: () =>
                toast.info("Tính năng Tin nhắn đang được phát triển"),
        },
        {
            key: "activity",
            label: "Hoạt động",
            active: pathname === "/activity",
            icon: (isActive) => (
                <Heart
                    className="size-5"
                    fill={isActive ? "currentColor" : "none"}
                    strokeWidth={1.9}
                />
            ),
            onClick: () => navigate("/activity"),
        },
        {
            key: "profile",
            label: "Trang cá nhân",
            active: pathname === "/profile",
            icon: () => <User className="size-5" strokeWidth={1.9} />,
            onClick: () => navigate("/profile"),
        },
        {
            key: "insights",
            label: "Thông tin chi tiết",
            active: false,
            icon: () => <InsightsIcon className="size-5" />,
            onClick: () =>
                toast.info("Tính năng Thông tin chi tiết đang được phát triển"),
        },
    ];

    const otherFeeds = [
        {
            key: "following",
            label: "Đang theo dõi",
            active: pathname === "/" && currentTab === "following",
            onClick: () => navigate("/?tab=following"),
        },
        {
            key: "saved",
            label: "Đã lưu",
            active: pathname === "/saved",
            leftIcon: (
                <Bookmark
                    className="size-4.5"
                    fill={pathname === "/saved" ? "currentColor" : "none"}
                    strokeWidth={1.9}
                />
            ),
            onClick: () => navigate("/saved"),
        },
        {
            key: "liked",
            label: "Đã thích",
            active: pathname === "/liked",
            leftIcon: (
                <Heart
                    className="size-4.5"
                    fill={pathname === "/liked" ? "currentColor" : "none"}
                    strokeWidth={1.9}
                />
            ),
            onClick: () => navigate("/liked"),
        },
        {
            key: "ghost",
            label: "Bài viết tự hủy",
            active: pathname === "/" && currentTab === "ghost",
            rightIcon: <GhostFeedIcon className="size-5 text-foreground" />,
            onClick: () => navigate("/?tab=ghost"),
        },
        {
            key: "archived",
            label: "Lưu trữ",
            active: false,
            leftIcon: <Lock className="size-4.5" strokeWidth={1.9} />,
            onClick: () => toast.info("Tính năng Lưu trữ đang được phát triển"),
        },
    ].filter((item) => visibleFeeds.includes(item.key));

    const toggleFeedVisibility = (key) => {
        setVisibleFeeds((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
        );
    };

    return (
        <>
            <div className="space-y-6">
                <ul className="space-y-1">
                    {primaryItems.map((item) => (
                        <li key={item.key}>
                            <button
                                type="button"
                                onClick={item.onClick}
                                className={`w-full flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-[15px] transition-colors cursor-pointer ${
                                    item.active
                                        ? "bg-muted font-semibold text-foreground"
                                        : "text-foreground/85 hover:bg-muted/60 font-normal"
                                }`}
                            >
                                <span className="shrink-0">
                                    {item.icon(item.active)}
                                </span>
                                <span className="truncate">{item.label}</span>
                            </button>
                        </li>
                    ))}
                </ul>

                <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-3 pb-1">
                        <span className="text-xs font-medium text-muted-foreground">
                            Bảng feed khác
                        </span>
                        <button
                            type="button"
                            onClick={() => setEditOpen(true)}
                            className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                            Chỉnh sửa
                        </button>
                    </div>

                    <ul className="space-y-1">
                        {otherFeeds.map((item) => (
                            <li key={item.key}>
                                <button
                                    type="button"
                                    onClick={item.onClick}
                                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-[14px] transition-colors cursor-pointer ${
                                        item.active
                                            ? "bg-muted font-semibold text-foreground"
                                            : "text-foreground/85 hover:bg-muted/60"
                                    }`}
                                >
                                    <span className="flex items-center gap-3 min-w-0">
                                        {item.leftIcon && (
                                            <span className="shrink-0">
                                                {item.leftIcon}
                                            </span>
                                        )}
                                        <span className="truncate">
                                            {item.label}
                                        </span>
                                    </span>
                                    {item.rightIcon && (
                                        <span className="shrink-0 ml-2">
                                            {item.rightIcon}
                                        </span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="sm:max-w-xs">
                    <DialogHeader>
                        <DialogTitle>Chỉnh sửa bảng feed khác</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2 py-1">
                        {OTHER_FEED_OPTIONS.map((item) => (
                            <label
                                key={item.key}
                                className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm cursor-pointer hover:bg-muted/40"
                            >
                                <span>{item.label}</span>
                                <input
                                    type="checkbox"
                                    checked={visibleFeeds.includes(item.key)}
                                    onChange={() =>
                                        toggleFeedVisibility(item.key)
                                    }
                                />
                            </label>
                        ))}
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            onClick={() => setEditOpen(false)}
                            className="w-full rounded-xl cursor-pointer"
                        >
                            Xong
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
