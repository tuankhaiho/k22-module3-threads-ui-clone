import { useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import ReplyModal from "@/components/post/ReplyModal";
import { useAuthStore } from "@/stores/useAuthStore";
import Logo from "./components/Logo";
import Menu from "./components/Menu";
import Navigation from "./components/Navigation";
import LoginPanel from "./components/LoginPanel";

export default function DefaultLayout() {
    const user = useAuthStore((state) => state.user);
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [createOpen, setCreateOpen] = useState(false);

    const handleOpenCreate = () => {
        if (!user) {
            toast.info("Vui lòng đăng nhập để đăng bài");
            navigate("/login");
            return;
        }
        setCreateOpen(true);
    };

    return (
        <div className="min-h-dvh flex">
            <aside className="hidden md:flex fixed left-0 top-0 w-64 h-dvh flex-col justify-between bg-background px-4 py-5 z-30 border-r border-border-feed/60">
                <div className="flex flex-col min-h-0 flex-1">
                    <div className="flex items-center justify-between mb-6">
                        <Logo showText />
                        <Menu />
                    </div>

                    <div className="flex-1 overflow-y-auto pr-1">
                        <Navigation onOpenCreate={handleOpenCreate} />
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        type="button"
                        onClick={handleOpenCreate}
                        className="w-full h-11 rounded-full bg-foreground text-background hover:bg-foreground/90 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                        <Plus className="size-4" strokeWidth={2.5} />
                        <span>Thread mới</span>
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex justify-center gap-8 px-2 sm:px-4 pb-20 md:pb-8 md:pl-64">
                <main className="w-full max-w-148">
                    <Outlet />
                </main>
                {!user && <LoginPanel />}
            </div>

            <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border-feed bg-background/95 backdrop-blur px-2 py-1.5">
                <Navigation horizontal onOpenCreate={handleOpenCreate} />
            </nav>

            <ReplyModal
                open={createOpen}
                onOpenChange={setCreateOpen}
                mode="create"
                onSuccess={() =>
                    queryClient.invalidateQueries({ queryKey: ["posts"] })
                }
            />
        </div>
    );
}
