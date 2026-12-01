import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { LoginForm } from "@/components/login-form";
import { useAuthStore } from "~/lib/auth-store";

export default function LoginPage() {
    const signIn = useAuthStore((s) => s.signIn);
    const status = useAuthStore((s) => s.status);
    const navigate = useNavigate();
    const location = useLocation();

    const notice =
        (location.state as { message?: string } | null)?.message ?? null;

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        try {
            await signIn(email, password);
            navigate("/");
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="flex min-h-[calc(100svh-4rem)] items-center justify-center px-4">
            <LoginForm
                className="w-full max-w-sm"
                email={email}
                password={password}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onSubmit={handleLogin}
                loading={status === "loading"}
                error={error}
                notice={notice}
            />
        </div>
    );
}