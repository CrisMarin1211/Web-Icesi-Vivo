import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  ssr: false,

  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();

    if (!error && data.user) {
      throw redirect({ to: "/inicio" });
    }
  },

  head: () => ({
    meta: [
      { title: "Ingresar — ICESI VIVO" },
      {
        name: "description",
        content: "Crea tu cuenta o inicia sesión en ICESI VIVO.",
      },
      {
        property: "og:title",
        content: "Ingresar — ICESI VIVO",
      },
      {
        property: "og:description",
        content: "Únete a la comunidad de guardianes de la biodiversidad Icesi.",
      },
    ],
  }),

  component: AuthPage,
});

// Solo permite correos con formato nombre.apellido@u.icesi.edu.co
const INSTITUTIONAL = /^[a-z]+(?:\.[a-z]+)+@u\.icesi\.edu\.co$/i;

function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const navigate = useNavigate();

  function changeMode(newMode: "login" | "signup" | "forgot") {
    setMode(newMode);
    setSent(null);
    setPassword("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (!INSTITUTIONAL.test(normalizedEmail)) {
        throw new Error(
          "Ingresa un correo institucional válido con formato nombre.apellido@u.icesi.edu.co.",
        );
      }

      if (mode === "signup") {
        if (name.trim().length < 2) {
          throw new Error("Ingresa tu nombre completo.");
        }

        if (!/^[A-Za-z0-9_]{3,20}$/.test(username.trim())) {
          throw new Error("El seudónimo debe tener entre 3 y 20 letras, números o guiones bajos.");
        }

        if (password.length < 8) {
          throw new Error("La contraseña debe tener al menos 8 caracteres.");
        }

        const { error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,

          options: {
            emailRedirectTo: `${window.location.origin}/inicio`,

            data: {
              display_name: name.trim(),
              username: username.trim(),
            },
          },
        });

        if (error) {
          throw error;
        }

        setSent(
          "¡Tu registro fue enviado! Revisa tu correo institucional y confirma tu cuenta mediante el enlace que te enviamos. Después podrás iniciar sesión.",
        );

        toast.success("Revisa tu correo institucional.");
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (error) {
          throw new Error(
            "No se pudo iniciar sesión. Comprueba tu correo, contraseña y que hayas confirmado tu cuenta.",
          );
        }

        toast.success("¡Bienvenido a ICESI VIVO!");

        await navigate({ to: "/inicio" });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });

        if (error) {
          throw error;
        }

        setSent(
          "Si existe una cuenta asociada a ese correo, recibirás un enlace para restablecer tu contraseña. Revisa tu bandeja de entrada.",
        );

        toast.success("Solicitud de recuperación enviada.");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Ocurrió un error inesperado. Inténtalo nuevamente.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Panel visual */}
      <div className="relative hidden overflow-hidden bg-hero p-12 text-primary-foreground md:flex md:flex-col md:justify-between">
        <span className="font-display text-2xl font-extrabold">ICESI VIVO</span>

        <div>
          <h1 className="text-5xl font-extrabold leading-tight">
            Conviértete en guardián de la biodiversidad.
          </h1>

          <p className="mt-4 max-w-md opacity-90">
            Aprende, participa y compite cada semana por premios del animal del mes.
          </p>
        </div>

        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-lime/90 opacity-40 blur-2xl" />
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center p-5">
        <div className="w-full max-w-md">
          {/* Encabezado móvil */}
          <div className="mb-6 rounded-4xl bg-hero p-6 text-primary-foreground md:hidden">
            <Sparkles className="h-6 w-6 text-lime" />

            <h1 className="mt-2 text-3xl font-extrabold">ICESI VIVO</h1>

            <p className="text-sm opacity-90">Aprende, participa, compite.</p>
          </div>

          <h2 className="text-3xl font-extrabold">
            {mode === "login"
              ? "¡Hola de nuevo!"
              : mode === "signup"
                ? "Crea tu cuenta"
                : "Recupera tu contraseña"}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "signup"
              ? "Regístrate con tu correo institucional Icesi."
              : mode === "login"
                ? "Ingresa para seguir sumando puntos."
                : "Te enviaremos un enlace para cambiar tu contraseña."}
          </p>

          {/* Mensaje de confirmación */}
          {sent ? (
            <div className="mt-6 rounded-3xl bg-nature p-5 text-nature-foreground" role="status">
              <p className="font-semibold">{sent}</p>

              <Button
                type="button"
                variant="glass"
                className="mt-4"
                onClick={() => changeMode("login")}
              >
                Volver a ingresar
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              {/* Nombre y seudónimo */}
              {mode === "signup" && (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Nombre completo</Label>

                    <Input
                      id="name"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={100}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="h-12 rounded-2xl bg-card"
                      placeholder="Tu nombre"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="username">Seudónimo</Label>

                    <Input
                      id="username"
                      type="text"
                      required
                      minLength={3}
                      maxLength={20}
                      pattern="[A-Za-z0-9_]{3,20}"
                      title="3-20 letras, números o guiones bajos."
                      autoComplete="username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      className="h-12 rounded-2xl bg-card"
                      placeholder="Tu seudónimo"
                    />
                  </div>
                </>
              )}

              {/* Correo */}
              <div className="space-y-1.5">
                <Label htmlFor="email">Correo institucional</Label>

                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nombre.apellido@u.icesi.edu.co"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 rounded-2xl bg-card"
                />

                {mode === "signup" && (
                  <p className="text-xs text-muted-foreground">
                    Utiliza tu correo institucional con formato nombre.apellido@u.icesi.edu.co.
                  </p>
                )}
              </div>

              {/* Contraseña */}
              {mode !== "forgot" && (
                <div className="space-y-1.5">
                  <Label htmlFor="password">Contraseña</Label>

                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={mode === "signup" ? 8 : 1}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-12 rounded-2xl bg-card"
                    placeholder={mode === "signup" ? "Mínimo 8 caracteres" : "Tu contraseña"}
                  />
                </div>
              )}

              {/* Botón principal */}
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading
                  ? "Un momento…"
                  : mode === "login"
                    ? "Ingresar"
                    : mode === "signup"
                      ? "Crear cuenta"
                      : "Enviar enlace"}
              </Button>
            </form>
          )}

          {/* Navegación entre formularios */}
          {!sent && (
            <div className="mt-6 flex flex-col items-center gap-3 text-sm">
              {mode === "login" && (
                <button
                  type="button"
                  className="text-muted-foreground hover:text-primary"
                  onClick={() => changeMode("forgot")}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              )}

              {mode !== "signup" ? (
                <button
                  type="button"
                  className="font-semibold text-primary"
                  onClick={() => changeMode("signup")}
                >
                  ¿No tienes cuenta? Regístrate
                </button>
              ) : (
                <button
                  type="button"
                  className="font-semibold text-primary"
                  onClick={() => changeMode("login")}
                >
                  Ya tengo cuenta
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
