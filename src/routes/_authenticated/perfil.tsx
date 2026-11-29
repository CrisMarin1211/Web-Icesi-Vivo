import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  LogOut,
  PawPrint,
  X,
  Check,
  UserRound,
  LockKeyhole,
  Headset,
  ChevronRight,
  ArrowLeft,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useCycle, useLeaderboard, useMe } from "@/lib/data";
import { Avatar, PRESET_AVATARS } from "@/lib/media";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil — ICESI VIVO" },
      { name: "description", content: "Administra tu cuenta y preferencias." },
    ],
  }),
  component: Perfil,
});

type Section = "home" | "personal" | "security" | "support";

function Perfil() {
  const { data: me } = useMe();
  const { data: cycle } = useCycle();
  const { data: board } = useLeaderboard(cycle?.id);

  const qc = useQueryClient();
  const navigate = useNavigate();

  const [section, setSection] = useState<Section>("home");

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  const [busy, setBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarModal, setAvatarModal] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [supportBusy, setSupportBusy] = useState(false);

  useEffect(() => {
    if (me?.profile) {
      setName(me.profile.display_name);
      setUsername(me.profile.username ?? "");
      setBio(me.profile.bio ?? "");
    }
  }, [me?.profile]);

  const row = board?.find((r) => r.user_id === me?.user.id);
  const currentAvatar = me?.profile?.avatar_url;

  async function save(e: React.FormEvent) {
    e.preventDefault();

    if (!me?.user.id) return;

    setBusy(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: name.trim(),
        username: username.trim(),
        bio: bio.trim(),
      })
      .eq("id", me.user.id);

    setBusy(false);

    if (error) {
      toast.error(
        error.code === "23505" ? "Ese seudónimo ya está en uso" : "No se pudo guardar el perfil",
      );
      return;
    }

    await qc.invalidateQueries({ queryKey: ["me"] });
    toast.success("Datos personales actualizados");
    setSection("home");
  }

  async function selectAvatar(animal: keyof typeof PRESET_AVATARS) {
    if (!me?.user.id || avatarBusy) return;

    setAvatarBusy(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: `preset:${animal}` })
        .eq("id", me.user.id);

      if (error) throw error;

      await qc.invalidateQueries({ queryKey: ["me"] });

      toast.success(`¡Tu nuevo avatar es ${PRESET_AVATARS[animal].label}!`);
      setAvatarModal(false);
    } catch (error) {
      console.error(error);
      toast.error("No se pudo actualizar tu avatar");
    } finally {
      setAvatarBusy(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();

    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    setPasswordBusy(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setPasswordBusy(false);

    if (error) {
      toast.error("No se pudo actualizar la contraseña");
      console.error(error);
      return;
    }

    setPassword("");
    setConfirmPassword("");
    toast.success("Contraseña actualizada correctamente");
    setSection("home");
  }

  async function sendSupport(e: React.FormEvent) {
    e.preventDefault();

    if (!me?.user.id) {
      toast.error("Debes iniciar sesión para enviar un mensaje");
      return;
    }

    setSupportBusy(true);

    const { error } = await supabase.from("support_messages").insert({
      user_id: me.user.id,
      name: me.profile?.display_name ?? "Usuario",
      email: me.user.email ?? "",
      subject: subject.trim(),
      message: message.trim(),
    });

    setSupportBusy(false);

    if (error) {
      console.error(error);
      toast.error("No se pudo enviar tu mensaje. Inténtalo nuevamente.");
      return;
    }

    toast.success("¡Mensaje enviado! Gracias por contactarnos.");
    setSubject("");
    setMessage("");
    setSection("home");
  }

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  function goBack() {
    setSection("home");
  }

  const sectionTitle = {
    personal: "Datos personales",
    security: "Seguridad y contraseña",
    support: "Ayuda y soporte",
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* ENCABEZADO DEL PERFIL */}
      <div className="flex items-center gap-4 rounded-3xl bg-card p-5 shadow-card">
        <button
          type="button"
          onClick={() => setAvatarModal(true)}
          aria-label="Cambiar avatar"
          className="group relative shrink-0"
        >
          <Avatar
            path={currentAvatar}
            name={me?.profile?.display_name}
            className="h-20 w-20 text-xl ring-4 ring-lime transition-transform group-hover:scale-105"
          />

          <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full bg-lime text-lime-foreground shadow-md">
            <PawPrint className="h-4 w-4" />
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold">
            {me?.profile?.display_name ?? "Mi perfil"}
          </h1>

          <p className="text-sm text-muted-foreground">@{me?.profile?.username ?? "usuario"}</p>

          <p className="mt-1 text-xs text-muted-foreground">Toca tu avatar para cambiarlo</p>
        </div>
      </div>

      {/* RESUMEN DE PROGRESO */}
      <div className="grid grid-cols-3 gap-2">
        {[
          ["Posición", row ? `#${row.rank}` : "—"],
          ["Aciertos", `${row?.accuracy ?? 0}%`],
          ["Puntos", String(row?.points ?? 0)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-card p-4 text-center shadow-card">
            <div className="font-display text-xl font-bold">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      {/* PÁGINA PRINCIPAL DE CONFIGURACIÓN */}
      {section === "home" && (
        <div className="space-y-5">
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold">Mi cuenta</h2>

            <div className="overflow-hidden rounded-3xl bg-card shadow-card">
              <button
                type="button"
                onClick={() => setSection("personal")}
                className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-secondary/60"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <UserRound className="h-5 w-5" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-bold">Datos personales</span>
                  <span className="text-sm text-muted-foreground">
                    Edita tu nombre, seudónimo, biografía y avatar.
                  </span>
                </span>

                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
              </button>

              <div className="mx-5 border-t border-border" />

              <button
                type="button"
                onClick={() => setSection("security")}
                className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-secondary/60"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <LockKeyhole className="h-5 w-5" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-bold">Seguridad y contraseña</span>
                  <span className="text-sm text-muted-foreground">
                    Actualiza la contraseña de tu cuenta.
                  </span>
                </span>

                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
              </button>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold">Ayuda</h2>

            <div className="overflow-hidden rounded-3xl bg-card shadow-card">
              <button
                type="button"
                onClick={() => setSection("support")}
                className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-secondary/60"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime/20 text-lime-foreground">
                  <Headset className="h-5 w-5" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-bold">Ayuda y soporte</span>
                  <span className="text-sm text-muted-foreground">
                    Envíanos tus dudas, sugerencias o problemas.
                  </span>
                </span>

                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
              </button>
            </div>
          </section>

          <Button variant="outline" className="w-full" onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar sesión
          </Button>
        </div>
      )}

      {/* DATOS PERSONALES */}
      {section === "personal" && (
        <section className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a mi cuenta
          </button>

          <div>
            <h2 className="text-xl font-extrabold">Datos personales</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Personaliza la información que aparece en tu perfil.
            </p>
          </div>

          <form onSubmit={save} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-2xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="username">Seudónimo</Label>
              <Input
                id="username"
                required
                pattern="[A-Za-z0-9_]{3,20}"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="rounded-2xl"
              />
              <p className="text-xs text-muted-foreground">
                Entre 3 y 20 caracteres. Solo letras, números y guion bajo.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio">Sobre mí</Label>
              <Textarea
                id="bio"
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="rounded-2xl"
                placeholder="Cuéntanos algo sobre ti..."
              />
            </div>

            <div className="space-y-1.5">
              <Label>Correo electrónico</Label>
              <Input value={me?.user.email ?? ""} disabled className="rounded-2xl" />
            </div>

            <Button type="submit" variant="lime" disabled={busy} className="w-full">
              {busy ? "Guardando..." : "Guardar cambios"}
            </Button>
          </form>
        </section>
      )}

      {/* SEGURIDAD Y CONTRASEÑA */}
      {section === "security" && (
        <section className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a mi cuenta
          </button>

          <div>
            <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <h2 className="text-xl font-extrabold">Seguridad y contraseña</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Cambia la contraseña que utilizas para ingresar a ICESI VIVO.
            </p>
          </div>

          <form onSubmit={changePassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="password">Nueva contraseña</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-2xl"
                placeholder="Mínimo 6 caracteres"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Confirmar nueva contraseña</Label>
              <Input
                id="confirm-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-2xl"
                placeholder="Repite tu nueva contraseña"
              />
            </div>

            <Button type="submit" variant="lime" disabled={passwordBusy} className="w-full">
              {passwordBusy ? "Actualizando..." : "Actualizar contraseña"}
            </Button>
          </form>
        </section>
      )}

      {/* AYUDA Y SOPORTE */}
      {section === "support" && (
        <section className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a mi cuenta
          </button>

          <div>
            <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-lime/20 text-lime-foreground">
              <Headset className="h-6 w-6" />
            </div>

            <h2 className="text-xl font-extrabold">Ayuda y soporte</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              ¿Tienes alguna duda, sugerencia o problema? Cuéntanos y nuestro equipo podrá
              revisarlo.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-secondary/60 p-4">
            <Mail className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Correo de soporte</p>
              <p className="break-all text-sm font-semibold">icesivivo.soporte@gmail.com</p>
            </div>
          </div>

          <form onSubmit={sendSupport} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="support-name">Tu nombre</Label>
              <Input
                id="support-name"
                value={me?.profile?.display_name ?? ""}
                disabled
                className="rounded-2xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="support-email">Tu correo</Label>
              <Input
                id="support-email"
                value={me?.user.email ?? ""}
                disabled
                className="rounded-2xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="subject">Asunto</Label>
              <Input
                id="subject"
                required
                maxLength={120}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="rounded-2xl"
                placeholder="¿Sobre qué necesitas ayuda?"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="message">Mensaje</Label>
              <Textarea
                id="message"
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="rounded-2xl"
                placeholder="Escribe aquí tu duda, sugerencia o problema..."
              />
              <p className="text-right text-xs text-muted-foreground">{message.length}/2000</p>
            </div>

            <Button type="submit" variant="lime" disabled={supportBusy} className="w-full">
              {supportBusy ? "Enviando..." : "Enviar mensaje"}
            </Button>
          </form>
        </section>
      )}

      {/* MODAL DE AVATAR */}
      {avatarModal && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => !avatarBusy && setAvatarModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="avatar-title"
            className="relative w-full max-w-md rounded-3xl bg-card p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => !avatarBusy && setAvatarModal(false)}
              disabled={avatarBusy}
              aria-label="Cerrar"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-secondary text-muted-foreground hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-5 pr-8">
              <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-lime text-lime-foreground">
                <PawPrint className="h-6 w-6" />
              </div>

              <h2 id="avatar-title" className="text-xl font-extrabold">
                Elige tu animalito
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Selecciona el avatar que te representará en ICESI VIVO.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(
                Object.entries(PRESET_AVATARS) as [
                  keyof typeof PRESET_AVATARS,
                  (typeof PRESET_AVATARS)[keyof typeof PRESET_AVATARS],
                ][]
              ).map(([key, animal]) => {
                const selected = currentAvatar === `preset:${key}`;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => selectAvatar(key)}
                    className={`relative flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition-all hover:scale-[1.02] hover:bg-secondary disabled:cursor-wait disabled:opacity-60 ${
                      selected ? "border-primary bg-primary/5" : "border-border bg-card"
                    }`}
                  >
                    <img
                      src={animal.src}
                      alt={animal.label}
                      className="h-24 w-24 rounded-full object-cover"
                    />

                    <span className="text-sm font-bold">{animal.label}</span>

                    {selected && (
                      <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              {avatarBusy
                ? "Guardando tu nuevo avatar..."
                : "Tu selección se guardará automáticamente."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
