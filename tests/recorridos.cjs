const assert = require("node:assert/strict"),
  vm = require("node:vm"),
  fs = require("node:fs"),
  path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "../docs", f), "utf8");
const html = read("index.html"),
  css = read("story.css");
for (const [, src] of html.matchAll(/<script src="(.*?)"/g))
  new vm.Script(read(src.split("?")[0]), { filename: src });
const { escenas, pasajes, centro, cierre, finales, ruta, photos, tiempos } =
  vm.runInNewContext(
    read("relato.js") +
      "\n" +
      read("escenas.js") +
      "\n;({escenas,pasajes,centro,cierre,finales,ruta,photos,tiempos})",
  );
assert.deepEqual(Object.keys(finales).sort(), ["00", "01", "10", "11"]);
assert.deepEqual(Object.keys(escenas).sort(), ["", "0", "1"]);
assert.match(escenas[""].lugar, /Hinako/);
assert.equal(escenas[""].pregunta, "¿Cuál te resulta más familiar?");
assert.match(pasajes.memories.join(" "), /padre.+parque/);
assert.match(pasajes["0"][0], /padre/);
assert.match(pasajes["1"][0], /parque/);
assert.equal(cierre, "¿Qué parte de tu vida volverías a elegir hoy?");
assert.deepEqual(
  ["00", "01", "10", "11"].map((k) => finales[k].titulo),
  ["El permiso", "El camino", "Un lugar para mí", "El espejo"],
);
assert.equal(
  new Set(Object.values(finales).map((a) => a.frases.at(-1))).size,
  4,
);
for (const id in finales) {
  const story = finales[id];
  assert(photos[story.foto]);
  const { nombre, frases } = story.encuentro;
  assert.equal(
    nombre,
    {
      "00": "Kashimashi",
      "01": "Ara-abare",
      10: "Corruptor",
      11: "Ayakakashi",
    }[id],
  );
  assert.equal(frases.length, tiempos.encounter.length);
  assert(frases[1].includes(nombre) && frases[2].endsWith("?"));
  assert(css.includes("url(galeria/" + nombre.toLowerCase() + ".webp)"));
  assert.doesNotMatch(frases.join(" "), /novia|boda|matrimonio/i);
  assert(story.nota && story.frases.some((t) => t.includes("Hinako")));
  assert.equal(story.frases.length, 3);
  const path = ruta(id);
  assert.equal(path.length, 2);
  path.forEach(([q, a], i) => {
    const key = id.slice(0, i),
      node = escenas[key];
    assert.equal(node.opciones.length, 2);
    assert.equal(q, node.pregunta);
    const [text, pic, detail] = node.opciones[id[i]];
    assert.equal(text, a);
    assert(photos[pic] && photos[detail]);
  });
  assert.equal(pasajes[id[0]].length, 3);
}
for (const t of Object.values(tiempos))
  assert(t.every((n, i) => (i === 0 ? n === 0 : n > t[i - 1])));
for (const [, asset] of (html + css).matchAll(
  /(?:src="|href="|url\(["']?)([\w./-]+\.(?:webp|ttf|js|mp3|wav|css))/g,
))
  assert(fs.statSync(path.join(__dirname, "../docs", asset)).size > 0, asset);
assert.doesNotMatch(
  html + read("relato.js") + read("escenas.js") + read("origami.js"),
  /[«»]|tu boda|tu firma/,
);
assert.doesNotMatch(
  read("app.js") + read("origami.js") + read("escenas.js"),
  /localStorage|sessionStorage|fetch\(|sendBeacon\(/,
);
assert.doesNotMatch(read("mapa.js"), /textarea|\.value/);
console.log(
  "Dos decisiones, cuatro finales y todas las referencias a recursos verificadas.",
);

assert.equal(new Set(Object.values(finales).map((f) => f.nota)).size, 4);
assert.doesNotMatch(
  html + read("escenas.js"),
  /<textarea|<input|Escribirlo|Seguir el hilo|Del otro lado/i,
);
assert.match(html, /Entrar en la niebla/);
assert.match(html, /<title>Lo que nos ata/);
assert.match(html, /Hinako se pregunta/);
assert.match(pasajes.village.join(" "), /volver a casa.+niebla/);
assert.match(pasajes.intro[0], /hilo rojo/);
assert.match(pasajes.intro[1], /quién hizo el nudo/);
assert.match(pasajes.ceremony[1], /hilo rojo.+nudo/);
assert.match(pasajes.identity[0], /hilo.+casa/);
assert(html.includes(centro));
assert.equal(escenas[1].opciones[0][1], "patio");
assert.equal(finales[10].foto, "patio");
assert.doesNotMatch(JSON.stringify(finales[10]), /silla|sentarme/);
assert.doesNotMatch(
  html.replace(/<details[^>]*>[\s\S]*?<\/details>/g, "") +
    JSON.stringify([
      pasajes.intro,
      pasajes.village,
      pasajes.memories,
      pasajes.shrine,
      pasajes["0"],
      pasajes["1"],
      escenas,
    ]),
  /boda|matrimonio|casars|novia|novio/i,
);
assert(new Set(Object.values(finales).map((f) => f.umbral)).size === 4);
assert.equal(pasajes.shrine.length + 1, tiempos.shrine.length);
assert.match(pasajes.ceremony.at(-1), /Hinako/);
assert(photos.padre && photos.madre && photos.templo && photos.promesa);
for (const key of [
  "intro",
  "village",
  "memories",
  "ceremony",
  "junko",
  "ritual",
  "identity",
  "family",
  "veil",
  "other",
  "closing",
])
  assert.equal(pasajes[key].length, tiempos[key].length);
assert.equal(pasajes.paper.length + 1, tiempos.paper.length);

assert.doesNotMatch(html, /id="map"/);
assert.equal(pasajes.closing.at(-1), cierre);
assert.match(pasajes.closing[0], /Hinako/);
assert.equal(pasajes.closing.join(" ").split("¿").length, 2);

assert.doesNotMatch(
  html,
  /Los retratos de Kimie|Desliza para avanzar|Gaming Zero/,
);
