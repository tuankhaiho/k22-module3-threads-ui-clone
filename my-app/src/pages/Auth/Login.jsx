import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { loginApi } from "@/config/api";
import { useAuthStore } from "@/stores/useAuthStore";

const loginSchema = z.object({
    login: z.string().trim().min(1, "Vui lòng nhập email hoặc tên người dùng"),
    password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export default function Login() {
    const location = useLocation();
    const navigate = useNavigate();
    const fetchUser = useAuthStore((state) => state.fetchUser);

    const isVerified = Boolean(location.state?.verified);
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(loginSchema),
        mode: "onBlur",
        defaultValues: {
            login: "",
            password: "",
        },
    });

    const onSubmit = async (values) => {
        setServerError("");

        try {
            const res = await loginApi({
                login: values.login,
                password: values.password,
            });

            const payload = res?.data ?? res;
            const accessToken = payload?.access_token;
            const refreshToken = payload?.refresh_token;

            if (accessToken) {
                localStorage.setItem("access_token", accessToken);
            }
            if (refreshToken) {
                localStorage.setItem("refresh_token", refreshToken);
            }

            await fetchUser();
            navigate("/", { replace: true });
        } catch (err) {
            const data = err.response?.data;
            const fieldErrors = data?.errors;

            if (fieldErrors) {
                if (fieldErrors.login?.[0]) {
                    setError("login", {
                        type: "server",
                        message: fieldErrors.login[0],
                    });
                }
                if (fieldErrors.password?.[0]) {
                    setError("password", {
                        type: "server",
                        message: fieldErrors.password[0],
                    });
                }
            }

            setServerError(
                data?.message ||
                    "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.",
            );
        }
    };

    return (
        <div className="w-full">
            <h1 className="text-base font-bold text-center mb-4">Đăng nhập</h1>

            {/* Thông báo xác minh email thành công (từ VerifyEmail) */}
            {isVerified && (
                <Alert className="mb-4 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="size-4" />
                    <AlertDescription>
                        Đã xác minh tài khoản thành công. Vui lòng đăng nhập.
                    </AlertDescription>
                </Alert>
            )}

            {/* Lỗi từ API */}
            {serverError && (
                <Alert variant="destructive" className="mb-4">
                    <AlertCircle className="size-4" />
                    <AlertDescription>{serverError}</AlertDescription>
                </Alert>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-2.5"
                noValidate
            >
                <div>
                    <Input
                        type="text"
                        placeholder="Email hoặc tên người dùng"
                        className="h-13 rounded-xl bg-muted/60 border-transparent focus-visible:border-border px-4 text-sm"
                        {...register("login")}
                    />
                    {errors.login && (
                        <p className="text-xs text-destructive mt-1 px-1">
                            {errors.login.message}
                        </p>
                    )}
                </div>

                <div>
                    <Input
                        type="password"
                        placeholder="Mật khẩu"
                        className="h-13 rounded-xl bg-muted/60 border-transparent focus-visible:border-border px-4 text-sm"
                        {...register("password")}
                    />
                    {errors.password && (
                        <p className="text-xs text-destructive mt-1 px-1">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                {/* Link Quên mật khẩu? dưới input mật khẩu */}
                <div className="flex justify-center pt-1 pb-1">
                    <Link
                        to="/forgot-password"
                        className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                    >
                        Quên mật khẩu?
                    </Link>
                </div>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-13 rounded-xl font-semibold text-sm cursor-pointer"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="size-4 animate-spin mr-2" />
                            Đang đăng nhập...
                        </>
                    ) : (
                        "Đăng nhập"
                    )}
                </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
                Bạn chưa có tài khoản?{" "}
                <Link
                    to="/register"
                    className="font-semibold text-foreground hover:underline"
                >
                    Đăng ký
                </Link>
            </p>
        </div>
    );
}
