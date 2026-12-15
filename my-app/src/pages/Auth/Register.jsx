import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { registerApi, validateEmailApi } from "@/config/api";

const registerSchema = z
    .object({
        displayName: z.string().trim().min(1, "Vui lòng nhập tên hiển thị"),
        email: z
            .string()
            .trim()
            .min(1, "Vui lòng nhập email")
            .email("Email không đúng định dạng"),
        password: z
            .string()
            .min(1, "Vui lòng nhập mật khẩu")
            .min(8, "Mật khẩu phải có tối thiểu 8 ký tự"),
        confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Mật khẩu xác nhận không khớp",
        path: ["confirmPassword"],
    });

export default function Register() {
    const [serverError, setServerError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isCheckingEmail, setIsCheckingEmail] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        setError,
        clearErrors,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(registerSchema),
        mode: "onBlur",
        defaultValues: {
            displayName: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const emailValue = watch("email");

    useEffect(() => {
        const trimmed = emailValue?.trim();
        const isValidFormat = z.string().email().safeParse(trimmed).success;

        if (!trimmed || !isValidFormat) {
            setIsCheckingEmail(false);
            return;
        }

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            setIsCheckingEmail(true);
            try {
                const res = await validateEmailApi(trimmed, controller.signal);
                if (res?.available === false || res?.valid === false) {
                    setError("email", {
                        type: "server",
                        message: res?.message || "Email này đã được sử dụng",
                    });
                } else {
                    clearErrors("email");
                }
            } catch (err) {
                if (err.name === "CanceledError" || err.code === "ERR_CANCELED")
                    return;
                const msg =
                    err.response?.data?.errors?.email?.[0] ||
                    err.response?.data?.message ||
                    "Email không hợp lệ hoặc đã được sử dụng";
                setError("email", { type: "server", message: msg });
            } finally {
                setIsCheckingEmail(false);
            }
        }, 700);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [emailValue, setError, clearErrors]);

    const onSubmit = async (values) => {
        setServerError("");
        setSuccessMessage("");

        try {
            await registerApi({
                username: values.displayName,
                email: values.email,
                password: values.password,
                password_confirmation: values.confirmPassword,
            });

            setSuccessMessage(
                "Chúng tôi đã gửi một liên kết xác thực tới email của bạn. Vui lòng kiểm tra email để xác thực tài khoản.",
            );
            reset();
        } catch (err) {
            const data = err.response?.data;
            const fieldErrors = data?.errors;

            if (fieldErrors) {
                if (fieldErrors.username?.[0]) {
                    setError("displayName", {
                        type: "server",
                        message: fieldErrors.username[0],
                    });
                }
                if (fieldErrors.email?.[0]) {
                    setError("email", {
                        type: "server",
                        message: fieldErrors.email[0],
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
                data?.message || "Đăng ký thất bại. Vui lòng thử lại.",
            );
        }
    };

    return (
        <div className="w-full">
            <h1 className="text-base font-bold text-center mb-4">
                Tạo tài khoản mới
            </h1>

            {successMessage && (
                <Alert className="mb-4 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="size-4" />
                    <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
            )}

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
                        placeholder="Tên hiển thị"
                        className="h-13 rounded-xl bg-muted/60 border-transparent focus-visible:border-border px-4 text-sm"
                        {...register("displayName")}
                    />
                    {errors.displayName && (
                        <p className="text-xs text-destructive mt-1 px-1">
                            {errors.displayName.message}
                        </p>
                    )}
                </div>

                <div>
                    <div className="relative">
                        <Input
                            type="email"
                            placeholder="Email"
                            className="h-13 rounded-xl bg-muted/60 border-transparent focus-visible:border-border px-4 pr-10 text-sm"
                            {...register("email")}
                        />
                        {isCheckingEmail && (
                            <Loader2 className="size-4 animate-spin text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2" />
                        )}
                    </div>
                    {errors.email && (
                        <p className="text-xs text-destructive mt-1 px-1">
                            {errors.email.message}
                        </p>
                    )}
                </div>

                <div>
                    <Input
                        type="password"
                        placeholder="Mật khẩu (tối thiểu 8 ký tự)"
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
                    disabled={isSubmitting || isCheckingEmail}
                    className="w-full h-13 rounded-xl font-semibold text-sm mt-1 cursor-pointer"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="size-4 animate-spin mr-2" />
                            Đang đăng ký...
                        </>
                    ) : (
                        "Đăng ký"
                    )}
                </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
                Đã có tài khoản?{" "}
                <Link
                    to="/login"
                    className="font-semibold text-foreground hover:underline"
                >
                    Đăng nhập
                </Link>
            </p>
        </div>
    );
}
