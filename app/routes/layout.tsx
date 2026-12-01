import { useEffect } from "react";
import { Outlet, Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "~/lib/auth-store";
import { supabase } from "~/lib/supabase";
import { Button, buttonVariants } from "@/components/ui/button";

export async function clientLoader() {
    if (useAuthStore.getState().status === "loading") {
        const {
            data: { session },
        } = await supabase.auth.getSession();
        useAuthStore.getState().setSession(session);
    }
}

export function HydrateFallback() {
    return (
        <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
            로그인 세션 연결 중...
        </div>
    );
}

export function ErrorBoundary() {
    return (
        <div className="flex min-h-screen items-center justify-center text-sm text-destructive">
            오류가 발생했습니다.
        </div>
    );
}

export default function Layout() {
    const user = useAuthStore((s) => s.user);
    const githubSignIn = useAuthStore((s) => s.githubSignIn);
    const setSession = useAuthStore((s) => s.setSession);
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [setSession]);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="border-b border-border bg-card/80 backdrop-blur">
                <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
                    <Link to="/" className="font-heading text-lg font-semibold tracking-tight">
                        나의 뮤지컬
                    </Link>
                    <div className="flex items-center gap-2">
                        {user ? (
                            <Button
                                variant="outline"
                                onClick={async () => {
                                    await useAuthStore.getState().signOut();
                                    queryClient.clear();
                                    navigate("/");
                                }}
                            >
                                로그아웃
                            </Button>
                        ) : (
                            <>
                                <Link to="/login" className={buttonVariants()}>
                                    로그인
                                </Link>
                                <Link to="/signup" className={buttonVariants({ variant: "outline" })}>
                                    회원가입
                                </Link>
                                <Button
                                    variant="secondary"
                                    onClick={async () => {
                                        try {
                                            await githubSignIn();
                                        } catch (err: any) {
                                            alert(`GitHub 인증 실패: ${err.message}`);
                                        }
                                    }}
                                >
                                    GitHub 로그인
                                </Button>
                            </>
                        )}
                    </div>
                </nav>
            </header>

            <main className="mx-auto max-w-3xl px-4 py-6">
                <Outlet />
            </main>
        </div>
    );
}