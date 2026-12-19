import { Outlet } from "react-router";
import { useAuthStore } from "@/stores/useAuthStore";
import Logo from "./components/Logo";
import Menu from "./components/Menu";
import Navigation from "./components/Navigation";
import LoginPanel from "./components/LoginPanel";

export default function DefaultLayout() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="min-h-dvh flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 w-19 h-dvh flex-col justify-between px-2 py-4 z-30">
        <Logo />
        <Navigation />
        <Menu />
      </aside>

      {/* Main content + LoginPanel */}
      <div className="flex-1 flex justify-center gap-8 px-2 sm:px-4 pb-20 md:pb-8 md:pl-20">
        <main className="w-full max-w-148">
          <Outlet />
        </main>
        {!user && <LoginPanel />}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border-feed bg-background/95 backdrop-blur px-2 py-1.5">
        <Navigation horizontal />
      </nav>
    </div>
  );
}
