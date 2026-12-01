import { useState } from "react";
import { useNavigate } from "react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import type { Route } from "./+types/list";
import { supabase } from "~/lib/supabase";
import { useAuthStore } from "~/lib/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Musical {
  id: number;
  user_id: string;
  title: string;
  created_at?: string;
}

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "나의 뮤지컬" },
    { name: "description", content: "관람했거나 보고 싶은 뮤지컬 리스트" },
  ];
}

export function HydrateFallback() {
  return <div className="text-sm text-muted-foreground">로그인 세션 연결 중...</div>;
}

export function ErrorBoundary() {
  return <div className="text-sm text-destructive">오류가 발생했습니다.</div>;
}

export default function List() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");

  const {
    data: musicals = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["musicals", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("musicals")
        .select("*")
        .eq("user_id", user!.id)
        .order("id", { ascending: false });

      if (error) throw new Error(error.message);
      return data as Musical[];
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 5,
  });

  const addMusicalMutation = useMutation({
    mutationFn: async (newTitle: string) => {
      const { error } = await supabase.from("musicals").insert({
        user_id: user!.id,
        title: newTitle.trim(),
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      setTitle("");
      queryClient.invalidateQueries({ queryKey: ["musicals", user?.id] });
    },
    onError: (err: any) => {
      alert(`등록 실패: ${err.message}`);
    },
  });

  const deleteMusicalMutation = useMutation({
    mutationFn: async (musicalId: number) => {
      const { error } = await supabase
        .from("musicals")
        .delete()
        .eq("id", musicalId);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["musicals", user?.id] });
    },
    onError: (err: any) => {
      alert(`삭제 실패: ${err.message}`);
    },
  });

  const handleAddSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || addMusicalMutation.isPending) return;
    addMusicalMutation.mutate(title);
  };

  if (!user) {
    return (
      <Card className="mx-auto mt-10 max-w-md">
        <CardHeader>
          <CardTitle>나의 뮤지컬 아카이브</CardTitle>
          <CardDescription>
            로그인하면 나만의 뮤지컬 리스트를 기록하고 관리할 수 있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button onClick={() => navigate("/login")}>로그인</Button>
          <Button variant="outline" onClick={() => navigate("/signup")}>
            회원가입
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-xl font-semibold">
          나의 뮤지컬 리스트
        </h1>
        <p className="text-xs text-muted-foreground">
          {user.email} · 총 {musicals.length}편
        </p>
      </div>

      <form onSubmit={handleAddSubmit} className="flex gap-2">
        <Input
          placeholder="뮤지컬 제목을 입력하세요 (예: 킹키부츠, 프랑켄슈타인)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={addMusicalMutation.isPending}
        />
        <Button
          type="submit"
          disabled={!title.trim() || addMusicalMutation.isPending}
        >
          {addMusicalMutation.isPending ? "추가 중..." : "추가"}
        </Button>
      </form>

      {isPending ? (
        <p className="text-xs text-muted-foreground">
          뮤지컬 목록을 불러오는 중...
        </p>
      ) : isError ? (
        <p className="text-xs text-destructive">
          에러 발생: {error.message}
        </p>
      ) : musicals.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            아직 등록된 뮤지컬이 없습니다. 위 입력창에서 작품을 추가해 보세요.
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {musicals.map((musical) => (
            <li key={musical.id}>
              <Card size="sm">
                <CardContent className="flex items-center justify-between gap-3">
                  <span className="truncate font-medium text-foreground">
                    {musical.title}
                  </span>
                  <Button
                    variant="destructive"
                    size="xs"
                    disabled={deleteMusicalMutation.isPending}
                    onClick={() => {
                      if (confirm(`'${musical.title}' 작품을 목록에서 삭제할까요?`)) {
                        deleteMusicalMutation.mutate(musical.id);
                      }
                    }}
                  >
                    삭제
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}