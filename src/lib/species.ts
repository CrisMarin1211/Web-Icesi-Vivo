export type SpeciesCategory = "Mamíferos" | "Aves" | "Reptiles";

export type SpeciesKey =
  | "guatin"
  | "pato"
  | "iguana"
  | "ardilla"
  | "gonatodes-albogularis"
  | "ameiva-ameiva"
  | "kinosternon-leucostomum"
  | "nyctibius-griseus"
  | "melanerpes-rubricapillus"
  | "cerdocyon-thous"
  | "lasiurus-blossevillii"
  | "peropteryx-kappleri";

export interface SpeciesSection {
  title: string;
  content: string;
}

export interface Species {
  key: SpeciesKey;
  name: string;
  scientificName: string;
  scientific: string;
  category: SpeciesCategory;
  image: string;
  short: string;
  description: string;
  sections: SpeciesSection[];
  coexistence: string;
  traits: string[];
  diet: string;
  habitat: string;
  care: string;
  plushPos: string;
}

type SpeciesData = Omit<
  Species,
  "scientific" | "traits" | "diet" | "habitat" | "care" | "plushPos"
>;

const speciesData: SpeciesData[] = [
  {
    key: "guatin",
    name: "Guatín",
    scientificName: "",
    category: "Mamíferos",
    image: "/especies/guatin.jpg",
    short: "El jardinero silencioso del campus",
    description:
      "Un importante dispersor de semillas que contribuye a la regeneración de los ecosistemas.",
    sections: [
      {
        title: "¿Cómo reconocerlo?",
        content:
          "El guatín es un roedor que se caracteriza por su pelaje de tonalidades pardas o doradas, sus patas relativamente largas y delgadas y su cola tan pequeña que resulta casi imperceptible.",
      },
      {
        title: "¿De qué se alimenta?",
        content:
          "Su alimentación se compone principalmente de frutos y semillas que encuentra en el suelo. Sus incisivos le permiten consumir semillas con cubiertas resistentes y aprovechar diferentes recursos vegetales.",
      },
      {
        title: "Un aliado de la regeneración vegetal",
        content:
          "Cuando encuentra alimento en abundancia, el guatín puede transportar y enterrar semillas en diferentes lugares para consumirlas posteriormente. Algunas de estas semillas no son recuperadas. Al permanecer bajo tierra, pueden encontrar las condiciones necesarias para germinar y convertirse en nuevas plantas y árboles. Este comportamiento lo convierte en un importante dispersor de semillas y aliado de la regeneración de los ecosistemas.",
      },
    ],
    coexistence:
      "El guatín es un animal silvestre que puede sentirse amenazado ante la presencia humana. Si encuentras uno durante tus recorridos por el campus, obsérvalo en silencio, mantén una distancia prudente y evita perseguirlo o alimentarlo.",
  },
  {
    key: "pato",
    name: "Pato",
    scientificName: "",
    category: "Aves",
    image: "/especies/pato.jpg",
    short: "Un especialista en la vida acuática",
    description:
      "Sus adaptaciones físicas le permiten nadar, filtrar alimento y desenvolverse en ambientes acuáticos.",
    sections: [
      {
        title: "Un cuerpo adaptado al agua",
        content:
          "Los patos habitan principalmente en ambientes asociados a lagos, lagunas y humedales, donde encuentran recursos para alimentarse, descansar y desarrollar sus actividades.",
      },
      {
        title: "Patas que funcionan como remos",
        content:
          "Sus patas palmeadas cuentan con membranas que unen sus dedos. Estas aumentan la superficie de empuje contra el agua, permitiéndoles desplazarse de manera eficiente durante la natación.",
      },
      {
        title: "Plumas resistentes al agua",
        content:
          "Cerca de la base de su cola se encuentra la glándula uropígea, encargada de producir una secreción aceitosa que el pato distribuye sobre sus plumas utilizando su pico. Esta secreción, junto con la estructura del plumaje, contribuye a mantener su resistencia al agua.",
      },
      {
        title: "Un pico que funciona como filtro",
        content:
          "En los bordes internos de su pico se encuentran unas estructuras llamadas lamelas. Estas funcionan como pequeños filtros que permiten separar el agua y retener partículas de alimento, como semillas, materia vegetal y pequeños organismos acuáticos.",
      },
      {
        title: "¿Por qué no debemos darles pan?",
        content:
          "El pan no proporciona todos los nutrientes que necesitan. Su consumo frecuente puede desplazar alimentos naturales de mayor valor nutricional, generar desequilibrios en su dieta y contribuir al deterioro de la calidad del agua.",
      },
    ],
    coexistence:
      "Evita alimentarlos y arrojar residuos cerca de los cuerpos de agua. Mantener estos espacios limpios ayuda a conservar su hábitat y proteger a las demás especies que dependen de él.",
  },
  {
    key: "iguana",
    name: "Iguana verde",
    scientificName: "",
    category: "Reptiles",
    image: "/especies/iguana.jpg",
    short: "Una experta en aprovechar el sol",
    description:
      "Un animal ectotermo que utiliza fuentes externas de calor para regular su temperatura corporal.",
    sections: [
      {
        title: "¿Por qué le gusta tanto el sol?",
        content:
          "Las iguanas son animales ectotermos, lo que significa que dependen de fuentes externas de calor para regular su temperatura corporal. Exponerse al sol les permite mantener una temperatura adecuada para realizar funciones vitales como la digestión y el movimiento.",
      },
      {
        title: "Un cuerpo que cambia de color",
        content:
          "Las iguanas pueden modificar la tonalidad de su piel en respuesta principalmente a diferentes condiciones ambientales, la edad, hormonas, estrés o temporadas de reproducción. Cuando la temperatura es baja, una tonalidad más oscura puede favorecer la absorción de radiación solar y ayudarles a calentarse.",
      },
      {
        title: "¿Sabías que pueden desprenderse de su cola?",
        content:
          "Cuando se sienten amenazadas, pueden desprenderse de parte de su cola como mecanismo de defensa para escapar de sus depredadores. Con el tiempo, esta puede regenerarse parcialmente.",
      },
      {
        title: "¿De qué se alimentan?",
        content:
          "Las iguanas verdes adultas son principalmente herbívoras. Su alimentación se compone de hojas, flores y frutos de diferentes plantas.",
      },
    ],
    coexistence:
      "Si encuentras una iguana tomando el sol, evita tocarla, desplazarla o interrumpir su actividad. Recuerda que este comportamiento es fundamental para regular su temperatura corporal.",
  },
  {
    key: "ardilla",
    name: "Ardilla",
    scientificName: "",
    category: "Mamíferos",
    image: "/especies/ardilla.jpg",
    short: "Una pequeña sembradora de bosques",
    description: "Una habitante de los árboles que contribuye a la dispersión de semillas.",
    sections: [
      {
        title: "Una acróbata entre los árboles",
        content:
          "Las ardillas arborícolas desarrollan gran parte de sus actividades entre las ramas y copas de los árboles, aunque también descienden al suelo para buscar alimento. Su agilidad les permite desplazarse y saltar entre diferentes superficies.",
      },
      {
        title: "Una cola que mantiene el equilibrio",
        content:
          "Su cola funciona como un contrapeso que les ayuda a mantener la estabilidad corporal, controlar su posición durante los saltos y desplazarse con mayor precisión entre las ramas.",
      },
      {
        title: "Su hogar en las alturas",
        content:
          "Las ardillas pueden construir nidos (drey) utilizando ramas, hojas y otros materiales vegetales. Estas estructuras les sirven para descansar, dormir, protegerse de las condiciones ambientales y refugiar a sus crías.",
      },
      {
        title: "Una sembradora sin saberlo",
        content:
          "Las ardillas recolectan y entierran semillas como reserva de alimento. Algunas de estas semillas no son recuperadas y, si encuentran las condiciones adecuadas, pueden germinar y convertirse en nuevos árboles. De esta manera, contribuyen a la dispersión de semillas y a la regeneración de la vegetación.",
      },
    ],
    coexistence:
      "Aunque puedan acercarse a las personas, evita alimentarlas, incluso con frutos o semillas. Hacerlo puede modificar sus comportamientos naturales de búsqueda de alimento y generar una habituación a la presencia humana.",
  },
  {
    key: "gonatodes-albogularis",
    name: "Gonatodes albogularis",
    scientificName: "Gonatodes albogularis",
    category: "Reptiles",
    image: "/especies/Gonatodesalbogularis.jpg",
    short: "Registro de reptil del campus",
    description: "",
    sections: [],
    coexistence: "",
  },
  {
    key: "ameiva-ameiva",
    name: "Ameiva ameiva",
    scientificName: "Ameiva ameiva",
    category: "Reptiles",
    image: "/especies/Giant_ameiva_(Ameiva_ameiva).jpg",
    short: "Registro de reptil del campus",
    description: "",
    sections: [],
    coexistence: "",
  },
  {
    key: "kinosternon-leucostomum",
    name: "Kinosternon leucostomum",
    scientificName: "Kinosternon leucostomum",
    category: "Reptiles",
    image: "/especies/Kinosternon leucostomum.jpg",
    short: "Registro de reptil del campus",
    description: "",
    sections: [],
    coexistence: "",
  },
  {
    key: "nyctibius-griseus",
    name: "Nyctibius griseus",
    scientificName: "Nyctibius griseus",
    category: "Aves",
    image: "/especies/Nyctibius-griseus.jpg",
    short: "Registro de ave del campus",
    description: "",
    sections: [],
    coexistence: "",
  },
  {
    key: "melanerpes-rubricapillus",
    name: "Melanerpes rubricapillus",
    scientificName: "Melanerpes rubricapillus",
    category: "Aves",
    image: "/especies/melanerpes-rubricapillus.jpg",
    short: "Registro de ave del campus",
    description: "",
    sections: [],
    coexistence: "",
  },
  {
    key: "cerdocyon-thous",
    name: "Cerdocyon thous",
    scientificName: "Cerdocyon thous",
    category: "Mamíferos",
    image: "/especies/Cerdocyon_thous.jpg",
    short: "Registro de mamífero del campus",
    description: "",
    sections: [],
    coexistence: "",
  },
  {
    key: "lasiurus-blossevillii",
    name: "Lasiurus blossevillii",
    scientificName: "Lasiurus blossevillii",
    category: "Mamíferos",
    image: "/especies/Lasiurus_blossevillii.jpeg",
    short: "Registro de mamífero del campus",
    description: "",
    sections: [],
    coexistence: "",
  },
  {
    key: "peropteryx-kappleri",
    name: "Peropteryx kappleri",
    scientificName: "Peropteryx kappleri",
    category: "Mamíferos",
    image: "/especies/peropteryx-kappleri.jpg",
    short: "Registro de mamífero del campus",
    description: "",
    sections: [],
    coexistence: "",
  },
];

