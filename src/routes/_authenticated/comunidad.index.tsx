import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Heart, MessageCircle, Plus, Search, Trash2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, MediaImage, uploadMedia } from "@/lib/media";
import { useMe } from "@/lib/data";
import { formatDate } from "@/lib/challenges";

export const Route = createFileRoute("/_authenticated/comunidad/")({
  head: () => ({
    meta: [
      { title: "Comunidad — ICESI VIVO" },
      {
        name: "description",
        content: "Foros y conversaciones de la comunidad Icesi.",
      },
    ],
  }),
  component: Comunidad,
});

export const CATEGORIES = [
  { key: "sabias", label: "¿Sabías que...?" },
  { key: "preguntas", label: "Preguntas sobre fauna" },
  { key: "historias", label: "Historias del campus" },
  { key: "cuidar", label: "Aprendamos a cuidar" },
  { key: "comunidad", label: "Conversaciones" },
] as const;

function Comunidad() {
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Comunidad</h1>
      <Forums />
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
        active ? "bg-primary text-primary-foreground" : "bg-card text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------------- Forums ---------------- */

function Forums() {
  const { data: me } = useMe();
  const qc = useQueryClient();

  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<"recent" | "top">("recent");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  // Consultar publicaciones
  const {
    data: posts,
    isLoading,
    error: postsError,
  } = useQuery({
    queryKey: ["forum", cat, search],
    queryFn: async () => {
      let q = supabase
        .from("forum_posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (cat !== "all") {
        q = q.eq("category", cat);
      }

      if (search.trim()) {
        const term = search.trim().replace(/[%,()]/g, "");
        q = q.or(`title.ilike.%${term}%,body.ilike.%${term}%`);
      }

      const { data, error } = await q;

      console.log("Publicaciones de comunidad:", data);
      console.log("Error al consultar comunidad:", error);

      if (error) throw error;

      return data ?? [];
    },
  });

  // Consultar perfiles
  const { data: profiles, error: profilesError } = useQuery({
    queryKey: ["forum-profiles", posts?.map((p) => p.user_id)],
    enabled: !!posts?.length,
    queryFn: async () => {
      const userIds = [...new Set(posts?.map((p) => p.user_id) ?? [])];

      if (!userIds.length) return [];

      const { data, error } = await supabase
        .from("profiles")
        .select("id, display_name, avatar_url")
        .in("id", userIds);

      if (error) throw error;

      return data ?? [];
    },
  });

  // Consultar likes
  const { data: likes, error: likesError } = useQuery({
    queryKey: ["forum-likes", posts?.map((p) => p.id)],
    enabled: !!posts?.length,
    queryFn: async () => {
      const postIds = posts?.map((p) => p.id) ?? [];

      if (!postIds.length) return [];

      const { data, error } = await supabase
        .from("forum_likes")
        .select("post_id, user_id")
        .in("post_id", postIds);

      if (error) throw error;

      return data ?? [];
    },
  });

  // Consultar comentarios
  const { data: comments, error: commentsError } = useQuery({
    queryKey: ["forum-comment-counts", posts?.map((p) => p.id)],
    enabled: !!posts?.length,
    queryFn: async () => {
      const postIds = posts?.map((p) => p.id) ?? [];

      if (!postIds.length) return [];

      const { data, error } = await supabase
        .from("forum_comments")
        .select("id, post_id")
        .in("post_id", postIds);

      if (error) throw error;

      return data ?? [];
    },
  });

  // Combinar publicaciones con sus perfiles, likes y comentarios
  const list = (posts ?? []).map((p) => {
    const profile = profiles?.find((profile) => profile.id === p.user_id);

    const postLikes = likes?.filter((like) => like.post_id === p.id) ?? [];

    const postComments = comments?.filter((comment) => comment.post_id === p.id) ?? [];

    return {
      ...p,
      profiles: profile ?? null,
      forum_likes: postLikes,
      forum_comments: postComments,
    };
  });

  if (sort === "top") {
    list.sort((a, b) => b.forum_likes.length - a.forum_likes.length);
  }

  // Dar o quitar Me gusta
  async function toggleLike(id: string, liked: boolean) {
    if (!me) {
      toast.error("Debes iniciar sesión para dar Me gusta.");
      return;
    }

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

    await qc.invalidateQueries({ queryKey: ["forum-likes"] });
  }

  // Eliminar publicación propia
  async function deletePost(id: string) {
    if (!me) {
      toast.error("Debes iniciar sesión.");
      return;
    }

    const confirmed = window.confirm(
      "¿Estás seguro de que quieres eliminar esta publicación? Esta acción no se puede deshacer.",
    );

    if (!confirmed) return;

    try {
      const { data, error } = await supabase
        .from("forum_posts")
        .delete()
        .eq("id", id)
        .eq("user_id", me.user.id)
        .select("id")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        toast.error("No se pudo eliminar. Verifica que sea tu publicación o que tengas permiso.");
        return;
      }

      toast.success("Publicación eliminada correctamente.");

      await qc.invalidateQueries({ queryKey: ["forum"] });
      await qc.invalidateQueries({ queryKey: ["post"] });
      await qc.invalidateQueries({
        queryKey: ["forum-comment-counts"],
      });
      await qc.invalidateQueries({ queryKey: ["forum-likes"] });
    } catch (err) {
      console.error("Error al eliminar publicación:", err);

      toast.error(err instanceof Error ? err.message : "No se pudo eliminar la publicación.");
    }
  }

  return (
    <div className="space-y-4">
      {/* Encabezado */}
      <div className="flex flex-col gap-3 rounded-4xl bg-violet p-6 text-violet-foreground md:flex-row md:items-center">
        <div className="flex-1">
          <h2 className="text-2xl font-extrabold">Conversemos sobre nuestra fauna</h2>
          <p className="text-sm opacity-90">Comparte datos, dudas e historias del campus.</p>
        </div>

        <Button variant="lime" size="lg" onClick={() => setOpen(true)}>
          <Plus />
          Nueva publicación
        </Button>
      </div>

      {/* Buscador */}
      <div className="relative">
        <Search className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" />

        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar temas"
          className="h-11 rounded-full bg-card pl-10"
        />
      </div>

      {/* Categorías */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Chip active={cat === "all"} onClick={() => setCat("all")}>
          Todas
        </Chip>

        {CATEGORIES.map((c) => (
          <Chip key={c.key} active={cat === c.key} onClick={() => setCat(c.key)}>
            {c.label}
          </Chip>
        ))}
      </div>

      {/* Orden */}
      <div className="flex gap-2 text-sm">
        <button
          type="button"
          onClick={() => setSort("recent")}
          className={sort === "recent" ? "font-bold text-primary" : "text-muted-foreground"}
        >
          Recientes
        </button>

        <span className="text-muted-foreground">·</span>

        <button
          type="button"
          onClick={() => setSort("top")}
          className={sort === "top" ? "font-bold text-primary" : "text-muted-foreground"}
        >
          Destacadas
        </button>
      </div>

      {/* Estados de carga y errores */}
      {isLoading && <p className="text-center text-muted-foreground">Cargando publicaciones...</p>}

      {postsError && (
        <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
          No se pudieron cargar las publicaciones: {postsError.message}
        </p>
      )}

      {profilesError && (
        <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
          No se pudieron cargar los perfiles: {profilesError.message}
        </p>
      )}

      {likesError && (
        <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
          No se pudieron cargar los likes: {likesError.message}
        </p>
      )}

      {commentsError && (
        <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
          No se pudieron cargar los comentarios: {commentsError.message}
        </p>
      )}

      {/* Estado vacío */}
      {!isLoading && !postsError && list.length === 0 && (
        <p className="rounded-3xl bg-card p-8 text-center text-muted-foreground">
          No hay publicaciones todavía. ¡Inicia la conversación!
        </p>
      )}

      {/* Publicaciones */}
      <div className="space-y-3">
        {list.map((p) => {
          const liked = !!p.forum_likes.some((l) => l.user_id === me?.user.id);

          return (
            <article key={p.id} className="rounded-4xl bg-card p-5 shadow-card">
              {/* Autor */}
              <div className="flex items-center gap-2">
                <Avatar
                  path={p.profiles?.avatar_url}
                  name={p.profiles?.display_name ?? "Usuario"}
                  className="h-9 w-9 text-xs"
                />

                <div className="flex-1">
                  <p className="text-sm font-semibold">{p.profiles?.display_name ?? "Usuario"}</p>

                  <p className="text-xs text-muted-foreground">{formatDate(p.created_at)}</p>
                </div>

                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                  {CATEGORIES.find((c) => c.key === p.category)?.label ?? p.category}
                </span>
              </div>

              {/* Contenido */}
              <Link to="/comunidad/foro/$id" params={{ id: p.id }} className="mt-3 block">
                <h3 className="text-lg font-bold">{p.title}</h3>

                <p className="line-clamp-3 text-sm text-muted-foreground">{p.body}</p>

                {p.image_url && (
                  <MediaImage
                    path={p.image_url}
                    alt={p.title}
                    className="mt-3 max-h-72 w-full rounded-3xl object-cover"
                  />
                )}
              </Link>

              {/* Acciones */}
              <div className="mt-3 flex items-center gap-4 text-sm">
                {/* Me gusta */}
                <button
                  type="button"
                  onClick={() => toggleLike(p.id, liked)}
                  className={`flex items-center gap-1 font-semibold ${
                    liked ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />

                  {p.forum_likes.length}
                </button>

                {/* Comentarios */}
                <Link
                  to="/comunidad/foro/$id"
                  params={{ id: p.id }}
                  className="flex items-center gap-1 text-muted-foreground"
                >
                  <MessageCircle className="h-4 w-4" />
                  {p.forum_comments.length}
                </Link>

                {/* Eliminar: solo aparece para el autor */}
                {me?.user.id === p.user_id && (
                  <button
                    type="button"
                    onClick={() => deletePost(p.id)}
                    className="ml-auto flex items-center gap-1 font-semibold text-destructive hover:opacity-75"
                    aria-label="Eliminar publicación"
                  >
                    <Trash2 className="h-4 w-4" />
                    Eliminar
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <NewPost open={open} onOpenChange={setOpen} />
    </div>
  );
}

/* ---------------- New Post ---------------- */

function NewPost({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { data: me } = useMe();
  const qc = useQueryClient();

  const [category, setCategory] = useState<string>("preguntas");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!me) {
      toast.error("Debes iniciar sesión para publicar.");
      return;
    }

    if (!title.trim() || !body.trim()) {
      toast.error("Completa el título y el contenido.");
      return;
    }

    setBusy(true);

    try {
      const image_url = file ? await uploadMedia(file, "forum") : null;

      const { data, error } = await supabase
        .from("forum_posts")
        .insert({
          user_id: me.user.id,
          category,
          title: title.trim(),
          body: body.trim(),
          image_url,
        })
        .select("*")
        .single();

      console.log("Publicación creada:", data);
      console.log("Error al crear publicación:", error);

      if (error) throw error;

      toast.success("Publicación creada correctamente");

      setTitle("");
      setBody("");
      setFile(null);
      setCategory("preguntas");

      onOpenChange(false);

      await qc.invalidateQueries({ queryKey: ["forum"] });
    } catch (err) {
      console.error("Error completo al publicar:", err);

      toast.error(err instanceof Error ? err.message : "Error desconocido al publicar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-4xl">
        <DialogHeader>
          <DialogTitle>Nueva publicación</DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          {/* Categorías */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.key}
                onClick={() => setCategory(c.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  category === c.key ? "bg-primary text-primary-foreground" : "bg-muted"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Título */}
          <Input
            required
            minLength={3}
            maxLength={160}
            placeholder="Título de tu pregunta o publicación"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-2xl"
          />

          {/* Contenido */}
          <Textarea
            required
            maxLength={5000}
            rows={5}
            placeholder="Cuéntanos…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="rounded-2xl"
          />

          {/* Fotografía opcional */}
          <div className="space-y-1">
            <label className="text-sm font-medium">Agregar fotografía (opcional)</label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm"
            />

            {file && (
              <p className="text-xs text-muted-foreground">Archivo seleccionado: {file.name}</p>
            )}
          </div>

          {/* Publicar */}
          <Button type="submit" variant="lime" size="lg" className="w-full" disabled={busy}>
            {busy ? "Publicando…" : "Publicar"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
