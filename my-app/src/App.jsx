import { useEffect } from "react";
import AppRoutes from "@/components/AppRoutes";
import { useThemeStore } from "@/stores/useThemeStore";
import { useAuthStore } from "./stores/useAuthStore";

function App() {
    const initTheme = useThemeStore((state) => state.initTheme);
    const fetchUser = useAuthStore((state) => state.fetchUser);
    useEffect(() => {
        initTheme();
    }, [initTheme,fetchUser]);

    return <AppRoutes />;
}

export default App;
