import { useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { forgotPasswordApi } from "@/config/api";

const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Vui lòng nhập email")
        .email("Email không đúng định dạng"),
});

export default function ForgotPassword() {
    const [serverError, setServerError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(forgotPasswordSchema),
        mode: "onBlur",
        defaultValues: { email: "" },
    });

    const onSubmit = async (values) => {
        setServerError("");
        setSuccessMessage("");

        try {
            await forgotPasswordApi(values.email);
            setSuccessMessage(
                "Liên kết đặt lại mật khẩu đã được gửi tới email của bạn.",
            );
            reset();
        } catch (err) {
            const data = err.response?.data;
            if (data?.errors?.email?.[0]) {
                setError("email", {
                    type: "server",
                    message: data.errors.email[0],
                });
            }
            setServerError(
                data?.message || "Không thể gửi yêu cầu. Vui lòng thử lại.",
            );
        }
    };

    return (
        <div className="w-full">
            <h1 className="text-base font-bold text-center mb-1">
                Quên mật khẩu
            </h1>
            <p className="text-xs text-muted-foreground text-center mb-4">
                Nhập email của bạn để nhận liên kết đặt lại mật khẩu.
            </p>

            {successMessage && (
                <Alert className="mb-4 border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300">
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
                        type="email"
                        placeholder="Email"
                        className="h-13 rounded-xl bg-muted/60 border-transparent focus-visible:border-border px-4 text-sm"
                        {...register("email")}
                    />
                    {errors.email && (
                        <p className="text-xs text-destructive mt-1 px-1">
                            {errors.email.message}
                        </p>
                    )}
                </div>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-13 rounded-xl font-semibold text-sm cursor-pointer"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="size-4 animate-spin mr-2" />
                            Đang gửi...
                        </>
                    ) : (
                        "Gửi liên kết đặt lại mật khẩu"
                    )}
                </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
                <Link
                    to="/login"
                    className="font-semibold text-foreground hover:underline"
                >
                    Quay lại đăng nhập
                </Link>
            </p>
        </div>
    );
}
