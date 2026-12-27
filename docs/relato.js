// El reloj de cada plano empieza cuando se completa la transición.
// Ninguna decisión tiene temporizador.
const centro = "¿Y si lo que mi familia llama destino no es lo que yo quiero?";
const cierre = "¿Qué parte de tu vida volverías a elegir hoy?";
const pasajes = {
  intro: [
    "Dicen que un <em>hilo rojo</em> une a dos personas destinadas a encontrarse.",
    "Pocas veces nos preguntamos quién hizo el nudo.",
  ],
  village: [
    "Hinako Shimizu es estudiante. Vive en Ebisugaoka, un pueblo entre montañas.",
    "Una tarde, cuando se dispone a volver a casa, la niebla cubre las calles.",
    "Hinako sube los escalones de siempre. Hoy, entre las piedras, crecen lirios rojos.",
  ],
  memories: [
    "Un hombre camina unos pasos delante de ella. Por la forma de andar, podría ser su padre.",
    "Quiere llamarlo y se queda callada, como cuando él la miraba en la mesa.",
    "Pasa junto al parque y recuerda cuánto le costaba preguntarles a las niñas si podía jugar.",
  ],
  0: [
    "Si Hinako le daba los buenos días, su padre la ignoraba. Si se quedaba callada, él se enojaba.",
    "A su muñeca, en cambio, podía contarle cualquier cosa.",
    "Pero hasta su muñeca parecía pedirle que se portara como una señorita.",
  ],
  1: [
    "En el parque, junto a los columpios, Hinako les pidió a las niñas jugar a la casita.",
    "Le dijeron que se fuera con los niños. Al fin y al cabo, siempre jugaba con ellos.",
    "Hasta ese día, Hinako no sabía que tenía que escoger.",
  ],
  shrine: [
    "A ambos lados de la escalera hay gente con máscaras de zorro.",
    "Han dejado libre el centro del pasillo. ¿A quién esperan?",
  ],
  ceremony: [
    "Al fondo, un hombre con máscara de zorro le tiende la mano.",
    "Hinako sigue el hilo rojo que cuelga del dedo de él. En su propio dedo encuentra el otro nudo.",
    "La boda que preparaban era la de Hinako.",
  ],
  junko: [
    "De niña, Hinako tenía un libro de laberintos. Junko, su hermana mayor, le mostraba la salida.",
    "Años después, a Junko le propusieron un matrimonio arreglado. Sintió que le tocaba aceptar.",
    "Junko se casó y se fue. Esta vez, Hinako tendría que encontrar su propio camino.",
  ],
  ritual: [
    "De vuelta en el santuario, le ofrecen a Hinako una máscara de zorro.",
    "El último ritual exige algo a cambio. Le quitan parte del rostro para coserle la máscara.",
    "Cuando vuelva a casa, ¿podrán reconocerla sus padres?",
  ],
  family: [
    "Kimie, su madre, sonríe al verla de blanco. Siempre le dijo que casarse la haría feliz.",
    "Kanta, su padre, baja la mirada. Según Kimie, le avergüenza mostrarse débil ante su hija.",
    "Se le escapa una lágrima. Le dice que, ahora que se casa, ya no podrá volver.",
  ],
  veil: [
    "Hinako se inclina para despedirse. Por un instante vemos lo que ven sus padres.",
    "Ante ellos se alza Shiromuku, una novia gigantesca. Bajo el velo no hay rostro.",
    "En la pesadilla, la novia los aplasta. En su lugar brotan lirios rojos.",
  ],
  identity: [
    "El mismo hilo que une a Hinako con alguien la aleja de su casa.",
    "Su padre le ha dicho que, si vuelve sola, no le abrirá la puerta.",
    "Si todos ven a la novia, ¿quién sigue viendo a Hinako?",
  ],
  other: [
    "¿Recuerdas el hilo que llevaba Hinako en la mano?",
    "Mira tus manos. Ahora lo sostienes tú.",
    "Al final del hilo hay un zorro de papel. Alguien dejó algo escrito dentro.",
  ],
  paper: [
    "En Ebisugaoka, quien carga con una pena la escribe, dobla el papel en forma de zorro y lo esconde.",
    "A quien lo encuentra le toca leerlo y guardar el secreto.",
  ],
  closing: ["Hasta aquí llega la historia de Hinako.", cierre],
};
const escenas = {
  "": {
    lugar: "Dos recuerdos de Hinako",
    pregunta: "¿Cuál te resulta más familiar?",
    opciones: [
      ["Callar frente a su padre.", "familiaCasa", "hija"],
      ["Quedarse fuera del juego.", "amigos", "parque"],
    ],
  },
  0: {
    lugar: "En casa",
    pregunta: "¿Qué te daría más miedo en su lugar?",
    opciones: [
      ["Decepcionar a mi familia.", "madre", "hija"],
      ["Que eligieran por mí.", "tren", "maleta"],
    ],
  },
  1: {
    lugar: "En el parque",
    pregunta: "¿Qué te dolería más en su lugar?",
    opciones: [
      ["Que me dejaran fuera.", "patio", "amigos"],
      ["Tener que fingir para quedarme.", "reflejo", "amigos"],
    ],
  },
};
// Las cuatro notas son originales del homenaje. No proceden del diario ni de visitantes.
const finales = {
  "00": {
    titulo: "El permiso",
    encuentro: {
      nombre: "Kashimashi",
      motivo: "La sonrisa",
      frases: [
        "Para que su familia no se preocupe, a Hinako le bastaría con sonreír.",
        "Kashimashi también sonríe. Al acercarse, deja ver el cuchillo que lleva en la mano.",
        "¿Cuándo fue la última vez que sonreíste para ocultar un no?",
      ],
    },
    umbral:
      "La sonrisa se pierde en la niebla. Más allá se distingue un santuario.",
    foto: "hija",
    frases: [
      "En otro recuerdo, Kanta le dice a Hinako que ella decide si quiere casarse.",
      "Es el mismo padre ante el que apenas se atrevía a hablar.",
      "¿De quién sigues esperando permiso para vivir como quieres?",
    ],
    nota: "Mamá, ensayé tantas veces cómo decírtelo que al final te dije que sí.",
  },
  "01": {
    titulo: "El camino",
    encuentro: {
      nombre: "Ara-abare",
      motivo: "La rabia",
      frases: [
        "Imagina a Hinako en el andén. El tren se va. En casa ya decidieron que se queda.",
        "El aullido de Ara-abare suena como la rabia que Hinako se guarda frente a su padre.",
        "¿Qué te habría gustado decir la vez que decidieron por ti?",
      ],
    },
    umbral: "El aullido se apaga al pie de las escaleras de un santuario.",
    foto: "tren",
    frases: [
      "Hinako recuerda algo más de aquel libro de laberintos.",
      "Le gustaba que Junko le enseñara la salida. Le gustaba aún más encontrarla por sí misma.",
      "¿Qué camino te gustaría probar, aunque nadie en casa lo entienda?",
    ],
    nota: "Todavía me sé de memoria la hora del tren que no tomé.",
  },
  10: {
    titulo: "Un lugar para mí",
    encuentro: {
      nombre: "Corruptor",
      motivo: "Las miradas",
      frases: [
        "En el parque, Hinako buscó una cara amiga. Bastaba con que una niña la invitara a jugar.",
        "En Corruptor, muchos rostros comparten un cuerpo. En el parque, todas las voces dijeron lo mismo.",
        "¿Alguna vez esperaste que una sola persona dijera algo a tu favor?",
      ],
    },
    umbral: "Al pie de un santuario, Hinako vuelve a sentirse observada.",
    foto: "patio",
    frases: [
      "De niña, Hinako se quedó junto a los columpios esperando que la llamaran.",
      "Años después, en la puerta de casa, espera que su padre le diga que puede volver.",
      "¿A quién podrías hacerle un lugar hoy?",
    ],
    nota: "Me quedé en el columpio hasta que oscureció. Por si se les ocurría invitarme.",
  },
  11: {
    titulo: "El espejo",
    encuentro: {
      nombre: "Ayakakashi",
      motivo: "La postura",
      frases: [
        "Para quedarse a jugar, ¿tendría Hinako que imitar a las demás?",
        "Ayakakashi parece una alumna hasta que ves los palos que la sostienen. Es un espantapájaros.",
        "¿Qué aprendiste a fingir para que te aceptaran?",
      ],
    },
    umbral: "En el espejo se dibujan los arcos rojos de un santuario.",
    foto: "reflejo",
    frases: [
      "En el parque, las niñas querían que Hinako jugara como ellas.",
      "En el santuario, hasta la forma de inclinar la cabeza parece decidida de antemano.",
      "¿Con quién puedes bajar la guardia y ser tú?",
    ],
    nota: "Me reí con ellos para que no se dieran cuenta de que estaban hablando de mí.",
  },
};
// Cada marca añade una frase. Ninguna marca cambia el plano.
const tiempos = {
  intro: [0, 4200],
  village: [0, 4900, 9800],
  memories: [0, 5500, 10900],
  pass: [0, 5700, 10800],
  encounter: [0, 5700, 11800],
  shrine: [0, 4500, 9300],
  ceremony: [0, 4300, 10600],
  junko: [0, 6200, 12000],
  ritual: [0, 4500, 10700],
  family: [0, 5600, 11600],
  veil: [0, 5300, 10700],
  identity: [0, 5000, 9700],
  end: [0, 4900, 9800],
  other: [0, 3700, 7500],
  paper: [0, 6000, 10200],
  closing: [0, 3100],
};
function ruta(id) {
  return [...id].map((bit, i) => {
    const q = escenas[id.slice(0, i)];
    return [q.pregunta, q.opciones[bit][0]];
  });
}
