import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Star, Ticket, Info } from "lucide-react";

export const Route = createFileRoute("/_authenticated/premios")({
  component: PremiosContent,
});

// Premios disponibles durante la semana
const PREMIOS = [
  {
    id: 1,
    nombre: "Mug ICESI",
    puntos: 100,
    imagen: "/mug-icesi.png",
  },
  {
    id: 2,
    nombre: "Cuaderno ICESI",
    puntos: 150,
    imagen: "/cuaderno-icesi.png",
  },
  {
    id: 3,
    nombre: "Botella ICESI VIVO",
    puntos: 300,
    imagen: "/botella-icesi.png",
  },
];

// Instrucciones para reclamar los premios
const PASOS = [
  "Completa los retos de la semana.",
  "Alcanza el puntaje requerido.",
  "Reclama tu código y úsalo en la Tienda ICESI.",
];

export function PremiosContent() {
  return (
    <div className="space-y-5">
      {/* PREMIO DEL MES */}
      <section className="relative overflow-hidden rounded-4xl bg-hero text-primary-foreground shadow-card">
        {/* Decoración del fondo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-96 rounded-full bg-white/10"
        />

        <div className="relative grid grid-cols-[1.2fr_1fr] items-center gap-1 p-4 sm:gap-4 sm:p-6 lg:px-8">
          {/* Información del premio */}
          <div className="relative z-10 min-w-0">
            <p className="text-xs font-semibold text-lime sm:text-sm">Premios ICESI VIVO</p>

            <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
              Premios del mes
            </h1>

            <p className="mt-2 text-xs leading-relaxed sm:text-sm lg:text-base">
              Completa los retos, acumula puntos y reclama premios en la Tienda ICESI.
            </p>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-2 text-[10px] font-bold text-lime-foreground sm:gap-2 sm:px-4 sm:text-sm">
              <CalendarDays className="h-4 w-4 shrink-0" />
              Premio de noviembre
            </div>
          </div>

          {/* Peluche del guatín */}
          <div className="relative flex items-center justify-center">
            {/* Líneas decorativas */}
            <div aria-hidden="true" className="absolute left-0 top-3 flex flex-col gap-2 sm:left-4">
              <span className="h-1.5 w-5 rotate-45 rounded-full bg-lime sm:w-8" />
              <span className="h-1.5 w-5 rotate-12 rounded-full bg-lime sm:w-8" />
              <span className="h-1.5 w-5 -rotate-12 rounded-full bg-lime sm:w-8" />
            </div>

            <img
              src="/guatin-premio.png"
              alt="Peluche del guatín"
              className="relative h-40 w-full object-contain drop-shadow-xl sm:h-56 lg:h-64"
            />
          </div>
        </div>
      </section>

      {/* PREMIOS DE LA SEMANA */}
      <section className="rounded-4xl bg-card p-4 shadow-card sm:p-6">
        <h2 className="text-xl font-extrabold leading-tight sm:text-2xl">
          Premios desbloqueables de esta semana
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Completa los retos de la semana, acumula puntos y reclama tus premios.
        </p>

        {/* Tarjetas de premios */}
        <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-3">
          {PREMIOS.map((premio) => (
            <article
              key={premio.id}
              className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-3 rounded-3xl bg-primary/5 p-3 sm:grid-cols-[100px_minmax(0,1fr)] lg:grid-cols-[75px_minmax(0,1fr)] lg:gap-2 xl:grid-cols-[90px_minmax(0,1fr)]"
            >
              {/* Imagen del producto */}
              <img
                src={premio.imagen}
                alt={premio.nombre}
                className="row-span-2 h-24 w-full object-contain drop-shadow-md sm:h-28 lg:h-32"
              />

              {/* Nombre y puntos */}
              <div className="min-w-0 space-y-2">
                <h3 className="text-sm font-extrabold leading-tight sm:text-base">
                  {premio.nombre}
                </h3>

                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2 py-1">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-lime text-lime-foreground">
                    <Star className="h-3.5 w-3.5" />
                  </span>

                  <span className="whitespace-nowrap text-xs font-bold sm:text-sm">
                    {premio.puntos} pts
                  </span>
                </div>
              </div>

              {/* Botón para reclamar */}
              <button
                type="button"
                onClick={() => alert("La reclamación de premios estará disponible próximamente.")}
                className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-primary px-2 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Ticket className="h-4 w-4 shrink-0" />
                Reclamar código
              </button>
            </article>
          ))}
        </div>

        {/* CÓMO RECLAMAR UN PREMIO */}
        <div className="mt-6 rounded-3xl bg-lime/20 p-4">
          <h3 className="flex items-center gap-2 text-base font-extrabold">
            <Info className="h-5 w-5 shrink-0" />
            ¿Cómo reclamar un premio?
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-center">
            {/* Pasos */}
            {PASOS.map((paso, index) => (
              <div key={index} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {index + 1}
                </span>

                <p className="text-xs leading-relaxed sm:text-sm">{paso}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
