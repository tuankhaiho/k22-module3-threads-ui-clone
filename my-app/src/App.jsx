import { useEffect } from "react";
import { Toaster } from "sonner";
import AppRoutes from "@/components/AppRoutes";
import { useThemeStore } from "@/stores/useThemeStore";
import { useAuthStore } from "@/stores/useAuthStore";

function App() {
  const initTheme = useThemeStore((state) => state.initTheme);
  const fetchUser = useAuthStore((state) => state.fetchUser);

  useEffect(() => {
    initTheme();
    fetchUser();
  }, [initTheme, fetchUser]);

  return (
    <>
      <AppRoutes />
      <Toaster position="bottom-center" />
    </>
  );
}

export default App;
