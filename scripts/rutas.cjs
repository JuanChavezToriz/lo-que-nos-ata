// Guía de autor. Lee los mismos nodos que utiliza el sitio.
const fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm");
const file = (name) => path.join(__dirname, "..", name);
const { escenas, pasajes, centro, finales, ruta } = vm.runInNewContext(
  fs.readFileSync(file("docs/relato.js"), "utf8") +
    "\n;({escenas,pasajes,centro,finales,ruta})",
);
const ids = Object.keys(finales).sort();
const branches = ["0", "1"];
const lines = [
  "# Lo que nos ata · Hilos del destino",
  "",
  pasajes.intro.join(" "),
  "",
  "Hinako se pregunta *" + centro + "*",
  "",
  "Esta guía de autor revela todas las rutas. El mapa se consulta aparte. El álbum cubre las fotografías pendientes.",
  "",
  "## El pueblo de Hinako",
  "",
  pasajes.village.join(" "),
  "",
  "## El camino a casa",
  "",
  pasajes.memories.join(" "),
  "",
  "**" + escenas[""].lugar + " · " + escenas[""].pregunta + "**",
  "",
  "```mermaid",
  "flowchart TD",
  '  O["Dos recuerdos de Hinako"]',
  ...branches.flatMap((b) => [
    `  O -->|${escenas[""].opciones[b][0]}| B${b}["${escenas[b].pregunta}"]`,
    ...ids
      .filter((id) => id.startsWith(b))
      .map(
        (id) =>
          `  B${b} -->|${ruta(id)[1][1]}| C${id}["${finales[id].encuentro.nombre} · ${finales[id].encuentro.motivo}"] --> F${id}["0${ids.indexOf(id) + 1} · ${finales[id].titulo}"]`,
      ),
  ]),
  "```",
  "",
  "| Recuerdo | Lo que pesaba | Aparición | Desenlace | Pregunta que queda |",
  "| --- | --- | --- | --- | --- |",
  ...ids.map(
    (id) =>
      `| ${ruta(id)[0][1]} | ${ruta(id)[1][1]} | ${finales[id].encuentro.nombre} | ${finales[id].titulo} | ${finales[id].frases[2]} |`,
  ),
  "",
];
lines.push(
  "## Cómo se revela la ceremonia",
  "",
  "Tras la segunda elección, una lámina del álbum une la foto elegida con una criatura. El lector decide cuándo seguir hacia el santuario. El diagrama resume las ramas y omite los pasos compartidos. Cada ruta tiene su propia frase de entrada. La ceremonia se descubre tras pasar la página del santuario.",
  "",
  pasajes.shrine.join(" "),
  "",
  "## Al final del pasillo",
  "",
  pasajes.ceremony.join(" "),
  "",
  "## La hermana mayor",
  "",
  pasajes.junko.join(" "),
  "",
  "## La máscara",
  "",
  pasajes.ritual.join(" "),
  "",
  "## Los padres de Hinako",
  "",
  pasajes.family.join(" "),
  "",
  "## La pesadilla",
  "",
  pasajes.veil.join(" "),
  "",
  "## Los lirios",
  "",
  pasajes.identity.join(" "),
  "",
  "",
);
for (const b of branches) {
  lines.push(
    "## " + escenas[b].lugar,
    "",
    pasajes[b].join(" "),
    "",
    "**" + escenas[b].pregunta + "**",
    "",
  );
  for (const id of ids.filter((id) => id.startsWith(b))) {
    const f = finales[id];
    lines.push(
      "### 0" + (ids.indexOf(id) + 1) + " · " + f.titulo,
      "",
      "*" + ruta(id)[1][1] + "*",
      "",
      "**" + f.encuentro.nombre + " · " + f.encuentro.motivo + "**",
      "",
      f.encuentro.frases.join(" "),
      "",
      "Entrada al santuario · " + f.umbral,
      "",
      f.frases.slice(0, -1).join(" "),
      "",
      "> " + f.frases[2],
      "",
      "Nota sin firma · *" + f.nota + "*",
      "",
    );
  }
}
lines.push(
  "## El hilo cambia de manos",
  "",
  pasajes.other.join(" "),
  "",
  "## Un zorro sin firma",
  "",
  pasajes.paper.join(" "),
  "",
  "Cada desenlace aporta una nota propia del homenaje. Al avanzar se pliega el papel.",
  "",
  ...pasajes.closing.map((t) => "> " + t + "\n"),
  "La última escena muestra cuántos finales del homenaje se han visto. El lector puede volver a la primera decisión, abrir la galería completa o regresar a la portada.",
  "",
);
fs.writeFileSync(file("RUTAS.md"), lines.join("\n"));
