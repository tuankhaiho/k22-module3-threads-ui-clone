import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { AlertCircle, Loader2 } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { verifyEmailApi } from "@/config/api";

export default function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get("token");

    const [status, setStatus] = useState(token ? "loading" : "error");
    const hasRequestedRef = useRef(false);

    useEffect(() => {
        if (!token || hasRequestedRef.current) return;
        hasRequestedRef.current = true;

        const verify = async () => {
            try {
                await verifyEmailApi(token);
                navigate("/login", {
                    replace: true,
                    state: { verified: true },
                });
            } catch {
                setStatus("error");
            }
        };

        verify();
    }, [token, navigate]);

    if (status === "loading") {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                    Đang xác minh...
                </p>
            </div>
        );
    }

    return (
        <div className="w-full space-y-4">
            <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>
                    Liên kết đã hết hạn hoặc không hợp lệ.
                </AlertDescription>
            </Alert>

            <Link
                to="/login"
                className={buttonVariants({
                    className: "w-full h-13 rounded-xl font-semibold text-sm",
                })}
            >
                Đi tới trang đăng nhập
            </Link>
        </div>
    );
}
