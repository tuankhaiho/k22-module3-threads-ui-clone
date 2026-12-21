import { Outlet } from "react-router";

export default function EmbedLayout() {
    return (
        <div className="min-h-screen w-full bg-white text-neutral-900 p-3 sm:p-4">
            <main className="w-full max-w-2xl mx-auto">
                <Outlet />
            </main>
        </div>
    );
}
