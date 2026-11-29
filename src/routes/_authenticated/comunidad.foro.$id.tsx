import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Flag, Heart, Reply } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, MediaImage } from "@/lib/media";
import { useMe } from "@/lib/data";
import { formatDate } from "@/lib/challenges";

export const Route = createFileRoute("/_authenticated/comunidad/foro/$id")({
  head: () => ({
    meta: [
      { title: "Conversación — ICESI VIVO" },
      {
        name: "description",
        content: "Conversación de la comunidad ICESI VIVO.",
      },
    ],
  }),
  component: PostPage,
});

function PostPage() {
  const { id } = Route.useParams();
  const { data: me } = useMe();
  const qc = useQueryClient();

  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const {
    data: post,
    isLoading: postLoading,
    error: postError,
  } = useQuery({
    queryKey: ["post", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("forum_posts")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      console.log("Publicación individual:", data);
      console.log("Error publicación individual:", error);

      if (error) throw error;

      return data;
    },
  });

  const {
    data: comments,
    isLoading: commentsLoading,
    error: commentsError,
  } = useQuery({
    queryKey: ["post-comments", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("forum_comments")
        .select("*")
        .eq("post_id", id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      return data ?? [];
    },
  });

  const { data: profile, error: profileError } = useQuery({
    queryKey: ["post-profile", post?.user_id],
    enabled: !!post?.user_id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, display_name, avatar_url")
        .eq("id", post!.user_id)
        .maybeSingle();

      if (error) throw error;

      return data;
    },
  });

  const { data: postLikes, error: likesError } = useQuery({
    queryKey: ["post-likes", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("forum_likes")
        .select("user_id")
        .eq("post_id", id);

      if (error) throw error;

      return data ?? [];
    },
  });

  const { data: commentProfiles } = useQuery({
    queryKey: ["comment-profiles", comments?.map((c) => c.user_id)],
    enabled: !!comments?.length,
    queryFn: async () => {
      const userIds = [...new Set(comments?.map((c) => c.user_id) ?? [])];

      if (!userIds.length) return [];

      const { data, error } = await supabase
        .from("profiles")
        .select("id, display_name, avatar_url")
        .in("id", userIds);

      if (error) throw error;

      return data ?? [];
    },
  });

  async function send(e: React.FormEvent) {
    e.preventDefault();

    if (!me) {
      toast.error("Debes iniciar sesión para comentar.");
      return;
    }

    if (!body.trim()) {
      toast.error("Escribe un comentario antes de enviar.");
      return;
    }

    setBusy(true);

    try {
      const { error } = await supabase.from("forum_comments").insert({
        post_id: id,
        user_id: me.user.id,
        body: body.trim(),
        parent_id: replyTo,
      });

      if (error) throw error;

      toast.success("Comentario publicado");

      setBody("");
      setReplyTo(null);

      await qc.invalidateQueries({
        queryKey: ["post-comments", id],
      });

      await qc.invalidateQueries({
        queryKey: ["forum-comment-counts"],
      });
    } catch (err) {
      console.error("Error al comentar:", err);

      toast.error(err instanceof Error ? err.message : "No se pudo publicar el comentario.");
    } finally {
      setBusy(false);
    }
  }

  async function report(type: "post" | "comment", target: string) {
    if (!me) {
      toast.error("Debes iniciar sesión para reportar.");
      return;
    }

    const { error } = await supabase.from("reports").insert({
      user_id: me.user.id,
      target_type: type,
      target_id: target,
      reason: "Contenido inapropiado",
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Reporte enviado. Gracias por cuidar la comunidad.");
  }

  async function like() {
    if (!me || !post) {
      toast.error("Debes iniciar sesión para dar me gusta.");
      return;
    }

    const liked = postLikes?.some((l) => l.user_id === me.user.id);

    if (liked) {
      const { error } = await supabase
        .from("forum_likes")
        .delete()
        .eq("post_id", id)
        .eq("user_id", me.user.id);

      if (error) {
        toast.error(error.message);
        return;
      }
    } else {
      const { error } = await supabase.from("forum_likes").insert({
        post_id: id,
        user_id: me.user.id,
      });

      if (error) {
        toast.error(error.message);
        return;
      }
    }

    await qc.invalidateQueries({
      queryKey: ["post-likes", id],
    });

    await qc.invalidateQueries({
      queryKey: ["forum-likes"],
    });
  }

  if (postLoading) {
    return <div className="h-64 animate-pulse rounded-4xl bg-muted" />;
  }

  if (postError) {
    return (
      <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
        Error al cargar la publicación: {postError.message}
      </p>
    );
  }

  if (!post) {
    return <p>Esta publicación no existe o no está disponible.</p>;
  }

  const roots = comments?.filter((c) => !c.parent_id) ?? [];

  const liked = !!postLikes?.some((l) => l.user_id === me?.user.id);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        to="/comunidad"
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Comunidad
      </Link>

      {profileError && (
        <p className="text-sm text-destructive">
          No se pudo cargar el perfil: {profileError.message}
        </p>
      )}

      {likesError && (
        <p className="text-sm text-destructive">
          No se pudieron cargar los likes: {likesError.message}
        </p>
      )}

      <article className="rounded-4xl bg-card p-6 shadow-card">
        <div className="flex items-center gap-2">
          <Avatar path={profile?.avatar_url} name={profile?.display_name ?? "Usuario"} />

          <div className="flex-1">
            <p className="font-semibold">{profile?.display_name ?? "Usuario"}</p>
            <p className="text-xs text-muted-foreground">{formatDate(post.created_at)}</p>
          </div>

          <button
            type="button"
            onClick={() => report("post", post.id)}
            aria-label="Reportar publicación"
            className="text-muted-foreground"
          >
            <Flag className="h-4 w-4" />
          </button>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold">{post.title}</h1>

        <p className="mt-2 whitespace-pre-wrap">{post.body}</p>

        {post.image_url && (
          <MediaImage path={post.image_url} alt={post.title} className="mt-4 w-full rounded-3xl" />
        )}

        <button
          type="button"
          onClick={like}
          className={`mt-4 flex items-center gap-1 text-sm font-semibold ${
            liked ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
          {postLikes?.length ?? 0} Me gusta
        </button>
      </article>

      <section className="space-y-3">
        <h2 className="font-extrabold">Comentarios ({comments?.length ?? 0})</h2>

        {commentsLoading && (
          <p className="text-sm text-muted-foreground">Cargando comentarios...</p>
        )}

        {commentsError && (
          <p className="text-sm text-destructive">
            No se pudieron cargar los comentarios: {commentsError.message}
          </p>
        )}

        {!commentsLoading && roots.length === 0 && (
          <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground">
            Todavía no hay comentarios. ¡Sé el primero en participar!
          </p>
        )}

        {roots.map((c) => {
          const commentProfile = commentProfiles?.find((p) => p.id === c.user_id);

          return (
            <div key={c.id} className="space-y-2">
              <Comment
                c={{
                  ...c,
                  profiles: commentProfile ?? null,
                }}
                onReply={() => setReplyTo(c.id)}
                onReport={() => report("comment", c.id)}
              />

              <div className="ml-8 space-y-2 border-l-2 border-violet/30 pl-3">
                {comments
                  ?.filter((r) => r.parent_id === c.id)
                  .map((r) => {
                    const replyProfile = commentProfiles?.find((p) => p.id === r.user_id);

                    return (
                      <Comment
                        key={r.id}
                        c={{
                          ...r,
                          profiles: replyProfile ?? null,
                        }}
                        onReport={() => report("comment", r.id)}
                      />
                    );
                  })}
              </div>
            </div>
          );
        })}
      </section>

      <form
        onSubmit={send}
        className="sticky bottom-24 space-y-2 rounded-4xl bg-card p-4 shadow-card md:bottom-4"
      >
        {replyTo && (
          <p className="text-xs text-muted-foreground">
            Respondiendo a un comentario ·{" "}
            <button type="button" className="text-primary" onClick={() => setReplyTo(null)}>
              cancelar
            </button>
          </p>
        )}

        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Escribe tu comentario"
          rows={2}
          className="rounded-2xl"
        />

        <Button type="submit" variant="lime" className="w-full" disabled={busy}>
          {busy ? "Enviando..." : "Comentar"}
        </Button>
      </form>
    </div>
  );
}

/* ---------------- Comment ---------------- */

function Comment({
  c,
  onReply,
  onReport,
}: {
  c: {
    id: string;
    body: string;
    created_at: string;
    profiles: {
      display_name: string;
      avatar_url: string | null;
    } | null;
  };
  onReply?: () => void;
  onReport: () => void;
}) {
  return (
    <div className="flex gap-2">
      <Avatar
        path={c.profiles?.avatar_url}
        name={c.profiles?.display_name ?? "Usuario"}
        className="h-8 w-8 text-xs"
      />

      <div className="flex-1 rounded-3xl bg-card px-4 py-3 shadow-card">
        <p className="text-sm">
          <span className="font-semibold">{c.profiles?.display_name ?? "Usuario"}</span>{" "}
          <span className="text-xs text-muted-foreground">{formatDate(c.created_at)}</span>
        </p>

        <p className="whitespace-pre-wrap text-sm">{c.body}</p>

        <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
          {onReply && (
            <button type="button" onClick={onReply} className="flex items-center gap-1">
              <Reply className="h-3 w-3" />
              Responder
            </button>
          )}

          <button type="button" onClick={onReport} className="flex items-center gap-1">
            <Flag className="h-3 w-3" />
            Reportar
          </button>
        </div>
      </div>
    </div>
  );
}
