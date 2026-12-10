"use client";

import { Button } from "@/components/ui/button";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { ImagePlus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export type Post = {
  id: number;
  user_id: string;
  author: string;
  author_name: string | null;
  avatar_url: string | null;
  content: string;
  image_path: string | null;
  created_at: string;
};

function timeAgo(date: string) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(date).toLocaleDateString();
}

export function Wall({ initialPosts, userId }: { initialPosts: Post[]; userId: string | null }) {
  const supabase = useMemo(() => createClient(), []);
  const [posts, setPosts] = useState(initialPosts);
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const channel = supabase
      .channel("posts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "posts" }, ({ new: post }) =>
        setPosts((prev) => (prev.some((p) => p.id === post.id) ? prev : [post as Post, ...prev])),
      )
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "posts" }, ({ old }) =>
        setPosts((prev) => prev.filter((p) => p.id !== old.id)),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const imageUrl = (path: string) => supabase.storage.from("wall").getPublicUrl(path).data.publicUrl;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !content.trim()) return;
    setBusy(true);
    setError(null);
    try {
      let image_path: string | null = null;
      if (file) {
        image_path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const { error } = await supabase.storage.from("wall").upload(image_path, file);
        if (error) throw error;
      }
      const { data, error } = await supabase
        .from("posts")
        .insert({ content: content.trim(), image_path })
        .select()
        .single();
      if (error) throw error;
      setPosts((prev) => (prev.some((p) => p.id === data.id) ? prev : [data as Post, ...prev]));
      setContent("");
      setFile(null);
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function remove(post: Post) {
    const { error } = await supabase.from("posts").delete().eq("id", post.id);
    if (error) return setError(error.message);
    if (post.image_path) await supabase.storage.from("wall").remove([post.image_path]);
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
  }

  return (
    <div className="flex flex-col gap-6">
      {userId ? (
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
          <Input
            placeholder="Say something to everyone…"
            value={content}
            maxLength={500}
            onChange={(e) => setContent(e.target.value)}
            className="h-11"
          />
          <div className="flex items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ImagePlus className="size-4" />
              <span className="max-w-48 truncate">{file ? file.name : "Add image"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <Button type="submit" disabled={busy || !content.trim()}>
              {busy ? "Posting…" : "Post"}
            </Button>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </form>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">Sign in to post. You can still watch the wall update live.</p>
          <GoogleSignInButton />
        </div>
      )}
      <ul className="flex flex-col gap-3">
        {posts.length === 0 && (
          <li className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            No posts yet. Be the first.
          </li>
        )}
        {posts.map((post) => (
          <li key={post.id} className="group flex gap-3 rounded-xl border bg-card p-4 animate-in fade-in slide-in-from-top-2">
            {post.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.avatar_url} alt="" referrerPolicy="no-referrer" className="size-10 shrink-0 rounded-full" />
            ) : (
              <div className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-500/15 font-semibold text-emerald-600">
                {(post.author_name ?? post.author)[0]?.toUpperCase()}
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate font-semibold">{post.author_name ?? post.author}</span>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <span>{timeAgo(post.created_at)}</span>
                  {post.user_id === userId && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 opacity-60 hover:opacity-100"
                      onClick={() => remove(post)}
                      aria-label="Delete post"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </div>
              <p className="whitespace-pre-wrap break-words">{post.content}</p>
              {post.image_path && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl(post.image_path)} alt="" className="max-h-96 self-start rounded-lg border object-contain" />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
