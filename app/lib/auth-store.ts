import { create } from "zustand";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthState {
    session: Session | null;
    user: User | null;
    status: AuthStatus;
    setSession: (session: Session | null) => void;
    signUp: (email: string, password: string) => Promise<{ needsEmailConfirm: boolean }>;
    signIn: (email: string, password: string) => Promise<void>;
    githubSignIn: () => Promise<void>;
    signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    session: null,
    user: null,
    status: "loading",

    setSession: (session) =>
        set({
            session,
            user: session?.user ?? null,
            status: session ? "authenticated" : "unauthenticated",
        }),

    signUp: async (email, password) => {
        set({ status: "loading" });
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            set({ status: "unauthenticated" });
            throw new Error(error.message);
        }

        if (!data.session) {
            set({
                session: null,
                user: null,
                status: "unauthenticated",
            });
            return { needsEmailConfirm: true };
        }

        set({
            session: data.session,
            user: data.user,
            status: "authenticated",
        });
        return { needsEmailConfirm: false };
    },

    signIn: async (email, password) => {
        set({ status: "loading" });
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            set({ status: "unauthenticated" });
            throw new Error(error.message);
        }

        set({
            session: data.session,
            user: data.session?.user ?? null,
            status: "authenticated",
        });
    },

    githubSignIn: async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: "github",
            options: {
                redirectTo: `${window.location.origin}/`,
            },
        });

        if (error) {
            throw new Error(error.message);
        }
    },

    signOut: async () => {
        await supabase.auth.signOut();
        set({
            session: null,
            user: null,
            status: "unauthenticated",
        });
    },
}));