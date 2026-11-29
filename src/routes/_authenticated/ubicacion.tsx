import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef } from "react";
import type { TouchEvent } from "react";
import { ArrowLeft, ArrowUpRight, MapPin, Trees, ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/ubicacion")({
  component: UbicacionPage,
});

const imagenes = ["/edificiok.png", "/edificiok2.jpeg"];

const SOMA_MAP = "https://www.google.com/maps/search/?api=1&query=3.341681,-76.529274";

function UbicacionPage() {
  const [imagenActual, setImagenActual] = useState(0);

  const touchStart = useRef(0);
  const touchEnd = useRef(0);

  const anterior = () => {
    setImagenActual((prev) => (prev - 1 + imagenes.length) % imagenes.length);
  };

  const siguiente = () => {
    setImagenActual((prev) => (prev + 1) % imagenes.length);
  };

  const manejarTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches.item(0);

    if (!touch) return;

    touchStart.current = touch.clientX;
    touchEnd.current = touch.clientX;
  };

  const manejarTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches.item(0);

    if (!touch) return;

    touchEnd.current = touch.clientX;
  };

  const manejarTouchEnd = () => {
    const distancia = touchStart.current - touchEnd.current;

    if (distancia > 50) {
      siguiente();
    } else if (distancia < -50) {
      anterior();
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-4 pb-6">
      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <Link to="/ayuda" aria-label="Volver" className="text-primary">
          <ArrowLeft className="h-6 w-6" />
        </Link>

        <h1 className="text-3xl font-extrabold">Ubicación</h1>
      </div>

      <p className="text-sm text-muted-foreground">
        Encuentra la Oficina de Sostenibilidad Ambiental dentro del campus.
      </p>

      {/* Fotografías del edificio */}
      <section className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
        <h2 className="text-xl font-extrabold">Reconoce el lugar</h2>

        {/* Carrusel */}
        <div
          className="relative overflow-hidden rounded-2xl"
          onTouchStart={manejarTouchStart}
          onTouchMove={manejarTouchMove}
          onTouchEnd={manejarTouchEnd}
        >
          <img
            src={imagenes[imagenActual]}
            alt={`Edificio K - fotografía ${imagenActual + 1}`}
            className="h-52 w-full object-cover sm:h-64"
            draggable={false}
          />

          {/* Flecha izquierda */}
          <button
            type="button"
            onClick={anterior}
            aria-label="Imagen anterior"
            className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          {/* Flecha derecha */}
          <button
            type="button"
            onClick={siguiente}
            aria-label="Imagen siguiente"
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Indicadores */}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2">
            {imagenes.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setImagenActual(index)}
                aria-label={`Ver fotografía ${index + 1}`}
                aria-current={imagenActual === index}
                className={`h-2.5 rounded-full transition-all ${
                  imagenActual === index ? "w-6 bg-white" : "w-2.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Descripción */}
        <p className="text-sm leading-relaxed text-muted-foreground">
          Frente a la cancha de tenis y junto al edificio L, puedes encontrar la Oficina de
          Sostenibilidad Ambiental, ubicada en el primer piso del edificio K.
        </p>

        {/* Información complementaria */}
        <div className="flex items-start gap-3 rounded-2xl bg-primary/10 p-4">
          <Trees className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

          <p className="text-sm text-primary">
            La Oficina de Sostenibilidad Ambiental orienta el cuidado y la protección de la fauna
            del campus.
          </p>
        </div>
      </section>

      {/* Ubicación y mapa */}
      <section className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
            <MapPin className="h-6 w-6 text-primary" />
          </div>

          <div>
            <h2 className="text-xl font-extrabold">Edificio K</h2>
            <p className="text-sm text-muted-foreground">Oficina de Sostenibilidad Ambiental</p>
          </div>
        </div>

        {/* Mapa interactivo */}
        <div className="overflow-hidden rounded-2xl">
          <iframe
            title="Ubicación del edificio K"
            src="https://www.google.com/maps?q=3.341681,-76.529274&t=k&z=19&output=embed"
            width="100%"
            height="256"
            style={{ border: 0, display: "block" }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>

        {/* Botón de Google Maps */}
        <a
          href={SOMA_MAP}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-center font-semibold text-primary-foreground"
        >
          Cómo llegar
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </a>
      </section>
    </div>
  );
}
