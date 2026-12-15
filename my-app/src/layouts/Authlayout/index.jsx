import { Outlet } from "react-router";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/useThemeStore";

export default function AuthLayout() {
    const { theme, toggleTheme } = useThemeStore();

    return (
        <div className="min-h-screen flex flex-col justify-between bg-background text-foreground px-4 py-6">
            <div className="flex justify-end">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleTheme}
                    aria-label="Đổi giao diện sáng/tối"
                >
                    {theme === "dark" ? (
                        <Sun className="size-4" />
                    ) : (
                        <Moon className="size-4" />
                    )}
                </Button>
            </div>

            <main className="flex-1 flex items-center justify-center py-8">
                <div className="w-full max-w-[370px]">
                    <Outlet />
                </div>
            </main>

            <footer className="text-center text-xs text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                <span>© 2026</span>
                <a href="#" className="hover:underline">
                    Điều khoản
                </a>
                <a href="#" className="hover:underline">
                    Chính sách quyền riêng tư
                </a>
                <a href="#" className="hover:underline">
                    Báo cáo sự cố
                </a>
            </footer>
        </div>
    );
}
