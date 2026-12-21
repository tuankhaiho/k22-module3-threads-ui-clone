import { useNavigate } from "react-router";
import { LogIn, LogOut, Moon, Sun } from "lucide-react";
import { toast } from "sonner";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/stores/useAuthStore";
import { useThemeStore } from "@/stores/useThemeStore";

export default function Menu() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const { theme, toggleTheme } = useThemeStore();

    const handleLogout = () => {
        clearAuth();
        toast.success("Đã đăng xuất");
        navigate("/login");
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label="Mở menu tùy chọn"
                className="flex items-center justify-center rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer outline-none"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 196 196"
                    width="1em"
                    height="1em"
                    fill="currentColor"
                    className="h-5 w-5"
                >
                    <path
                        fill="currentColor"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeMiterlimit="10"
                        strokeWidth="23"
                        d="M162.12 67.76H14.31M104.59 133.29H14.31"
                    ></path>
                </svg>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={toggleTheme}>
                    {theme === "dark" ? (
                        <>
                            <Sun className="size-4 mr-2" />
                            Giao diện sáng
                        </>
                    ) : (
                        <>
                            <Moon className="size-4 mr-2" />
                            Giao diện tối
                        </>
                    )}
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {user ? (
                    <DropdownMenuItem
                        onClick={handleLogout}
                        className="text-destructive focus:text-destructive"
                    >
                        <LogOut className="size-4 mr-2" />
                        Đăng xuất
                    </DropdownMenuItem>
                ) : (
                    <DropdownMenuItem onClick={() => navigate("/login")}>
                        <LogIn className="size-4 mr-2" />
                        Đăng nhập
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
