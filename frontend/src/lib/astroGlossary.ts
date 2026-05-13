// Holistic-coach voice short explanations. One-liners on purpose so they fit
// comfortably in tooltips and small cards without overwhelming the chart view.

export type PlanetMeaning = {
  name: string;
  oneLiner: string;
};

export const PLANET_MEANINGS: Record<string, PlanetMeaning> = {
  sun: {
    name: "Sol",
    oneLiner:
      "Tu identidad central. Lo que sos cuando todo lo demas se calla.",
  },
  moon: {
    name: "Luna",
    oneLiner:
      "Tu mundo interno y emocional. Como necesitas ser cuidada/o para sentirte en casa.",
  },
  mercury: {
    name: "Mercurio",
    oneLiner:
      "Como pensas, aprendes y nombras lo que te pasa.",
  },
  venus: {
    name: "Venus",
    oneLiner:
      "Como amas, que te atrae y que te gusta dar y recibir.",
  },
  mars: {
    name: "Marte",
    oneLiner:
      "Tu energia de accion. Como inicias y defendes tu territorio.",
  },
  jupiter: {
    name: "Jupiter",
    oneLiner:
      "Donde sentis expansion, fe y ganas de explorar mas alla.",
  },
  saturn: {
    name: "Saturno",
    oneLiner:
      "Tu maestro estructural. Donde se te pide construir con paciencia.",
  },
  uranus: {
    name: "Urano",
    oneLiner:
      "Donde necesitas libertad y aparecen quiebres que te empujan a algo mas autentico.",
  },
  neptune: {
    name: "Neptuno",
    oneLiner:
      "Tu lado disuelto y sonador. Donde la realidad se vuelve mas porosa.",
  },
  pluto: {
    name: "Pluton",
    oneLiner:
      "Donde transformas: algo muere para que otra cosa pueda nacer.",
  },
  north_node: {
    name: "Nodo Norte",
    oneLiner:
      "El sentido evolutivo de esta vida. Lo que viniste a aprender.",
  },
};

export const SIGN_MEANINGS: Record<string, string> = {
  aries: "Inicio, impulso, instinto.",
  tauro: "Estabilidad, cuerpo, placer.",
  geminis: "Curiosidad, lenguaje, conexion.",
  cancer: "Cuidado, hogar, memoria emocional.",
  leo: "Expresion, brillo, juego.",
  virgo: "Servicio, detalle, orden.",
  libra: "Vinculos, equilibrio, estetica.",
  escorpio: "Profundidad, transformacion, intimidad.",
  sagitario: "Busqueda, sentido, horizonte.",
  capricornio: "Estructura, ambicion, tiempo.",
  acuario: "Comunidad, futuro, libertad.",
  piscis: "Disolucion, intuicion, compasion.",
};

export const ASPECT_MEANINGS: Record<string, { short: string; long: string }> = {
  conjuncion: {
    short: "Dos energias fundidas",
    long: "Dos energias se funden y actuan como una. Lo que esta pegado a vos.",
  },
  oposicion: {
    short: "Dos polos que se tensionan",
    long: "Dos polos que se reflejan y piden integrar lo que parece opuesto.",
  },
  cuadratura: {
    short: "Friccion que empuja",
    long: "Friccion que te empuja a moverte. No es comodo: es lo que te hace crecer.",
  },
  trigono: {
    short: "Fluidez natural",
    long: "Fluidez que sale facil. Talento. A veces tan comodo que pasa inadvertido.",
  },
  sextil: {
    short: "Oportunidad amable",
    long: "Algo que florece si le pones un poco de atencion. No se da solo.",
  },
};

export const HOUSE_MEANINGS: Record<number, string> = {
  1: "Como te presentas al mundo, tu primera impresion.",
  2: "Tus recursos, lo que valoras y poseas.",
  3: "Tu mente, tus hermanos, tu entorno cercano.",
  4: "Tu hogar, tus raices, lo intimo.",
  5: "Tu expresion creativa, lo que disfrutas, los hijos.",
  6: "Tu trabajo cotidiano, salud, rutinas.",
  7: "Vinculos uno a uno, pareja, socios.",
  8: "Lo profundo, lo compartido, transformaciones.",
  9: "Busqueda, viajes, filosofia, lo lejano.",
  10: "Tu rol publico, vocacion, autoridad.",
  11: "Comunidad, amigos, proyectos colectivos.",
  12: "Lo inconsciente, retiro, lo que se incuba en silencio.",
};

export const AXIS_MEANINGS: Record<string, { name: string; long: string }> = {
  AC: {
    name: "Ascendente",
    long: "Tu mascara mas inmediata, como aparece el mundo y como vos respondes al primer momento.",
  },
  DC: {
    name: "Descendente",
    long: "Lo que buscas en los otros. El espejo que necesitas para crecer.",
  },
  MC: {
    name: "Medio Cielo",
    long: "Tu vocacion publica, tu rumbo, como te ven en el ambito profesional.",
  },
  IC: {
    name: "Fondo del Cielo",
    long: "Tu raiz mas intima, de donde venis emocionalmente.",
  },
};
