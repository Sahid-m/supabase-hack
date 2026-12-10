"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export type Post = {
  id: number;
  user_id: string;
  author: string;
  content: string;
  image_path: string | null;
  created_at: string;
};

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
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-lg border p-4">
          <Input
            placeholder="Say something…"
            value={content}
            maxLength={500}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex items-center justify-between gap-3">
            <Input
              type="file"
              accept="image/*"
              className="max-w-xs"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <Button type="submit" disabled={busy || !content.trim()}>
              {busy ? "Posting…" : "Post"}
            </Button>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </form>
      ) : (
        <p className="rounded-lg border p-4 text-sm">
          <Link href="/auth/login" className="underline">Sign in</Link> to post. You can still watch the wall update live.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {posts.length === 0 && <li className="text-muted-foreground text-sm">No posts yet. Be the first.</li>}
        {posts.map((post) => (
          <li key={post.id} className="rounded-lg border p-4 flex flex-col gap-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{post.author}</span>
              <span>{new Date(post.created_at).toLocaleString()}</span>
            </div>
            <p>{post.content}</p>
            {post.image_path && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl(post.image_path)} alt="" className="max-h-80 rounded-md object-contain self-start" />
            )}
            {post.user_id === userId && (
              <Button variant="ghost" size="sm" className="self-end" onClick={() => remove(post)}>
                Delete
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
