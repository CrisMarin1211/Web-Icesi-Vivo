
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Search,
  ArrowLeft,
  PawPrint,
  Bird,
  Leaf,
  ShieldCheck,
  Info,
  X,
} from "lucide-react";

import {
  SPECIES,
  SPECIES_CATEGORIES,
  GENERAL_COEXISTENCE,
  type Species,
} from "@/lib/species";

export const Route = createFileRoute("/_authenticated/catalogo")({
  head: () => ({
    meta: [
      { title: "Catálogo de especies — ICESI VIVO" },
      {
        name: "description",
        content:
          "Descubre y conoce las especies de fauna que comparten el campus Icesi.",
      },
    ],
  }),
  component: Catalogo,
});

function Catalogo() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const [selectedSpecies, setSelectedSpecies] =
    useState<Species | null>(null);

  const filteredSpecies = useMemo(() => {
    return SPECIES.filter((species) => {
      const matchesCategory =
        category === "Todas" || species.category === category;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        species.name.toLowerCase().includes(searchText) ||
        species.scientificName.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Mamíferos":
        return PawPrint;
      case "Aves":
        return Bird;
      default:
        return Leaf;
    }
  };

  // VISTA INDIVIDUAL DE ESPECIE
  if (selectedSpecies) {
    const species = selectedSpecies;
    const CategoryIcon = getCategoryIcon(species.category);

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedSpecies(null)}
          className="flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </button>

        <article className="overflow-hidden rounded-4xl bg-card shadow-card">
          <div className="relative h-64 sm:h-96">
            <img
              src={species.image}
              alt={species.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

            <div className="absolute bottom-0 left-0 p-6 text-white sm:p-8">
              <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">
                <CategoryIcon className="h-3.5 w-3.5" />
                {species.category}
              </span>

              <h1 className="text-3xl font-extrabold sm:text-5xl">
                {species.name}
              </h1>

              {species.scientificName && (
                <p className="mt-2 text-sm italic text-white/80">
                  {species.scientificName}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-8">
            {species.description && (
              <p className="text-base leading-relaxed text-muted-foreground">
                {species.description}
              </p>
            )}

            {species.sections.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {species.sections.map((section, index) => (
                  <section
                    key={index}
                    className="space-y-2 rounded-2xl bg-secondary/50 p-5"
                  >
                    <h2 className="font-display text-lg font-bold">
                      {section.title}
                    </h2>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {section.content}
                    </p>
                  </section>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-secondary/50 p-6 text-center">
                <Info className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />
                <h2 className="font-bold">
                  Información próximamente
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Estamos preparando la ficha informativa de esta especie.
                </p>
              </div>
            )}

            {species.coexistence && (
              <div className="rounded-3xl bg-nature/100 p-5">
                <div className="mb-3 flex items-center gap-2 text-nature-foreground">
                  <ShieldCheck className="h-5 w-5" />
                  <h2 className="font-bold ">
                    Convivamos con esta especie
                  </h2>
                </div>

                <p className="text-sm leading-relaxed text-nature-foreground">
                  {species.coexistence}
                </p>
              </div>
            )}
          </div>
        </article>
      </div>
    );
  }

  // VISTA GENERAL DEL CATÁLOGO
  return (
    <div className="space-y-7">
      {/* ENCABEZADO */}
      <section className="space-y-2">
        <span className="text-sm font-bold uppercase tracking-widest text-primary">
          Biodiversidad del campus
        </span>

        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
          Catálogo de especies
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Descubre algunos de los animales que comparten con nosotros el campus
          de la Universidad Icesi. Conoce sus características,
          comportamientos y la importancia de protegerlos.
        </p>
      </section>

      {/* BANNER DE CONVIVENCIA */}
      <section className="relative overflow-hidden rounded-4xl bg-hero p-6 text-primary-foreground shadow-card sm:p-8">
        <div className="relative z-10 max-w-xl">
          <span className="text-xs font-bold uppercase tracking-wider text-lime">
            Nuestra fauna, nuestro compromiso
          </span>

          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            {GENERAL_COEXISTENCE.title}
          </h2>

          <p className="mt-3 text-sm leading-relaxed opacity-90">
            {GENERAL_COEXISTENCE.description}
          </p>

          <button
            onClick={() =>
              document
                .getElementById("convivencia")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-lime px-4 py-2.5 text-sm font-bold text-lime-foreground transition-transform hover:scale-105"
          >
            <Leaf className="h-4 w-4" />
            Aprende a convivir
          </button>
        </div>

        <Leaf className="absolute -bottom-8 -right-6 h-48 w-48 rotate-[-25deg] text-white/10" />
      </section>

      {/* BUSCADOR */}
      <section className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre de especie..."
            className="h-12 w-full rounded-2xl border border-border bg-card pl-12 pr-12 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* FILTROS */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {SPECIES_CATEGORIES.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                category === item
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-secondary text-muted-foreground hover:bg-secondary/70"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {/* CONTADOR */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-extrabold">
          Explora las especies
        </h2>

        <span className="text-xs font-semibold text-muted-foreground">
          {filteredSpecies.length} especies
        </span>
      </div>

      {/* TARJETAS */}
      {filteredSpecies.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSpecies.map((species) => {
            const CategoryIcon = getCategoryIcon(species.category);

            return (
              <button
                key={species.key}
                onClick={() => setSelectedSpecies(species)}
                className="group overflow-hidden rounded-3xl bg-card text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-52 overflow-hidden bg-secondary">
                  <img
                    src={species.image}
                    alt={species.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />

                  <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-[10px] font-bold text-foreground backdrop-blur">
                    <CategoryIcon className="h-3.5 w-3.5" />
                    {species.category}
                  </span>
                </div>

                <div className="space-y-2 p-5">
                  <div>
                    <h3 className="text-lg font-extrabold">
                      {species.name}
                    </h3>

                    {species.scientificName && (
                      <p className="text-xs italic text-muted-foreground">
                        {species.scientificName}
                      </p>
                    )}
                  </div>

                  <p className="line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
                    {species.short}
                  </p>

                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <span className="text-xs font-bold text-primary">
                      Conocer especie
                    </span>

                    <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl bg-card p-10 text-center shadow-card">
          <Search className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <h3 className="font-bold">No encontramos especies</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Intenta con otro nombre o categoría.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setCategory("Todas");
            }}
            className="mt-4 text-sm font-bold text-primary"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {/* CONVIVENCIA */}
      <section
        id="convivencia"
        className="scroll-mt-24 space-y-5 rounded-3xl bg-card p-6 shadow-card sm:p-8"
      >
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-nature/15 text-nature-foreground">
            <ShieldCheck className="h-6 w-6" />
          </div>

          <div>
            <h2 className="text-xl font-extrabold">
              ¿Cómo convivir con la fauna?
            </h2>
            <p className="text-xs text-muted-foreground">
              Pequeñas acciones que hacen la diferencia.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {GENERAL_COEXISTENCE.recommendations.map(
            (recommendation, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-xl bg-secondary/50 p-3"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {index + 1}
                </span>

                <p className="text-sm leading-relaxed">
                  {recommendation}
                </p>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}
