import { useState } from "react";
import { useNavigate } from "react-router";
import { SignupForm } from "@/components/signup-form";
import { useAuthStore } from "~/lib/auth-store";

export default function SignupPage() {
    const signUp = useAuthStore((s) => s.signUp);
    const status = useAuthStore((s) => s.status);
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState<string | null>(null);

    const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        if (password.length < 8) {
            setError("비밀번호는 8자 이상이어야 합니다.");
            return;
        }

        if (password !== confirmPassword) {
            setError("비밀번호가 일치하지 않습니다.");
            return;
        }

        try {
            const { needsEmailConfirm } = await signUp(email, password);
            if (needsEmailConfirm) {
                navigate("/login", {
                    state: { message: "이메일을 확인하여 인증을 완료해 주세요." },
                });
            } else {
                navigate("/");
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="flex min-h-[calc(100svh-4rem)] items-center justify-center px-4">
            <SignupForm
                className="w-full max-w-sm"
                email={email}
                password={password}
                passwordConfirm={confirmPassword}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onPasswordConfirmChange={setConfirmPassword}
                onSubmit={handleSignup}
                loading={status === "loading"}
                error={error}
            />
        </div>
    );
}