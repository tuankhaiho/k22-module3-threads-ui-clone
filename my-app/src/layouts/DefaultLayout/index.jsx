import { Outlet } from "react-router";
import Logo from "./components/Logo";
import Menu from "./components/Menu";
import Navigation from "./components/Navigation";

export default function DefaultLayout() {
  return (
    <div className="flex">
      <div className="fixed w-19 h-dvh flex flex-col justify-between px-2 py-4">
        <Logo />
        <Navigation />
        <Menu />
      </div>
      <div className="flex-1 mx-auto max-w-148">
        <Outlet />
      </div>
    </div>
  );
}
