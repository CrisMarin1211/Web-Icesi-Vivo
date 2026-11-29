import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Camera, Heart, MessageCircle, Star, Flag, Images, UserRound, Trash2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SPECIES, speciesByKey, type SpeciesKey } from "@/lib/species";
import { Avatar, MediaImage, uploadMedia } from "@/lib/media";
import { useMe } from "@/lib/data";
import { formatDate } from "@/lib/challenges";

export const Route = createFileRoute("/_authenticated/album")({
  head: () => ({
    meta: [
      { title: "Álbum — ICESI VIVO" },
      {
        name: "description",
        content: "Explora las fotografías de la fauna de ICESI.",
      },
    ],
  }),
  component: Album,
});

function Album() {
  const [activeTab, setActiveTab] = useState<"fotos" | "mialbum">("fotos");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Álbum</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Descubre la fauna que habita nuestro campus y guarda tus propios encuentros.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Secciones del álbum"
        className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "fotos"}
          onClick={() => setActiveTab("fotos")}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all ${
            activeTab === "fotos"
              ? "bg-card text-primary shadow-card"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Images className="h-4 w-4" />
          Fotos
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "mialbum"}
          onClick={() => setActiveTab("mialbum")}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all ${
            activeTab === "mialbum"
              ? "bg-card text-primary shadow-card"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <UserRound className="h-4 w-4" />
          Mi álbum
        </button>
      </div>

      {activeTab === "fotos" ? (
        <div role="tabpanel">
          <PhotosGallery />
        </div>
      ) : (
        <div role="tabpanel">
          <MyAlbum />
        </div>
      )}
    </div>
  );
}

/* ---------------- Función para eliminar fotografías ---------------- */

async function deletePhoto(id: string, userId: string, qc: ReturnType<typeof useQueryClient>) {
  const confirmed = window.confirm(
    "¿Estás seguro de que deseas eliminar esta fotografía? Esta acción no se puede deshacer.",
  );

  if (!confirmed) return;

  const { data, error } = await supabase
    .from("photos")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");

  if (error) {
    console.error("Error al eliminar fotografía:", error);
    toast.error("No se pudo eliminar la fotografía.");
    return;
  }

  if (!data?.length) {
    toast.error("No se eliminó la fotografía. Comprueba los permisos de Supabase.");
    return;
  }

  toast.success("Fotografía eliminada correctamente.");

  await qc.invalidateQueries({ queryKey: ["photos"] });
  await qc.invalidateQueries({ queryKey: ["my-album"] });
}

/* ---------------- Fotos comunitarias ---------------- */