export const SPECIES: Species[] = speciesData.map((species) => {
  const findSection = (pattern: RegExp) =>
    species.sections.find((section) => pattern.test(section.title))?.content ?? "";

  return {
    ...species,
    scientific: species.scientificName,
    traits: species.sections.map((section) => section.title),
    diet: findSection(/aliment|come/i),
    habitat: findSection(/hábitat|hogar|adaptado al agua|vida acuática/i),
    care: species.coexistence,
    plushPos: "center",
  };
});

export const speciesByKey = Object.fromEntries(
  SPECIES.map((species) => [species.key, species]),
) as Record<SpeciesKey, Species>;

export const SPECIES_CATEGORIES = ["Todas", "Mamíferos", "Aves", "Reptiles"] as const;

export const GENERAL_COEXISTENCE = {
  title: "Compartimos el campus, respetemos su naturaleza",
  description:
    "La Universidad Icesi es un espacio compartido entre personas y diferentes especies de fauna silvestre. Nuestras acciones pueden contribuir a su bienestar y a la conservación de sus hábitats.",
  recommendations: [
    "Observa a los animales desde una distancia prudente.",
    "Evita alimentarlos, incluso con alimentos naturales.",
    "Respeta sus espacios de descanso y alimentación.",
    "Utiliza el zoom de tu cámara en lugar de acercarte para tomar fotografías.",
    "Mantén las zonas verdes y los cuerpos de agua libres de residuos.",
    "Si encuentras un animal herido, mantén una distancia segura, registra su ubicación y avisa a La Oficina de Sostenibilidad Ambiental o al personal encargado de la universidad.",
    "Si encuentras una cría sola, no la traslades inmediatamente. La ausencia temporal de sus progenitores no significa necesariamente que haya sido abandonada. Consulta al personal encargado antes de intervenir.",
  ],
};

export const toneClasses = {
  nature: "bg-nature text-nature-foreground",
  primary: "bg-primary text-primary-foreground",
  violet: "bg-violet text-violet-foreground",
  lime: "bg-lime text-lime-foreground",
};
