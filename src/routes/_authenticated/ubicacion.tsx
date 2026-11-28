import { useState, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, MapPin, Trees, ChevronLeft, ChevronRight } from "lucide-react";

const SOMA_MAP = "https://www.google.com/maps/search/?api=1&query=3.341681%2C-76.529274";

export const Route = createFileRoute("/_authenticated/ubicacion")({
  component: Ubicacion,
});

function Ubicacion() {
  const [fotoActual, setFotoActual] = useState(0);
  const inicioToque = useRef(0);

  const fotos = ["/edificiok.png", "/edificiok2.jpeg"];

  function siguienteFoto() {
    setFotoActual((actual) => (actual + 1) % fotos.length);
  }

  function anteriorFoto() {
    setFotoActual((actual) => (actual - 1 + fotos.length) % fotos.length);
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <Link to="/ayuda" className="text-primary" aria-label="Volver">
          <ArrowLeft className="h-6 w-6" />
        </Link>

        <h1 className="text-3xl font-extrabold">Ubicación</h1>
      </div>

      {/* Ubicación en Google Maps */}
      <section className="space-y-3 rounded-3xl bg-card p-5 shadow-card">
        <div className="flex items-center gap-3">
          <Trees className="h-8 w-8 shrink-0 text-primary" />

          <div>
            <h2 className="font-bold">Oficina de Sostenibilidad Ambiental</h2>

            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" />
              Edificio K · Universidad Icesi
            </p>
          </div>
        </div>

        <iframe
          title="Ubicación del edificio K"
          src="https://maps.google.com/maps?q=3.341681,-76.529274&t=k&z=19&output=embed"
          className="h-64 w-full rounded-2xl border-0"
          loading="lazy"
          allowFullScreen
        />

        <a
          href={SOMA_MAP}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-end gap-1 text-sm font-semibold text-primary"
        >
          Abrir en Google Maps
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </a>
      </section>

      {/* Fotografías del edificio */}
      <section className="space-y-3 rounded-3xl bg-card p-5 shadow-card">
        <h2 className="text-xl font-bold">Reconoce el edificio</h2>

        {/* Carrusel de fotografías */}
        <div
          className="relative overflow-hidden rounded-2xl"
          onTouchStart={(event) => {
            const toque = event.touches[0];

            if (!toque) return;

            inicioToque.current = toque.clientX;
          }}
          onTouchEnd={(event) => {
            const toque = event.changedTouches[0];

            if (!toque) return;

            const finalToque = toque.clientX;
            const distancia = inicioToque.current - finalToque;

            if (distancia > 50) {
              siguienteFoto();
            } else if (distancia < -50) {
              anteriorFoto();
            }
          }}
        >
          <img
            src={fotos[fotoActual]}
            alt={`Edificio K - Fotografía ${fotoActual + 1}`}
            className="h-80 w-full rounded-2xl bg-muted object-contain"
            draggable={false}
          />

          {/* Flecha izquierda */}
          <button
            type="button"
            aria-label="Foto anterior"
            onClick={anteriorFoto}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Flecha derecha */}
          <button
            type="button"
            aria-label="Siguiente foto"
            onClick={siguienteFoto}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Puntitos indicadores */}
        <div className="flex items-center justify-center gap-2 py-2">
          {fotos.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Ver fotografía ${index + 1}`}
              aria-pressed={fotoActual === index}
              onClick={() => setFotoActual(index)}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                fotoActual === index ? "bg-primary" : "bg-gray-300"
              }`}
            />
          ))}
        </div>

        {/* Descripción de la ubicación */}
        <p className="text-sm text-muted-foreground">
          Frente a la cancha de tenis y junto al edificio L, encontrarás la Oficina de
          Sostenibilidad Ambiental, ubicada en el primer piso del edificio K.
        </p>
      </section>
    </div>
  );
}