function PhotosGallery() {
  const { data: me } = useMe();
  const qc = useQueryClient();

  const [filter, setFilter] = useState<SpeciesKey | "all">("all");
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);

  const {
    data: photos,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["photos", filter],
    queryFn: async () => {
      let q = supabase
        .from("photos")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (filter !== "all") {
        q = q.eq("species", filter);
      }

      const { data, error } = await q;

      console.log("Fotografías recibidas:", data);
      console.log("Error al consultar fotografías:", error);

      if (error) throw error;

      return data ?? [];
    },
  });

  async function toggleLike(id: string, liked: boolean) {
    if (!me) return;

    if (liked) {
      const { error } = await supabase
        .from("photo_likes")
        .delete()
        .eq("photo_id", id)
        .eq("user_id", me.user.id);

      if (error) {
        toast.error("No se pudo quitar el me gusta");
        return;
      }
    } else {
      const { error } = await supabase.from("photo_likes").insert({
        photo_id: id,
        user_id: me.user.id,
      });

      if (error) {
        toast.error("No se pudo registrar el me gusta");
        return;
      }
    }

    qc.invalidateQueries({ queryKey: ["photos"] });
  }

  const current = photos?.find((p) => p.id === detail);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-4xl bg-nature p-6 text-nature-foreground md:flex-row md:items-center">
        <div className="flex-1">
          <h2 className="text-2xl font-extrabold">Fauna que nos acompaña</h2>
          <p className="text-sm opacity-90">
            Comparte tus encuentros con la fauna del campus. Recuerda mantener la distancia y nunca
            perseguir, tocar ni alimentar a los animales.
          </p>
        </div>

        <Button variant="lime" size="lg" onClick={() => setOpen(true)}>
          <Camera />
          Compartir mi fotografía
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>
          Todas
        </Chip>

        {SPECIES.map((s) => (
          <Chip key={s.key} active={filter === s.key} onClick={() => setFilter(s.key)}>
            {s.name}
          </Chip>
        ))}
      </div>

      {error && (
        <p className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
          Error al cargar fotografías: {(error as Error).message}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="aspect-square animate-pulse rounded-4xl bg-muted" />
          ))}
        </div>
      ) : !photos?.length ? (
        <p className="rounded-3xl bg-card p-8 text-center text-muted-foreground">
          Aún no hay fotografías
          {filter !== "all" ? " para esta especie" : ""}.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p) => (
            <article key={p.id} className="overflow-hidden rounded-4xl bg-card shadow-card">
              <button type="button" className="block w-full" onClick={() => setDetail(p.id)}>
                <div className="aspect-square w-full overflow-hidden">
                  <MediaImage
                    path={p.image_url}
                    alt={p.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </button>

              <div className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold">{p.title}</h3>

                  {me?.user.id === p.user_id && (
                    <button
                      type="button"
                      onClick={() => deletePhoto(p.id, me.user.id, qc)}
                      className="rounded-xl p-2 text-destructive transition-colors hover:bg-destructive/10"
                      title="Eliminar fotografía"
                      aria-label="Eliminar fotografía"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">{formatDate(p.created_at)}</p>

                <span className="rounded-full bg-nature px-2 py-0.5 text-xs font-bold text-nature-foreground">
                  {speciesByKey[p.species as SpeciesKey]?.name ?? p.species}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <UploadDialog open={open} onOpenChange={setOpen} />

      <Dialog open={!!current} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-4xl">
          {current && <PhotoDetail photo={current} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------------- Mi álbum ---------------- */

function MyAlbum() {
  const { data: me } = useMe();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<SpeciesKey | "all">("all");
  const [detail, setDetail] = useState<string | null>(null);

  const {
    data: photos,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["my-album", me?.user.id],
    enabled: !!me,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("photos")
        .select("*")
        .eq("user_id", me!.user.id)
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) throw error;

      return data ?? [];
    },
  });

  const filtered =
    filter === "all" ? (photos ?? []) : (photos?.filter((p) => p.species === filter) ?? []);

  const current = photos?.find((p) => p.id === detail);

  return (
    <div className="space-y-5">
      <div className="rounded-4xl bg-violet p-6 text-violet-foreground">
        <h2 className="text-2xl font-extrabold">Mis fotografías</h2>
        <p className="mt-1 text-sm opacity-90">
          Aquí encontrarás los encuentros con la fauna que has compartido.
        </p>

        <p className="mt-4 font-display text-4xl font-extrabold">{photos?.length ?? 0}</p>
        <p className="text-sm opacity-80">fotografías compartidas</p>
      </div>

      {error && (
        <p className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
          Error al cargar tu álbum: {(error as Error).message}
        </p>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>
          Todas
        </Chip>

        {SPECIES.map((s) => (
          <Chip key={s.key} active={filter === s.key} onClick={() => setFilter(s.key)}>
            {s.name}
          </Chip>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="aspect-square animate-pulse rounded-4xl bg-muted" />
          ))}
        </div>
      ) : !filtered.length ? (
        <div className="rounded-4xl bg-card p-8 text-center shadow-card">
          <Camera className="mx-auto h-10 w-10 text-muted-foreground" />

          <h3 className="mt-3 font-bold">
            {photos?.length
              ? "No tienes fotos de esta especie"
              : "Tu álbum está esperando su primera fotografía"}
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Comparte una fotografía de la fauna del campus. Aparecerá automáticamente en tu álbum.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article key={p.id} className="overflow-hidden rounded-4xl bg-card shadow-card">
              <button
                type="button"
                onClick={() => setDetail(p.id)}
                className="block w-full text-left"
              >
                <MediaImage
                  path={p.image_url}
                  alt={p.title}
                  className="aspect-square w-full object-cover"
                />
              </button>

              <div className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold">{p.title}</p>

                  {me && (
                    <button
                      type="button"
                      onClick={() => deletePhoto(p.id, me.user.id, qc)}
                      className="rounded-xl p-2 text-destructive transition-colors hover:bg-destructive/10"
                      title="Eliminar fotografía"
                      aria-label="Eliminar fotografía"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">{formatDate(p.created_at)}</span>

                  <span className="rounded-full bg-nature px-2 py-0.5 text-xs font-bold text-nature-foreground">
                    {speciesByKey[p.species as SpeciesKey]?.name ?? p.species}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={!!current} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-4xl">
          {current && <PhotoDetail photo={current} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------------- Componentes compartidos ---------------- */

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

/* ---------------- Subir fotografía ---------------- */

function UploadDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const { data: me } = useMe();
  const qc = useQueryClient();

  const [file, setFile] = useState<File | null>(null);
  const [species, setSpecies] = useState<SpeciesKey>("iguana");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!file || !me) {
      toast.error("Selecciona una fotografía");
      return;
    }

    if (!agree) {
      toast.error("Debes aceptar las condiciones de cuidado de la fauna");
      return;
    }

    setBusy(true);

    try {
      const path = await uploadMedia(file, "photos");

      const { data, error } = await supabase
        .from("photos")
        .insert({
          user_id: me.user.id,
          species,
          title: title.trim(),
          description: description.trim() || null,
          image_url: path,
          status: "approved",
        })
        .select()
        .single();

      if (error) throw error;

      console.log("Fotografía publicada:", data);

      toast.success("¡Fotografía publicada correctamente!");

      setFile(null);
      setTitle("");
      setDescription("");
      setAgree(false);

      onOpenChange(false);

      await qc.invalidateQueries({ queryKey: ["photos"] });
      await qc.invalidateQueries({ queryKey: ["my-album"] });
    } catch (err) {
      console.error("Error al publicar fotografía:", err);

      const error = err as {
        message?: string;
        details?: string;
        hint?: string;
      };

      toast.error(
        [error.message, error.details, error.hint].filter(Boolean).join(" — ") ||
          "No se pudo publicar la fotografía.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-4xl">
        <DialogHeader>
          <DialogTitle>Compartir mi fotografía</DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-primary/40 bg-secondary p-5 text-center text-sm text-secondary-foreground">
            {file ? (
              <img
                src={URL.createObjectURL(file)}
                alt="Vista previa"
                className="max-h-48 rounded-2xl"
              />
            ) : (
              <Camera className="h-8 w-8" />
            )}

            {file ? "Cambiar foto" : "Tomar foto o elegir de la galería"}

            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            {SPECIES.map((s) => (
              <button
                type="button"
                key={s.key}
                onClick={() => setSpecies(s.key)}
                className={`rounded-2xl px-3 py-2 text-sm font-semibold ${
                  species === s.key ? "bg-primary text-primary-foreground" : "bg-muted"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <Input
            required
            maxLength={80}
            placeholder="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-2xl"
          />

          <Textarea
            maxLength={500}
            placeholder="¿Dónde y cómo la observaste?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-2xl"
          />

          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              required
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5"
            />
            Tomé esta foto a distancia, sin perseguir, tocar ni alimentar al animal.
          </label>

          <Button type="submit" variant="lime" size="lg" className="w-full" disabled={busy}>
            {busy ? "Publicando…" : "Publicar fotografía"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Detalle de fotografía ---------------- */

function PhotoDetail({
  photo,
}: {
  photo: {
    id: string;
    image_url: string;
    title: string;
    description: string | null;
    species: string;
    profiles?: { display_name: string; avatar_url?: string } | null;
  };
}) {
  const { data: me } = useMe();
  const qc = useQueryClient();
  const [body, setBody] = useState("");

  const { data: comments } = useQuery({
    queryKey: ["photo-comments", photo.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("photo_comments")
        .select("*, profiles(display_name, avatar_url)")
        .eq("photo_id", photo.id)
        .order("created_at");

      if (error) throw error;

      return data ?? [];
    },
  });

  async function send(e: React.FormEvent) {
    e.preventDefault();

    if (!body.trim() || !me) return;

    const { error } = await supabase.from("photo_comments").insert({
      photo_id: photo.id,
      user_id: me.user.id,
      body: body.trim(),
    });

    if (error) {
      toast.error("No se pudo comentar");
      return;
    }

    setBody("");

    qc.invalidateQueries({
      queryKey: ["photo-comments", photo.id],
    });
    qc.invalidateQueries({ queryKey: ["photos"] });
    qc.invalidateQueries({ queryKey: ["my-album"] });
  }

  async function report() {
    if (!me) return;

    const { error } = await supabase.from("reports").insert({
      user_id: me.user.id,
      target_type: "photo",
      target_id: photo.id,
      reason: "Contenido inapropiado",
    });

    if (error) {
      toast.error("No se pudo enviar el reporte");
      return;
    }

    toast.success("Gracias por enviar tu reporte.");
  }

  return (
    <div className="space-y-3">
      <MediaImage path={photo.image_url} alt={photo.title} className="w-full rounded-3xl" />

      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold">{photo.title}</h3>
          <p className="text-sm text-muted-foreground">
            {photo.profiles?.display_name} ·{" "}
            {speciesByKey[photo.species as SpeciesKey]?.name ?? photo.species}
          </p>
        </div>

        <button
          type="button"
          onClick={report}
          aria-label="Reportar"
          className="text-muted-foreground"
        >
          <Flag className="h-4 w-4" />
        </button>
      </div>

      {photo.description && <p className="text-sm">{photo.description}</p>}

      <div className="space-y-2">
        {comments?.map((c) => (
          <div key={c.id} className="flex gap-2">
            <Avatar
              path={c.profiles?.avatar_url}
              name={c.profiles?.display_name}
              className="h-7 w-7 text-[10px]"
            />

            <div className="rounded-2xl bg-muted px-3 py-2 text-sm">
              <span className="font-semibold">{c.profiles?.display_name}</span> {c.body}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={send} className="flex gap-2">
        <Input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Escribe un comentario"
          className="rounded-full"
        />
        <Button type="submit">Enviar</Button>
      </form>
    </div>
  );
}
