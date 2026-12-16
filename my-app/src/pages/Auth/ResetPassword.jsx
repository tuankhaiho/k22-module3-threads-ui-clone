import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { resetPasswordApi, validateResetTokenApi } from "@/config/api";

const resetPasswordSchema = z
    .object({
        password: z
            .string()
            .min(1, "Vui lòng nhập mật khẩu mới")
            .min(8, "Mật khẩu phải có tối thiểu 8 ký tự"),
        confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Mật khẩu xác nhận không khớp",
        path: ["confirmPassword"],
    });

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");
    const emailFromQuery = searchParams.get("email") || "";

    const [tokenStatus, setTokenStatus] = useState(
        token ? "loading" : "invalid",
    );
    const [resolvedEmail, setResolvedEmail] = useState(emailFromQuery);
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(resetPasswordSchema),
        mode: "onBlur",
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    useEffect(() => {
        if (!token) return;

        const checkToken = async () => {
            try {
                const res = await validateResetTokenApi(token);
                const emailFromApi = res?.email ?? res?.data?.email;
                if (emailFromApi) {
                    setResolvedEmail(emailFromApi);
                }
                setTokenStatus("valid");
            } catch {
                setTokenStatus("invalid");
            }
        };

        checkToken();
    }, [token]);

    const onSubmit = async (values) => {
        setServerError("");

        try {
            const payload = {
                token,
                password: values.password,
                password_confirmation: values.confirmPassword,
            };
            if (resolvedEmail) {
                payload.email = resolvedEmail;
            }

            await resetPasswordApi(payload);

            navigate("/login", {
                replace: true,
                state: {
                    message: "Tạo mật khẩu mới thành công, vui lòng đăng nhập",
                },
            });
        } catch (err) {
            const data = err.response?.data;
            if (data?.errors?.password?.[0]) {
                setError("password", {
                    type: "server",
                    message: data.errors.password[0],
                });
            }
            setServerError(
                data?.message || "Đặt lại mật khẩu thất bại. Vui lòng thử lại.",
            );
        }
    };

    if (tokenStatus === "loading") {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                    Đang kiểm tra liên kết...
                </p>
            </div>
        );
    }

    if (tokenStatus === "invalid") {
        return (
            <div className="w-full space-y-4">
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>
                        Liên kết đã hết hạn hoặc không hợp lệ
                    </AlertDescription>
                </Alert>

                <Link
                    to="/login"
                    className={buttonVariants({
                        className:
                            "w-full h-13 rounded-xl font-semibold text-sm",
                    })}
                >
                    Đi tới trang đăng nhập
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full">
            <h1 className="text-base font-bold text-center mb-4">
                Tạo mật khẩu mới
            </h1>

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
                        type="password"
                        placeholder="Mật khẩu mới (tối thiểu 8 ký tự)"
                        className="h-13 rounded-xl bg-muted/60 border-transparent focus-visible:border-border px-4 text-sm"
                        {...register("password")}
                    />
                    {errors.password && (
                        <p className="text-xs text-destructive mt-1 px-1">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                <div>
                    <Input
                        type="password"
                        placeholder="Xác nhận mật khẩu"
                        className="h-13 rounded-xl bg-muted/60 border-transparent focus-visible:border-border px-4 text-sm"
                        {...register("confirmPassword")}
                    />
                    {errors.confirmPassword && (
                        <p className="text-xs text-destructive mt-1 px-1">
                            {errors.confirmPassword.message}
                        </p>
                    )}
                </div>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-13 rounded-xl font-semibold text-sm mt-1 cursor-pointer"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="size-4 animate-spin mr-2" />
                            Đang lưu...
                        </>
                    ) : (
                        "Đặt lại mật khẩu"
                    )}
                </Button>
            </form>
        </div>
    );
}
