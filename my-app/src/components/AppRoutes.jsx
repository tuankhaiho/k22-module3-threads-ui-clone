import { Route, Routes } from "react-router";
import Home from "@/pages/Home";
import Login from "@/pages/Auth/Login";
import Register from "@/pages/Auth/Register";
import DefaultLayout from "@/layouts/DefaultLayout";
import AuthLayout from "@/layouts/AuthLayout";
import Search from "@/pages/Search";
import Activity from "@/pages/Activity";
import Profile from "@/pages/Profile";
import Saved from "@/pages/Saved";
import Liked from "@/pages/Liked";
import VerifyEmail from "@/pages/Auth/VerifyEmail";
import ForgotPassword from "@/pages/Auth/ForgotPassword";
import ResetPassword from "@/pages/Auth/ResetPassword";
import EmbedLayout from "@/layouts/EmbedLayout";
import Embed from "@/pages/Embed";

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<DefaultLayout />}>
                <Route index element={<Home />} />
                <Route path="search" element={<Search />} />
                <Route path="activity" element={<Activity />} />
                <Route path="profile" element={<Profile />} />
                <Route path="saved" element={<Saved />} />
                <Route path="liked" element={<Liked />} />
            </Route>

            <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
            </Route>

            <Route element={<EmbedLayout />}>
                <Route
                    path="/:username/post/:postId/embed"
                    element={<Embed />}
                />
            </Route>
        </Routes>
    );
}
